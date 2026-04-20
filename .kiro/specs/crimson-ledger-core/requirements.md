# Requirements Document

## Introduction

Crimson Ledger is a React Native / Expo expense tracking app targeting Indian users. Its core value proposition is automatic, real-time expense capture from bank and UPI SMS notifications, combined with a premium "Red-Glass" UI. The app operates on a local-first architecture — all data stays on-device — and supplements automatic capture with a manual entry overlay so that 100% of spending (including cash) is tracked. Monetisation is achieved through smart credit-card referrals and paid premium UI themes.

---

## Glossary

- **SMS_Parser**: The background service that reads incoming SMS/notification messages and extracts transaction data using RegEx patterns.
- **Transaction**: A single financial event with amount, merchant, category, timestamp, payment method, and source (auto or manual).
- **Transaction_Store**: The local AsyncStorage-backed persistence layer for all transaction data.
- **Manual_Entry_Overlay**: The floating-button UI that lets users record cash or other non-SMS expenses.
- **Dashboard**: The main screen displaying spending summaries, charts, and recent transactions.
- **Category**: A user-visible spending bucket (e.g., Food, Transport, Shopping, Utilities, Entertainment, Other).
- **Theme**: A visual skin applied to the entire app (default: Red-Glass; premium: Liquid Gold, Cyberpunk).
- **Referral_Engine**: The component that analyses spending patterns and surfaces relevant credit-card recommendations.
- **Haptic_Feedback**: Device vibration triggered on transaction capture or manual entry confirmation.

---

## Requirements

### Requirement 1: SMS Transaction Parsing

**User Story:** As a user, I want the app to automatically detect and parse bank and UPI SMS messages, so that my expenses are captured without any manual effort.

#### Acceptance Criteria

1. WHEN an SMS or notification is received from a recognised bank or UPI sender, THE SMS_Parser SHALL extract the transaction amount, merchant name, and payment method within 2 seconds of receipt.
2. WHEN the SMS contains trigger keywords ("Debited", "Spent", "VPA", "debited", "spent", "paid", "credited"), THE SMS_Parser SHALL classify the message as a financial transaction and attempt extraction.
3. WHEN the SMS_Parser successfully extracts a transaction, THE SMS_Parser SHALL create a Transaction record and persist it to the Transaction_Store immediately.
4. IF the SMS_Parser cannot extract a required field (amount or merchant), THEN THE SMS_Parser SHALL log the raw SMS text and skip creating a Transaction record.
5. THE SMS_Parser SHALL maintain a library of at least 10 RegEx patterns covering major Indian banks (SBI, HDFC, ICICI, Axis, Kotak) and UPI apps (GPay, PhonePe, Paytm).
6. WHEN a duplicate SMS is received (same amount, merchant, and timestamp within 5 seconds), THE SMS_Parser SHALL discard the duplicate and not create a second Transaction record.

---

### Requirement 2: Local-First Data Persistence

**User Story:** As a user, I want all my financial data stored only on my device, so that my sensitive information stays private and the app works offline.

#### Acceptance Criteria

1. THE Transaction_Store SHALL persist all Transaction records to AsyncStorage using a structured JSON schema.
2. WHEN the app is launched without a network connection, THE Transaction_Store SHALL load and display all previously stored transactions without degradation.
3. WHEN a Transaction is created or updated, THE Transaction_Store SHALL write the change to AsyncStorage before returning control to the caller.
4. THE Transaction_Store SHALL support retrieval of transactions filtered by date range, category, and payment method.
5. IF an AsyncStorage write operation fails, THEN THE Transaction_Store SHALL retry the write up to 3 times before emitting an error event.
6. THE Transaction_Store SHALL support export of all transactions as a JSON string for user-initiated backup.

---

### Requirement 3: Manual Entry Overlay

**User Story:** As a user, I want a quick way to manually log cash or other non-SMS expenses, so that my spending dashboard reflects 100% of my actual expenditure.

#### Acceptance Criteria

1. THE Manual_Entry_Overlay SHALL be accessible via a persistent floating action button visible on all primary screens.
2. WHEN the floating action button is tapped, THE Manual_Entry_Overlay SHALL animate open within 300 ms.
3. WHEN a user submits a manual entry with a valid amount (greater than 0) and a non-empty merchant name, THE Manual_Entry_Overlay SHALL create a Transaction record with source set to "manual" and close the overlay.
4. WHEN a user attempts to submit a manual entry with an amount of 0 or less, or an empty merchant name, THE Manual_Entry_Overlay SHALL display an inline validation error and prevent submission.
5. WHEN a manual Transaction is successfully created, THE Haptic_Feedback SHALL trigger a confirmation vibration.
6. THE Manual_Entry_Overlay SHALL allow the user to select a Category from the predefined list before submission.

---

### Requirement 4: Dashboard & Spending Visualisation

**User Story:** As a user, I want a clear, visually rich dashboard, so that I can understand my spending patterns at a glance.

#### Acceptance Criteria

1. THE Dashboard SHALL display the total amount spent in the current calendar month, updated in real time as new transactions arrive.
2. THE Dashboard SHALL render an animated donut chart showing spending distribution across Categories for the selected time period.
3. WHEN a new Transaction is added (auto or manual), THE Dashboard SHALL refresh all displayed totals and charts without requiring a full page reload.
4. THE Dashboard SHALL display a scrollable list of recent transactions, each showing merchant name, amount, category, and timestamp.
5. THE Dashboard SHALL support switching the time period between "Today", "This Week", and "This Month".
6. WHEN the selected time period changes, THE Dashboard SHALL update all totals and charts within 500 ms.

---

### Requirement 5: Red-Glass UI Theme

**User Story:** As a user, I want a premium, visually distinctive interface, so that using the app feels high-quality and engaging.

#### Acceptance Criteria

1. THE Dashboard SHALL render transaction cards using a glassmorphic style: semi-transparent deep-red background, frosted blur effect, and a subtle border.
2. THE Dashboard SHALL render spending progress using liquid-style animated rings in shades of Crimson (#DC143C) and Scarlet (#FF2400).
3. WHEN a transaction is automatically captured, THE Haptic_Feedback SHALL trigger a light impact vibration.
4. THE Dashboard SHALL use a Deep Red (#8B0000) and Charcoal (#1C1C1E) colour palette as the base theme.
5. WHERE a user has purchased a premium theme, THE Dashboard SHALL apply the selected premium theme (Liquid Gold or Cyberpunk) in place of the default Red-Glass theme.

---

### Requirement 6: Category Management

**User Story:** As a user, I want transactions automatically and manually assigned to categories, so that I can see where my money goes.

#### Acceptance Criteria

1. THE SMS_Parser SHALL infer a Category for each parsed transaction based on merchant name keywords (e.g., "Zomato", "Swiggy" → Food; "Uber", "Ola" → Transport).
2. WHEN no category can be inferred, THE SMS_Parser SHALL assign the Category "Other" to the transaction.
3. WHEN a user edits the Category of an existing Transaction, THE Transaction_Store SHALL persist the updated Category immediately.
4. THE Dashboard SHALL display per-category spending totals for the selected time period.

---

### Requirement 7: Smart Referral Engine

**User Story:** As a user, I want personalised credit-card recommendations based on my spending habits, so that I can earn better rewards on my most frequent purchases.

#### Acceptance Criteria

1. WHEN a user's top spending Category for the month exceeds ₹2,000, THE Referral_Engine SHALL surface a contextually relevant credit-card recommendation on the Dashboard.
2. THE Referral_Engine SHALL match spending categories to a curated list of at least 5 credit-card offers, each with a card name, reward description, and referral URL.
3. WHEN a user taps a referral card, THE Referral_Engine SHALL open the referral URL in the device's default browser.
4. THE Referral_Engine SHALL display at most one referral recommendation at a time to avoid cluttering the Dashboard.

---

### Requirement 8: Premium Theme Unlock

**User Story:** As a user, I want to purchase exclusive UI themes, so that I can personalise the app's appearance.

#### Acceptance Criteria

1. THE Dashboard SHALL display a "Themes" entry point that shows available premium themes (Liquid Gold, Cyberpunk) with preview thumbnails.
2. WHEN a user purchases a premium theme via in-app purchase, THE Transaction_Store SHALL persist the unlocked theme identifier locally.
3. WHERE a premium theme is unlocked, THE Dashboard SHALL allow the user to activate it and apply it immediately without restarting the app.
4. IF an in-app purchase fails or is cancelled, THEN THE Dashboard SHALL display an appropriate error message and retain the current theme.
