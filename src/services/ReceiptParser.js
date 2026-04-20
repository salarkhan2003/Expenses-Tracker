// Receipt OCR parser — works on extracted text from image
// In Expo Go: uses manual text input. In native build: wire to Google Vision / Tesseract

import { inferCategory } from '../utils/regex';

// ─── Tax patterns ────────────────────────────────────────────────────────────
const TAX_PATTERNS = {
  gst:   /\b(?:gst|goods\s*&?\s*services?\s*tax)[:\s]*(?:@\s*\d+%\s*)?[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  sgst:  /\bsgst[:\s]*(?:@\s*\d+%\s*)?[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  cgst:  /\bcgst[:\s]*(?:@\s*\d+%\s*)?[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  igst:  /\bigst[:\s]*(?:@\s*\d+%\s*)?[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  vat:   /\bvat[:\s]*(?:@\s*\d+%\s*)?[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  cess:  /\bcess[:\s]*[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  sc:    /\b(?:service\s*charge|sc)[:\s]*[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  tip:   /\b(?:tip|gratuity)[:\s]*[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
};

const TAX_RATE_PATTERNS = {
  gst:  /gst\s*@?\s*(\d+(?:\.\d+)?)\s*%/i,
  sgst: /sgst\s*@?\s*(\d+(?:\.\d+)?)\s*%/i,
  cgst: /cgst\s*@?\s*(\d+(?:\.\d+)?)\s*%/i,
  igst: /igst\s*@?\s*(\d+(?:\.\d+)?)\s*%/i,
};

// ─── Amount patterns ──────────────────────────────────────────────────────────
const TOTAL_PATTERNS = [
  /(?:grand\s*total|total\s*amount|net\s*payable|amount\s*paid|total\s*due|total)[:\s]*[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  /(?:bill\s*amount|payable)[:\s]*[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
  /[₹rs.]\s*([\d,]+(?:\.\d{1,2})?)\s*(?:only|paid|total)?$/im,
];

const SUBTOTAL_PATTERNS = [
  /(?:sub\s*total|subtotal|net\s*amount|taxable\s*amount)[:\s]*[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i,
];

// ─── Merchant / store patterns ────────────────────────────────────────────────
const MERCHANT_PATTERNS = [
  /^([A-Z][A-Za-z0-9\s&'.,-]{2,40}?)(?:\n|pvt|ltd|llp|inc|restaurant|store|mart|cafe|hotel)/im,
  /(?:store|merchant|sold\s*by|billed\s*by|from)[:\s]+([A-Za-z0-9\s&'.,-]{2,40})/i,
  /(?:gstin|gst\s*no)[:\s]*[A-Z0-9]{15}[\s\S]{0,60}?([A-Z][A-Za-z0-9\s&'.,-]{3,30})/i,
];

// ─── GSTIN pattern ────────────────────────────────────────────────────────────
const GSTIN_PATTERN = /\b([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1})\b/i;

// ─── Date patterns ────────────────────────────────────────────────────────────
const DATE_PATTERNS = [
  /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/,
  /(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(\d{2,4})/i,
];

// ─── Line items ───────────────────────────────────────────────────────────────
function parseLineItems(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const items = [];
  const itemPattern = /^(.{2,30}?)\s+(?:x\s*\d+\s+)?[₹rs.]?\s*([\d,]+(?:\.\d{1,2})?)$/i;
  const qtyPattern  = /^(.{2,25}?)\s+(\d+)\s+(?:x\s*)?([\d,]+(?:\.\d{1,2})?)\s+([\d,]+(?:\.\d{1,2})?)$/i;

  for (const line of lines) {
    const m2 = line.match(qtyPattern);
    if (m2) {
      items.push({ name: m2[1].trim(), qty: parseInt(m2[2]), rate: parseFloat(m2[3].replace(/,/g,'')), amount: parseFloat(m2[4].replace(/,/g,'')) });
      continue;
    }
    const m1 = line.match(itemPattern);
    if (m1 && !/(total|tax|gst|sgst|cgst|igst|vat|cess|charge|discount|subtotal)/i.test(m1[1])) {
      items.push({ name: m1[1].trim(), qty: 1, rate: parseFloat(m1[2].replace(/,/g,'')), amount: parseFloat(m1[2].replace(/,/g,'')) });
    }
  }
  return items;
}

// ─── Main parser ──────────────────────────────────────────────────────────────
export function parseReceiptText(text) {
  if (!text || text.trim().length < 10) return null;

  // Total
  let total = null;
  for (const p of TOTAL_PATTERNS) {
    const m = text.match(p);
    if (m) { total = parseFloat(m[1].replace(/,/g, '')); break; }
  }

  // Subtotal
  let subtotal = null;
  for (const p of SUBTOTAL_PATTERNS) {
    const m = text.match(p);
    if (m) { subtotal = parseFloat(m[1].replace(/,/g, '')); break; }
  }

  // Taxes
  const taxes = {};
  const taxRates = {};
  for (const [key, pattern] of Object.entries(TAX_PATTERNS)) {
    const m = text.match(pattern);
    if (m) taxes[key] = parseFloat(m[1].replace(/,/g, ''));
  }
  for (const [key, pattern] of Object.entries(TAX_RATE_PATTERNS)) {
    const m = text.match(pattern);
    if (m) taxRates[key] = parseFloat(m[1]);
  }

  // Merchant
  let merchant = 'Unknown Store';
  for (const p of MERCHANT_PATTERNS) {
    const m = text.match(p);
    if (m) { merchant = m[1].trim().replace(/\s+/g, ' '); break; }
  }

  // GSTIN
  const gstinMatch = text.match(GSTIN_PATTERN);
  const gstin = gstinMatch ? gstinMatch[1].toUpperCase() : null;

  // Date
  let receiptDate = new Date().toISOString();
  for (const p of DATE_PATTERNS) {
    const m = text.match(p);
    if (m) {
      try {
        const d = new Date(text.match(p)[0]);
        if (!isNaN(d)) { receiptDate = d.toISOString(); break; }
      } catch {}
    }
  }

  // Line items
  const items = parseLineItems(text);

  // Category
  const category = inferCategory(merchant, text);

  // Discount
  const discountMatch = text.match(/(?:discount|offer|savings?)[:\s]*[₹rs.]*\s*([\d,]+(?:\.\d{1,2})?)/i);
  const discount = discountMatch ? parseFloat(discountMatch[1].replace(/,/g, '')) : 0;

  const totalTax = Object.values(taxes).reduce((s, v) => s + v, 0);

  return {
    id: Date.now().toString(),
    merchant,
    gstin,
    total: total || (subtotal ? subtotal + totalTax : null),
    subtotal,
    taxes,
    taxRates,
    totalTax,
    discount,
    items,
    category,
    receiptDate,
    rawText: text,
    source: 'receipt',
    date: new Date().toISOString(),
    type: 'debit',
  };
}

// ─── Confidence score ─────────────────────────────────────────────────────────
export function receiptConfidence(parsed) {
  if (!parsed) return 0;
  let score = 0;
  if (parsed.total) score += 35;
  if (parsed.merchant !== 'Unknown Store') score += 20;
  if (parsed.gstin) score += 15;
  if (parsed.items.length > 0) score += 15;
  if (parsed.totalTax > 0) score += 10;
  if (parsed.subtotal) score += 5;
  return Math.min(score, 100);
}
