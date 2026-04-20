import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../utils/ThemeContext';
import { StorageService } from '../services/StorageService';
import TransactionItem from '../components/TransactionItem';
import FloatingButton from '../components/FloatingButton';
import { SearchIcon, CATEGORY_ICON_MAP } from '../components/Icons';

const FILTERS = ['All', 'Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Bills', 'Cash', 'Other'];

export default function TransactionsScreen() {
  const t = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const txs = await StorageService.getTransactions();
    setTransactions(txs);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onDelete = async (id) => {
    const updated = await StorageService.deleteTransaction(id);
    if (updated) setTransactions(updated);
  };

  const filtered = transactions.filter(tx => {
    const matchCat = filter === 'All' || tx.category === filter;
    const matchSearch = !search || tx.merchant?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const totalFiltered = filtered.filter(tx => tx.type === 'debit').reduce((s, tx) => s + tx.amount, 0);

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <StatusBar barStyle={t.isDark ? 'light-content' : 'dark-content'} backgroundColor={t.bg} />

      <View style={[styles.header, { backgroundColor: t.bg }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.title, { color: t.text }]}>Transactions</Text>
            <Text style={[styles.subtitle, { color: t.textMuted }]}>{filtered.length} entries</Text>
          </View>
          <View style={[styles.totalBox, { backgroundColor: t.primary + '18', borderColor: t.primary + '44' }]}>
            <Text style={[styles.totalLabel, { color: t.textDim }]}>DEBIT</Text>
            <Text style={[styles.totalAmt, { color: t.primary }]}>₹{totalFiltered.toLocaleString('en-IN')}</Text>
          </View>
        </View>

        <View style={[styles.searchBox, { backgroundColor: t.surface, borderColor: t.glassBorder }]}>
          <SearchIcon size={16} color={t.textDim} />
          <TextInput
            style={[styles.searchInput, { color: t.text }]}
            placeholder="Search merchant..."
            placeholderTextColor={t.textDim}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: t.textDim, fontSize: 16, paddingHorizontal: 4 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={i => i}
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 6 }}
          contentContainerStyle={{ paddingRight: 18 }}
          renderItem={({ item }) => {
            const active = filter === item;
            const cat = t.CATEGORY_META[item];
            const CatIcon = CATEGORY_ICON_MAP[item];
            return (
              <TouchableOpacity onPress={() => setFilter(item)} style={{ marginRight: 8 }}>
                {active ? (
                  <LinearGradient
                    colors={cat ? cat.grad : ['#DC143C', '#8B0000']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.chipActive}
                  >
                    <View style={styles.chipSheen} />
                    {CatIcon && <CatIcon size={13} color="#fff" />}
                    <Text style={[styles.chipTextActive, { marginLeft: CatIcon ? 5 : 0 }]}>{item}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.chip, { backgroundColor: t.surface, borderColor: t.glassBorder }]}>
                    {CatIcon && <CatIcon size={13} color={t.textMuted} />}
                    <Text style={[styles.chipText, { color: t.textMuted, marginLeft: CatIcon ? 5 : 0 }]}>{item}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={tx => tx.id}
        contentContainerStyle={[styles.list]}
        renderItem={({ item }) => <TransactionItem tx={item} onDelete={onDelete} />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <SearchIcon size={40} color={t.textDim} />
            <Text style={[styles.emptyText, { color: t.textMuted }]}>No transactions found</Text>
          </View>
        }
      />

      <FloatingButton onAdded={load} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingTop: 58, paddingHorizontal: 18, paddingBottom: 8 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  subtitle: { fontSize: 13, marginTop: 2 },
  totalBox: { borderRadius: 16, padding: 12, alignItems: 'center', borderWidth: 1 },
  totalLabel: { fontSize: 9, letterSpacing: 1.5, fontWeight: '700' },
  totalAmt: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, paddingHorizontal: 14, marginBottom: 14,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 12, marginLeft: 8 },
  chipActive: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 999, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },
  chipSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '50%',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 999, borderWidth: 1,
  },
  chipTextActive: { color: '#fff', fontSize: 13, fontWeight: '700' },
  chipText: { fontSize: 13 },
  list: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 110 },
  emptyWrap: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 15 },
});
