# Design Document: Crimson Ledger Core

## Overview

Crimson Ledger is a local-first React Native / Expo expense tracking app for Indian users. The app automatically captures bank and UPI transactions from incoming SMS messages using a RegEx-based parser, supplements them with a manual entry overlay, and presents spending data through a premium "Red-Glass" glassmorphic UI. All data is stored on-device via AsyncStorage. Monetisation is achieved through smart credit-card referrals and one-time premium theme purchases.

The app targets **Android** as the primary platform (SMS reading is Android-only) with a graceful degraded experience on iOS (manual entry only).

---

## Architecture

The app follows a **layered, event-driven architecture** with a clear separation between data, business logic, and UI.

```
┌─────────────────────────────────────────────────────────┐
│                        UI Layer                         │
│  Dashboard  │  ManualEntryOverlay  │  ThemeStore  │ FAB │
└──────────────────────┬──────────────────────────────────┘
                       │ React Context / Hooks
┌──────────────────────▼──────────────────────────────────┐
│                   Business Logic Layer                  │
│  TransactionService  │  CategoryEngine  │  ReferralEngine│
└──────────────────────┬──────────────────────────────────┘
                       │ async calls
┌──────────────────────▼──────────────────────────────────┐
│                    Data Layer                           │
│         TransactionStore (AsyncStorage)                 │
└──────────────────────┬──────────────────────────────────┘
                       │ events
┌──────────────────────▼──────────────────────────────────┐
│                  Background Services                    │
│              SMS_Parser (Android only)                  │
└─────────────────────────────────────────────────────────┘
```

### State Management

A single `TransactionContext` (React Context + `useReducer`) holds the in-memory transaction list and exposes dispatch actions. All screens subscribe to this context. The SMS_Parser emits events that dispatch into this context, keeping the UI reactive without polling.

### Navigation

Expo Router (file-based routing) with a bottom tab navigator:
- `(tabs)/index` — Dashboard
- `(tabs)/transactions` — Full transaction list
- `(tabs)/settings` — Theme & referral settings

---

## Components and Interfaces

### SMS_Parser

Runs as a foreground service listener on Android using `@maniac-tech/react-native-expo-read-sms`. Requires `READ_SMS` and `RECEIVE_SMS` permissions declared in `app.json` under `android.permissions`.

**Key responsibilities:**
- Register an SMS broadcast receiver on app start
- Test each incoming SMS body against the RegEx library
- Extract `amount`, `merchant`, `paymentMethod` fields
- Deduplicate within a 5-second window
- Dispatch a `ADD_TRANSACTION` action to `TransactionContext`

**RegEx Library** (`src/parser/patterns.ts`):

```typescript
export interface ParsedSMS {
  amount: number;
  merchant: string;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'Unknown';
  rawText: string;
}

// Pattern shape
export interface SMSPattern {
  name: string;       // e.g. "HDFC_DEBIT"
  senderRegex: RegExp;
  bodyRegex: RegExp;
  amountGroup: number;
  merchantGroup: number;
}
```

Patterns cover: SBI, HDFC, ICICI, Axis, Kotak, GPay, PhonePe, Paytm (10+ patterns).

Example pattern (HDFC debit):
```
body: /(?:Rs\.|INR)\s*([\d,]+\.?\d*)\s+(?:debited|spent).*?(?:at|to)\s+([A-Za-z0-9 ]+)/i
```

### TransactionStore

Wraps `@react-native-async-storage/async-storage`. All transactions are stored under a single key `@crimson_ledger:transactions` as a JSON array.

```typescript
export interface Transaction {
  id: string;           // uuid v4
  amount: number;       // in INR paise (integer)
  merchant: string;
  category: Category;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'Cash' | 'Unknown';
  source: 'sms' | 'manual';
  timestamp: number;    // Unix ms
  rawSMS?: string;      // only for sms-sourced transactions
}

export type Category =
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Utilities'
  | 'Entertainment'
  | 'Health'
  | 'Other';
```

**API:**
```typescript
interface ITransactionStore {
  loadAll(): Promise<Transaction[]>;
  save(tx: Transaction): Promise<void>;
  update(id: string, patch: Partial<Transaction>): Promise<void>;
  remove(id: string): Promise<void>;
  exportJSON(): Promise<string>;
}
```

Write operations retry up to 3 times with 200 ms back-off on failure.

### TransactionContext

```typescript
type Action =
  | { type: 'LOAD'; payload: Transaction[] }
  | { type: 'ADD'; payload: Transaction }
  | { type: 'UPDATE'; payload: { id: string; patch: Partial<Transaction> } }
  | { type: 'REMOVE'; payload: string };

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
}
```

### CategoryEngine

Pure function module — no side effects.

```typescript
// Keyword map: merchant substring → Category
const CATEGORY_KEYWORDS: Record<string, Category> = {
  zomato: 'Food', swiggy: 'Food', dominos: 'Food', mcdonald: 'Food',
  uber: 'Transport', ola: 'Transport', rapido: 'Transport', irctc: 'Transport',
  amazon: 'Shopping', flipkart: 'Shopping', myntra: 'Shopping',
  netflix: 'Entertainment', spotify: 'Entertainment', hotstar: 'Entertainment',
  airtel: 'Utilities', jio: 'Utilities', bsnl: 'Utilities',
  apollo: 'Health', medplus: 'Health', practo: 'Health',
};

export function inferCategory(merchant: string): Category;
```

### ManualEntryOverlay

A `Modal` component rendered at the root level, triggered by a `FloatingActionButton` (FAB). The FAB is always visible via absolute positioning in the root layout.

**Form fields:**
- Amount (numeric input, INR)
- Merchant name (text input)
- Category (picker / segmented control)
- Date (defaults to now, optional date picker)

Validation: amount > 0, merchant non-empty (after trim).

### Dashboard

Composed of:
- `MonthlyTotalCard` — glassmorphic card showing current month spend
- `DonutChart` — animated spending breakdown by category (react-native-gifted-charts `PieChart` with `donut` prop)
- `ProgressRings` — per-category animated rings (react-native-svg + react-native-reanimated)
- `TransactionList` — FlatList of recent transactions
- `TimePeriodSelector` — "Today" / "This Week" / "This Month" toggle
- `ReferralBanner` — conditionally rendered referral card

### ReferralEngine

```typescript
export interface CreditCardOffer {
  id: string;
  cardName: string;
  category: Category;
  rewardDescription: string;
  referralUrl: string;
  logoUrl: string;
}

export function getTopCategory(transactions: Transaction[], period: 'month'): Category | null;
export function getRecommendation(topCategory: Category): CreditCardOffer | null;
```

Curated list of 5+ offers stored as a static JSON file (`src/referrals/offers.json`).

### ThemeEngine

```typescript
export interface AppTheme {
  id: 'red-glass' | 'liquid-gold' | 'cyberpunk';
  name: string;
  isPremium: boolean;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    accent: string;
  };
}
```

Active theme stored in AsyncStorage under `@crimson_ledger:theme`. Theme context wraps the entire app. Premium theme unlock status stored under `@crimson_ledger:unlocked_themes` (array of theme IDs).

In-app purchases handled via `expo-iap`. Each premium theme maps to a product ID registered in Google Play / App Store.

---

## Data Models

### Transaction (full schema)

```typescript
{
  id: string,           // "txn_01HXY..."  (uuid)
  amount: number,       // 15000 = ₹150.00 (paise)
  merchant: string,     // "Zomato"
  category: Category,   // "Food"
  paymentMethod: string,
  source: 'sms' | 'manual',
  timestamp: number,    // 1714000000000
  rawSMS?: string
}
```

### AsyncStorage Keys

| Key | Value |
|-----|-------|
| `@crimson_ledger:transactions` | `Transaction[]` (JSON) |
| `@crimson_ledger:theme` | `AppTheme['id']` |
| `@crimson_ledger:unlocked_themes` | `AppTheme['id'][]` (JSON) |
| `@crimson_ledger:parser_errors` | `{ raw: string, ts: number }[]` (JSON, last 50) |

### Deduplication Window

The SMS_Parser maintains an in-memory `Set<string>` of `${amount}:${merchant}:${Math.floor(timestamp/5000)}` keys. Entries are evicted after 10 seconds.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

Property 1: SMS parse round-trip consistency
*For any* SMS body string that matches a known pattern, parsing it and then serialising the resulting `ParsedSMS` to JSON and deserialising it should produce an equivalent `ParsedSMS` object.
**Validates: Requirements 1.1, 1.3**

---

Property 2: Duplicate SMS rejection
*For any* SMS body that produces a valid `ParsedSMS`, submitting the same SMS twice within 5 seconds should result in exactly one `Transaction` being added to the store.
**Validates: Requirements 1.6**

---

Property 3: Transaction store round-trip
*For any* valid `Transaction` object, saving it to the `TransactionStore` and then loading all transactions should return a list that contains an equivalent object.
**Validates: Requirements 2.1, 2.3**

---

Property 4: Offline load completeness
*For any* set of transactions previously persisted, loading the store without a network connection should return all previously saved transactions with no data loss.
**Validates: Requirements 2.2**

---

Property 5: Manual entry validation — whitespace/zero rejection
*For any* manual entry submission where the amount is ≤ 0 or the merchant name is composed entirely of whitespace, the submission should be rejected and the transaction list should remain unchanged.
**Validates: Requirements 3.4**

---

Property 6: Manual entry creates transaction
*For any* valid manual entry (amount > 0, non-empty merchant), submitting it should increase the transaction list length by exactly one, and the new transaction should have `source = 'manual'`.
**Validates: Requirements 3.3**

---

Property 7: Category inference coverage
*For any* merchant name string, `inferCategory` should always return a valid `Category` value (never `undefined` or `null`), defaulting to `'Other'` when no keyword matches.
**Validates: Requirements 6.1, 6.2**

---

Property 8: Dashboard total correctness
*For any* set of transactions and a selected time period, the total displayed on the Dashboard should equal the arithmetic sum of `amount` fields for all transactions whose `timestamp` falls within that period.
**Validates: Requirements 4.1, 4.5**

---

Property 9: Referral threshold invariant
*For any* transaction set where the top category spend is below ₹2,000, the `ReferralEngine` should return `null` (no recommendation).
*For any* transaction set where the top category spend meets or exceeds ₹2,000, the `ReferralEngine` should return exactly one recommendation.
**Validates: Requirements 7.1, 7.4**

---

Property 10: Theme persistence round-trip
*For any* theme ID (including premium), saving it to AsyncStorage and reloading the app should restore the same active theme.
**Validates: Requirements 8.2, 8.3**

---

## Error Handling

| Scenario | Handling |
|----------|----------|
| SMS permission denied | Show permission rationale screen; disable auto-capture; manual entry still works |
| AsyncStorage write failure | Retry 3× with 200 ms back-off; emit error toast on final failure |
| SMS parse failure (missing fields) | Log raw SMS to `@crimson_ledger:parser_errors`; skip transaction creation |
| IAP purchase failure / cancellation | Show error toast; retain current theme |
| Duplicate SMS | Silently discard; no user notification |
| Invalid manual entry | Inline validation error; no toast |
| Network unavailable | App fully functional; no network calls in core flow |

---

## Testing Strategy

### Libraries

| Purpose | Library |
|---------|---------|
| Unit & integration tests | Jest + `@testing-library/react-native` |
| Property-based tests | `fast-check` |
| Mocking AsyncStorage | `@react-native-async-storage/async-storage/jest/async-storage-mock` |

### Dual Testing Approach

**Unit tests** cover:
- Specific RegEx pattern matches against known SMS samples (SBI, HDFC, GPay, etc.)
- Edge cases: empty SMS body, SMS with no amount, SMS with commas in amount
- `CategoryEngine.inferCategory` for known merchant names
- `TransactionStore` error retry logic
- `ManualEntryOverlay` validation error messages

**Property-based tests** (via `fast-check`, minimum 100 runs each) cover all 10 Correctness Properties above.

Each property test is tagged:
> `// Feature: crimson-ledger-core, Property N: <property title>`

### Property Test Configuration

```typescript
// fast-check configuration
fc.configureGlobal({ numRuns: 100 });
```

### Platform Notes

- SMS_Parser tests run with a mocked SMS receiver (no real device needed)
- Haptic feedback calls are mocked in test environment
- IAP calls are mocked; no real store connection in tests
