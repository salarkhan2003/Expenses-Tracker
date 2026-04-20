import { parseSms } from '../utils/regex';
import { StorageService } from './StorageService';

// SMS listener — requires react-native-get-sms-android or expo-sms (read-only on Android)
// We use a polling/notification approach via expo-notifications for background parsing
// On real device, integrate with native SMS broadcast receiver

let _onTransaction = null;

export const SmsParser = {
  setListener(cb) {
    _onTransaction = cb;
  },

  // Called when a notification body is received (from SMS/bank app notification)
  async processNotificationBody(body, appName = '') {
    const result = parseSms(body);
    if (!result) return null;

    result.source = 'notification';
    result.appName = appName;

    const updated = await StorageService.saveTransaction(result);
    if (_onTransaction) _onTransaction(result, updated);
    return result;
  },

  // Manual entry — called from the floating button overlay
  async addManual({ amount, merchant, category, note }) {
    const tx = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      merchant: merchant || 'Manual Entry',
      category: category || 'Other',
      note: note || '',
      type: 'debit',
      date: new Date().toISOString(),
      source: 'manual',
    };
    const updated = await StorageService.saveTransaction(tx);
    if (_onTransaction) _onTransaction(tx, updated);
    return { tx, updated };
  },
};
