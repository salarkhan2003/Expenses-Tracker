import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl,
  TouchableOpacity, StatusBar, Animated, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../utils/ThemeContext';
import { StorageService } from '../services/StorageService';
import { SmsParser } from '../services/SmsParser';
import GlassCard from '../components/GlassCard';
import DonutChart from '../components/DonutChart';
import BarChart from '../components/BarChart';
import SpendingRing from '../components/SpendingRing';
import TransactionItem from '../components/TransactionItem';
import FloatingButton from '../components/FloatingButton';
import TxNotification from '../components/TxNotification';
import { WalletIcon, TrendUpIcon, TrendDownIcon, BellIcon, SunIcon, MoonIcon } from '../components/Icons';

const { width } = Dimensions.get('window');
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function DashboardScreen() {
  const t = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [settings, setSettings] = useState({ monthlyBudget: 30000 });
  const [refreshing, setRefreshing] = useState(false);
  const [newTx, setNewTx] = useState(null);
  const headerY = useRef(new Animated.Value(-30)).current;
  const headerOp = useRef(new Animated.Value(0)).current;

  const load = useCallback(async () => {
    const [txs, s] = await Promise.all([StorageService.getTransactions(), StorageService.getSettings()]);
    setTransactions(txs);
    setSettings(s);
  }, []);

  useEffect(() => {
    load();
    Animated.parallel([
      Animated.spring(headerY, { toValue: 0, friction: 8, tension: 60, useNativeDriver: true }),
      Animated.timing(headerOp, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
    SmsParser.setListener((tx) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setNewTx(tx);
      load();
    });
  }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const now = new Date();
  const thisMonth = transactions.filter(tx => {
    const d = new Date(tx.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const debits = thisMonth.filter(t => t.type === 'debit');
  const credits = thisMonth.filter(t => t.type === 'credit');
  const totalSpent = debits.reduce((s, tx) => s + tx.amount, 0);
  const totalIncome = credits.reduce((s, tx) => s + tx.amount, 0);
  const savings = totalIncome - totalSpent;

  // Category breakdown
  const catMap = {};
  debits.forEach(tx => { catMap[tx.category] = (catMap[tx.category] || 0) + tx.amount; });
  const chartData = Object.entries(catMap)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  // 7-day bar data
  const barData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    const dayStr = d.toDateString();
    const amount = debits.filter(tx => new Date(tx.date).toDateString() === dayStr).reduce((s, tx) => s + tx.amount, 0);
    return { label: DAYS[d.getDay()].slice(0, 2), amount };
  });

  const recent = transactions.slice(0, 5);
  const topCat = chartData[0];
  const avgDaily = totalSpent > 0 ? totalSpent / now.getDate() : 0;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <StatusBar barStyle={t.isDark ? 'light-content' : 'dark-content'} backgroundColor={t.bg} />

      <TxNotification tx={newTx} onClose={() => setNewTx(null)} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.primary} />}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerOp, transform: [{ translateY: headerY }] }]}>
          <View>
            <Text style={[styles.appName, { color: t.text }]}>Expense Tracker</Text>
            <Text style={[styles.monthLabel, { color: t.textMuted }]}>{MONTHS[now.getMonth()]} {now.getFullYear()}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={t.toggleTheme} style={[styles.themeBtn, { backgroundColor: t.surface, borderColor: t.glassBorder }]}>
              {t.isDark ? <SunIcon size={18} color={t.warning} /> : <MoonIcon size={18} color={t.primary} />}
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Hero balance card */}
        <GlassCard accent={t.primary} style={styles.heroCard} noPad>
          <LinearGradient
            colors={t.isDark ? ['#1A0810', '#0C0C18'] : ['#FFF0F3', '#F8F8FF']}
            style={styles.heroGrad}
          >
            <View style={styles.heroTop}>
              <View>
                <Text style={[styles.heroLabel, { color: t.textMuted }]}>TOTAL SPENT THIS MONTH</Text>
                <Text style={[styles.heroAmount, { color: t.text }]}>₹{totalSpent.toLocaleString('en-IN')}</Text>
              </View>
              <LinearGradient colors={['#DC143C', '#8B0000']} style={styles.heroIcon}>
                <View style={styles.heroIconSheen} />
                <WalletIcon size={22} color="#fff" />
              </LinearGradient>
            </View>
            <View style={[styles.heroDivider, { backgroundColor: t.glassBorder }]} />
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <TrendUpIcon size={14} color={t.success} />
                <View style={{ marginLeft: 6 }}>
                  <Text style={[styles.heroStatLabel, { color: t.textMuted }]}>Income</Text>
                  <Text style={[styles.heroStatVal, { color: t.success }]}>₹{totalIncome.toLocaleString('en-IN')}</Text>
                </View>
              </View>
              <View style={[styles.heroStatDivider, { backgroundColor: t.glassBorder }]} />
              <View style={styles.heroStat}>
                <TrendDownIcon size={14} color={savings >= 0 ? t.info : t.danger} />
                <View style={{ marginLeft: 6 }}>
                  <Text style={[styles.heroStatLabel, { color: t.textMuted }]}>Savings</Text>
                  <Text style={[styles.heroStatVal, { color: savings >= 0 ? t.info : t.danger }]}>
                    {savings >= 0 ? '+' : ''}₹{Math.abs(savings).toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>
              <View style={[styles.heroStatDivider, { backgroundColor: t.glassBorder }]} />
              <View style={styles.heroStat}>
                <BellIcon size={14} color={t.warning} />
                <View style={{ marginLeft: 6 }}>
                  <Text style={[styles.heroStatLabel, { color: t.textMuted }]}>Avg/Day</Text>
                  <Text style={[styles.heroStatVal, { color: t.warning }]}>₹{Math.round(avgDaily).toLocaleString('en-IN')}</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </GlassCard>

        {/* Donut + Ring row */}
        <GlassCard style={styles.chartCard}>
          <View style={styles.chartRow}>
            <DonutChart data={chartData} total={totalSpent} size={200} />
            <View style={styles.ringCol}>
              <SpendingRing spent={totalSpent} budget={settings.monthlyBudget} size={118} />
              <Text style={[styles.budgetHint, { color: t.textMuted }]}>
                of ₹{(settings.monthlyBudget / 1000).toFixed(0)}k budget
              </Text>
              <View style={[styles.txCountBadge, { backgroundColor: t.primary + '22', borderColor: t.primary + '44' }]}>
                <Text style={[styles.txCountText, { color: t.primary }]}>{thisMonth.length} txns</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Category breakdown */}
        {chartData.length > 0 && (
          <GlassCard style={styles.section}>
            <Text style={[styles.sectionTitle, { color: t.text }]}>Category Breakdown</Text>
            {chartData.map((item, i) => {
              const cat = t.CATEGORY_META[item.category] || t.CATEGORY_META.Other;
              const pct = (item.amount / totalSpent) * 100;
              return (
                <View key={i} style={styles.catRow}>
                  <LinearGradient colors={cat.grad} style={styles.catDot} />
                  <Text style={[styles.catName, { color: t.textSoft }]}>{item.category}</Text>
                  <View style={[styles.catBarBg, { backgroundColor: t.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }]}>
                    <LinearGradient
                      colors={cat.grad}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={[styles.catBarFill, { width: `${pct}%` }]}
                    />
                  </View>
                  <Text style={[styles.catPct, { color: t.textMuted }]}>{pct.toFixed(0)}%</Text>
                  <Text style={[styles.catAmt, { color: t.text }]}>₹{(item.amount / 1000).toFixed(1)}k</Text>
                </View>
              );
            })}
          </GlassCard>
        )}

        {/* 7-day bar chart */}
        <GlassCard style={styles.section}>
          <BarChart data={barData} title="7-Day Spending" />
        </GlassCard>

        {/* Recent transactions */}
        <View style={styles.recentHeader}>
          <Text style={[styles.sectionTitle, { color: t.text }]}>Recent Transactions</Text>
        </View>
        {recent.length === 0 ? (
          <GlassCard>
            <Text style={[styles.empty, { color: t.textMuted }]}>No transactions yet.{'\n'}Tap + to add your first expense.</Text>
          </GlassCard>
        ) : (
          recent.map(tx => <TransactionItem key={tx.id} tx={tx} />)
        )}

        {/* Smart tip */}
        {topCat && (
          <GlassCard accent={t.gold} style={styles.tipCard}>
            <View style={styles.tipRow}>
              <LinearGradient colors={['#FFD700', '#FF8C00']} style={styles.tipIcon}>
                <View style={styles.tipIconSheen} />
                <TrendUpIcon size={16} color="#fff" />
              </LinearGradient>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.tipTitle, { color: t.gold }]}>Smart Tip</Text>
                <Text style={[styles.tipBody, { color: t.textMuted }]}>
                  Top spend: {topCat.category} (₹{topCat.amount.toLocaleString('en-IN')}). A cashback card could save ₹{Math.round(topCat.amount * 0.05).toLocaleString('en-IN')}/mo.
                </Text>
              </View>
            </View>
          </GlassCard>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      <FloatingButton onAdded={load} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 18, paddingTop: 58 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  appName: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  monthLabel: { fontSize: 13, marginTop: 2 },
  headerRight: { flexDirection: 'row', gap: 10 },
  themeBtn: {
    width: 40, height: 40, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },
  heroCard: { marginBottom: 14 },
  heroGrad: { borderRadius: 22, padding: 20 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  heroLabel: { fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6 },
  heroAmount: { fontSize: 36, fontWeight: '900', letterSpacing: -1 },
  heroIcon: {
    width: 50, height: 50, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', overflow: 'hidden',
  },
  heroIconSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '44%',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderTopLeftRadius: 16, borderTopRightRadius: 16,
  },
  heroDivider: { height: 1, marginBottom: 16 },
  heroStats: { flexDirection: 'row', alignItems: 'center' },
  heroStat: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  heroStatDivider: { width: 1, height: 32, marginHorizontal: 8 },
  heroStatLabel: { fontSize: 10, letterSpacing: 0.5 },
  heroStatVal: { fontSize: 14, fontWeight: '800', marginTop: 1 },
  chartCard: { marginBottom: 14 },
  chartRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ringCol: { alignItems: 'center', flex: 1 },
  budgetHint: { fontSize: 11, marginTop: 8, textAlign: 'center' },
  txCountBadge: { marginTop: 8, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  txCountText: { fontSize: 11, fontWeight: '700' },
  section: { marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 16, letterSpacing: -0.3 },
  catRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  catDot: { width: 4, height: 30, borderRadius: 2, marginRight: 10 },
  catName: { fontSize: 13, width: 88, fontWeight: '500' },
  catBarBg: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden', marginHorizontal: 8 },
  catBarFill: { height: '100%', borderRadius: 3 },
  catPct: { fontSize: 11, width: 32, textAlign: 'right' },
  catAmt: { fontSize: 12, fontWeight: '700', width: 52, textAlign: 'right' },
  recentHeader: { marginBottom: 10 },
  empty: { textAlign: 'center', paddingVertical: 28, fontSize: 14, lineHeight: 22 },
  tipCard: { marginTop: 4 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start' },
  tipIcon: {
    width: 42, height: 42, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  tipIconSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '44%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderTopLeftRadius: 14, borderTopRightRadius: 14,
  },
  tipTitle: { fontSize: 13, fontWeight: '800', marginBottom: 4 },
  tipBody: { fontSize: 13, lineHeight: 19 },
});
