import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, ScrollView, StatusBar, Switch, Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../utils/ThemeContext';
import { StorageService } from '../services/StorageService';
import GlassCard from '../components/GlassCard';
import ClayButton from '../components/ClayButton';
import { SunIcon, MoonIcon, TrashIcon, WalletIcon, BellIcon, ZapIcon } from '../components/Icons';

const THEMES = [
  { id: 'crimson', label: 'Crimson',   grad: ['#DC143C','#8B0000'], free: true },
  { id: 'gold',    label: 'Liquid Gold', grad: ['#FFD700','#FF8C00'], free: false },
  { id: 'cyber',   label: 'Cyberpunk',  grad: ['#BF5AF2','#0A84FF'], free: false },
  { id: 'ocean',   label: 'Deep Ocean', grad: ['#0A84FF','#30D158'], free: false },
];

export default function SettingsScreen() {
  const t = useTheme();
  const [budget, setBudget] = useState('30000');
  const [selectedTheme, setSelectedTheme] = useState('crimson');
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [saved, setSaved] = useState(false);
  const saveScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    StorageService.getSettings().then(s => {
      setBudget(String(s.monthlyBudget || 30000));
      setSelectedTheme(s.theme || 'crimson');
      setSmsEnabled(s.smsEnabled !== false);
      setHapticEnabled(s.hapticEnabled !== false);
      setNotifEnabled(s.notifEnabled !== false);
    });
  }, []);

  const save = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await StorageService.saveSettings({
      monthlyBudget: parseFloat(budget) || 30000,
      currency: '₹', theme: selectedTheme,
      smsEnabled, hapticEnabled, notifEnabled,
    });
    setSaved(true);
    Animated.sequence([
      Animated.spring(saveScale, { toValue: 0.95, useNativeDriver: true, friction: 8 }),
      Animated.spring(saveScale, { toValue: 1, useNativeDriver: true, friction: 5 }),
    ]).start();
    setTimeout(() => setSaved(false), 2500);
  };

  const clearData = () => {
    Alert.alert('Clear All Data', 'This will permanently delete all transactions. Cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete All', style: 'destructive', onPress: () => StorageService.clearAll() },
    ]);
  };

  const Row = ({ icon: Icon, label, hint, value, onValueChange, color }) => (
    <View style={[styles.toggleRow, { borderBottomColor: t.glassBorder }]}>
      <View style={[styles.toggleIcon, { backgroundColor: (color || t.primary) + '22' }]}>
        <Icon size={16} color={color || t.primary} />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={[styles.toggleLabel, { color: t.text }]}>{label}</Text>
        {hint && <Text style={[styles.toggleHint, { color: t.textMuted }]}>{hint}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => { onValueChange(v); Haptics.selectionAsync(); }}
        trackColor={{ false: t.surface, true: t.primary }}
        thumbColor="#fff"
      />
    </View>
  );

  return (
    <ScrollView style={[styles.root, { backgroundColor: t.bg }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={t.isDark ? 'light-content' : 'dark-content'} backgroundColor={t.bg} />

      <View style={styles.header}>
        <Text style={[styles.title, { color: t.text }]}>Settings</Text>
        <TouchableOpacity onPress={t.toggleTheme} style={[styles.themeToggle, { backgroundColor: t.surface, borderColor: t.glassBorder }]}>
          {t.isDark
            ? <><SunIcon size={16} color={t.warning} /><Text style={[styles.themeToggleText, { color: t.warning }]}>Light</Text></>
            : <><MoonIcon size={16} color={t.primary} /><Text style={[styles.themeToggleText, { color: t.primary }]}>Dark</Text></>
          }
        </TouchableOpacity>
      </View>

      {/* Budget */}
      <GlassCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: t.primary + '22' }]}>
            <WalletIcon size={16} color={t.primary} />
          </View>
          <Text style={[styles.cardTitle, { color: t.text }]}>Monthly Budget</Text>
        </View>
        <View style={[styles.budgetRow, { backgroundColor: t.surface, borderColor: t.primary + '55' }]}>
          <Text style={[styles.rupee, { color: t.primary }]}>₹</Text>
          <TextInput
            style={[styles.budgetInput, { color: t.text }]}
            value={budget}
            onChangeText={setBudget}
            keyboardType="numeric"
            placeholderTextColor={t.textDim}
          />
        </View>
        <Text style={[styles.hint, { color: t.textMuted }]}>Sets the spending limit shown on your dashboard ring</Text>
      </GlassCard>

      {/* Toggles */}
      <GlassCard style={styles.card}>
        <Row icon={ZapIcon} label="SMS Auto-Parsing" hint="Detect transactions from bank SMS" value={smsEnabled} onValueChange={setSmsEnabled} />
        <Row icon={BellIcon} label="In-App Notifications" hint="Show banner when a transaction is caught" value={notifEnabled} onValueChange={setNotifEnabled} color={t.info} />
        <Row icon={ZapIcon} label="Haptic Feedback" hint="Vibrate on transaction events" value={hapticEnabled} onValueChange={setHapticEnabled} color={t.success} />
      </GlassCard>

      {/* Theme */}
      <GlassCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: t.warning + '22' }]}>
            <SunIcon size={16} color={t.warning} />
          </View>
          <Text style={[styles.cardTitle, { color: t.text }]}>Color Theme</Text>
        </View>
        <View style={styles.themeGrid}>
          {THEMES.map(th => (
            <TouchableOpacity
              key={th.id}
              style={[styles.themeItem, { borderColor: selectedTheme === th.id ? th.grad[0] : 'transparent' }]}
              onPress={() => {
                if (!th.free) { Alert.alert('Premium Theme', `Unlock ${th.label} for ₹99.\nComing soon!`); return; }
                setSelectedTheme(th.id); Haptics.selectionAsync();
              }}
            >
              <LinearGradient colors={th.grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.themeGrad}>
                <View style={styles.themeSheen} />
                {selectedTheme === th.id && <Text style={styles.themeCheck}>✓</Text>}
              </LinearGradient>
              <Text style={[styles.themeLabel, { color: t.textSoft }]}>{th.label}</Text>
              {!th.free && (
                <View style={[styles.proBadge, { backgroundColor: t.bgCard }]}>
                  <Text style={[styles.proText, { color: t.gold }]}>PRO</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </GlassCard>

      {/* Save */}
      <Animated.View style={{ transform: [{ scale: saveScale }], marginBottom: 14 }}>
        <ClayButton
          label={saved ? '✓  Saved' : 'Save Settings'}
          onPress={save}
          colors={saved ? ['#30D158', '#1A8A3A'] : ['#FF2D55', '#DC143C']}
        />
      </Animated.View>

      {/* About */}
      <GlassCard style={styles.card}>
        <Text style={[styles.cardTitle, { color: t.text }]}>About</Text>
        <Text style={[styles.hint, { color: t.textMuted }]}>
          Expense Tracker v1.0{'\n'}
          Local-first · Zero cloud · Your data stays on your device.{'\n'}
          SMS parsing requires a native build (not Expo Go).
        </Text>
      </GlassCard>

      <TouchableOpacity style={[styles.dangerBtn, { borderColor: t.danger + '55', backgroundColor: t.danger + '0D' }]} onPress={clearData}>
        <TrashIcon size={16} color={t.danger} />
        <Text style={[styles.dangerText, { color: t.danger }]}>Clear All Data</Text>
      </TouchableOpacity>

      <View style={{ height: 90 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 18, paddingTop: 58 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  themeToggle: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 14, borderWidth: 1,
  },
  themeToggleText: { fontSize: 13, fontWeight: '700' },
  card: { marginBottom: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cardIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  hint: { fontSize: 12, lineHeight: 18, marginTop: 6 },
  budgetRow: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, paddingHorizontal: 14, borderWidth: 1.5, marginBottom: 6,
  },
  rupee: { fontSize: 24, fontWeight: '800', marginRight: 4 },
  budgetInput: { flex: 1, fontSize: 24, fontWeight: '800', paddingVertical: 12 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  toggleIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  toggleLabel: { fontSize: 14, fontWeight: '600' },
  toggleHint: { fontSize: 11, marginTop: 2 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  themeItem: { width: '46%', borderRadius: 18, overflow: 'hidden', borderWidth: 2 },
  themeGrad: { height: 64, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  themeSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '44%',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  themeCheck: { color: '#fff', fontSize: 24, fontWeight: '900' },
  themeLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center', paddingVertical: 8 },
  proBadge: { position: 'absolute', top: 6, right: 6, borderRadius: 5, paddingHorizontal: 5, paddingVertical: 2 },
  proText: { fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  dangerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 14,
  },
  dangerText: { fontSize: 15, fontWeight: '700' },
});
