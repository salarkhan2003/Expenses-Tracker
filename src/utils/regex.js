// Comprehensive SMS RegEx library for Indian banks & UPI apps

export const SMS_PATTERNS = [
  // Debited patterns
  {
    pattern: /(?:debited|deducted|spent|paid|withdrawn)[^\d]*(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
    amountGroup: 1,
  },
  // Amount first then debited
  {
    pattern: /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)[^\d]*(?:debited|deducted|spent|paid)/i,
    amountGroup: 1,
  },
  // UPI patterns
  {
    pattern: /(?:upi|vpa)[^\d]*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    amountGroup: 1,
  },
  // Generic amount with debit keyword
  {
    pattern: /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
    amountGroup: 1,
  },
];

export const MERCHANT_PATTERNS = [
  /(?:at|to|merchant|vpa|@)\s+([A-Za-z0-9\s@._-]{2,30}?)(?:\s+on|\s+ref|\s+txn|\s+upi|\.|\n|$)/i,
  /(?:paid to|sent to|transfer to)\s+([A-Za-z0-9\s]{2,25})/i,
  /(?:purchase at|pos|swipe at)\s+([A-Za-z0-9\s]{2,25})/i,
];

export const DEBIT_KEYWORDS = [
  'debited', 'deducted', 'spent', 'paid', 'withdrawn',
  'purchase', 'payment', 'transferred', 'sent', 'upi',
];

export const CREDIT_KEYWORDS = [
  'credited', 'received', 'deposited', 'refund', 'cashback',
];

export function parseSms(body) {
  if (!body) return null;

  const lower = body.toLowerCase();
  const isDebit = DEBIT_KEYWORDS.some(k => lower.includes(k));
  const isCredit = CREDIT_KEYWORDS.some(k => lower.includes(k));

  if (!isDebit && !isCredit) return null;

  let amount = null;
  for (const { pattern, amountGroup } of SMS_PATTERNS) {
    const match = body.match(pattern);
    if (match) {
      amount = parseFloat(match[amountGroup].replace(/,/g, ''));
      break;
    }
  }

  if (!amount) return null;

  let merchant = 'Unknown';
  for (const pattern of MERCHANT_PATTERNS) {
    const match = body.match(pattern);
    if (match) {
      merchant = match[1].trim();
      break;
    }
  }

  // Infer category from merchant name
  const category = inferCategory(merchant, body);

  return {
    id: Date.now().toString(),
    amount,
    merchant,
    category,
    type: isCredit ? 'credit' : 'debit',
    date: new Date().toISOString(),
    source: 'sms',
    raw: body,
  };
}

export function inferCategory(merchant, body) {
  const text = (merchant + ' ' + body).toLowerCase();
  if (/zomato|swiggy|food|restaurant|cafe|pizza|burger/.test(text)) return 'Food';
  if (/uber|ola|rapido|metro|bus|train|irctc|flight|airline/.test(text)) return 'Transport';
  if (/amazon|flipkart|myntra|shop|store|mart/.test(text)) return 'Shopping';
  if (/netflix|spotify|prime|hotstar|youtube|game/.test(text)) return 'Entertainment';
  if (/hospital|pharmacy|medical|doctor|health/.test(text)) return 'Health';
  if (/electricity|water|gas|broadband|recharge|bill/.test(text)) return 'Bills';
  if (/atm|cash|withdraw/.test(text)) return 'Cash';
  return 'Other';
}
