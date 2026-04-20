import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TRANSACTIONS: 'cl_transactions',
  SETTINGS: 'cl_settings',
  BUDGET: 'cl_budget',
};

export const StorageService = {
  async getTransactions() {
    try {
      const raw = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  async saveTransaction(tx) {
    try {
      const existing = await this.getTransactions();
      const updated = [tx, ...existing];
      await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Save tx error', e);
      return null;
    }
  },

  async deleteTransaction(id) {
    try {
      const existing = await this.getTransactions();
      const updated = existing.filter(t => t.id !== id);
      await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
      return updated;
    } catch {
      return null;
    }
  },

  async getSettings() {
    try {
      const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
      return raw ? JSON.parse(raw) : { currency: '₹', monthlyBudget: 30000, theme: 'crimson' };
    } catch {
      return { currency: '₹', monthlyBudget: 30000, theme: 'crimson' };
    }
  },

  async saveSettings(settings) {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  async clearAll() {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  },
};
