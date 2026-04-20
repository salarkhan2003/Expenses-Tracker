import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'et_receipts';

export const ReceiptStorage = {
  async getAll() {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },

  async save(receipt) {
    try {
      const existing = await this.getAll();
      const updated = [receipt, ...existing];
      await AsyncStorage.setItem(KEY, JSON.stringify(updated));
      return updated;
    } catch (e) { console.error(e); return null; }
  },

  async delete(id) {
    try {
      const existing = await this.getAll();
      const updated = existing.filter(r => r.id !== id);
      await AsyncStorage.setItem(KEY, JSON.stringify(updated));
      return updated;
    } catch { return null; }
  },

  async clearAll() {
    await AsyncStorage.removeItem(KEY);
  },
};
