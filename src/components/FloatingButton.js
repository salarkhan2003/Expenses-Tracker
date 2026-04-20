import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Modal, Animated, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../utils/ThemeContext';
import { SmsParser } from '../services/SmsParser';
import { PlusIcon, CATEGORY_ICON_MAP } from './Icons';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Bills', 'Cash', 'Other'];

export default function FloatingButton({ onAdded }) {
  const t = useTheme();
  const [visible, setVisible] = useState(false);
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const fabScale = useRef(new Animated.Value(1)).current;
  const sheetY = useRef(new Animated.Value(600)).current;
  const backdropOp = useRef(new Animated.Value(0)).current;

  const open = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setVisible(true);
    Animated.parallel([
      Animated.spring(sheetY, { toValue: 0, friction: 9, tension: 65, useNativeDriver: true }),
      Animated.timing(backdropOp, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();
  };

  const close = () => {
    Animated.parallel([
      Animated.timing(sheetY, { toValue: 600, duration: 280, useNativeDriver: true }),
      Animated.timing(backdropOp, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => {
      setVisible(false);
      setAmount(''); setMerchant(''); setCategory('Food'); setNote('');
    });
  };

  const submit = async () => {
    if (!amount || isNaN(parseFloat(amount))) return;
    await SmsParser.addManual({ amount, merchant, category, note });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (onAdded) onAdded();
    close();
  };

  const fabPressIn = () => Animated.spring(fabScale, { toValue: 0.88, useNativeDriver: true, friction: 8 }).start();
  const fabPressOut = () => { Animated.spring(fabScale, { toValue: 1, useNativeDriver: true, friction: 5 }).start(); open(); };

  return (
    <>
      <Animated.View style={[styles.fab, { transform: [{ scale: fabScale }] }]}>
        <TouchableOpacity activeOpacity={1} onPressIn={fabPressIn} onPressOut={fabPressOut}>
          <LinearGradient colors={['#FF2D55', '#DC143C', '#8B0000']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fabGrad}>
            <View style={styles.fabSheen} />
            <PlusIcon size={26} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <Modal visible={visible} transparent animationType="none" onRequestClose={close}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOp }]}>
            <TouchableOpacity style={{ flex: 1 }} onPress={close} activeOpacity={1} />
          </Animated.View>
          <Animated.View style={[styles.sheet, { backgroundColor: t.bgCard, transform: [{ translateY: sheetY }] }]}>
            <View style={[styles.handle, { backgroundColor: t.textDim }]} />
            <Text style={[styles.title, { color: t.text }]}>Add Expense</Text>

            <View style={[styles.amountRow, { backgroundColor: t.surface, borderColor: t.primary + '55' }]}>
              <Text style={[styles.rupee, { color: t.primary }]}>₹</Text>
              <TextInput
                style={[styles.amountInput, { color: t.text }]}
                placeholder="0.00"
                placeholderTextColor={t.textDim}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
                autoFocus
              />
            </View>

            <TextInput style={[styles.input, { backgroundColor: t.surface, color: t.text, borderColor: t.glassBorder }]}
              placeholder="Merchant / Where" placeholderTextColor={t.textDim} value={merchant} onChangeText={setMerchant} />
            <TextInput style={[styles.input, { backgroundColor: t.surface, color: t.text, borderColor: t.glassBorder }]}
              placeholder="Note (optional)" placeholderTextColor={t.textDim} value={note} onChangeText={setNote} />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {CATEGORIES.map(c => {
                const cat = t.CATEGORY_META[c] || t.CATEGORY_META.Other;
                const CatIcon = CATEGORY_ICON_MAP[c];
                const active = category === c;
                return (
                  <TouchableOpacity key={c} onPress={() => { setCategory(c); Haptics.selectionAsync(); }} style={{ marginRight: 10 }}>
                    {active ? (
                      <LinearGradient colors={cat.grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.catActive}>
                        <View style={styles.catSheen} />
                        <CatIcon size={16} color="#fff" />
                        <Text style={styles.catLabelActive}>{c}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={[styles.catChip, { backgroundColor: t.surface, borderColor: t.glassBorder }]}>
                        <CatIcon size={16} color={t.textMuted} />
                        <Text style={[styles.catLabel, { color: t.textMuted }]}>{c}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity onPress={submit} activeOpacity={0.9}>
              <LinearGradient colors={['#FF2D55', '#DC143C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.submitBtn}>
                <View style={styles.submitSheen} />
                <Text style={styles.submitText}>Save Expense</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', bottom: 96, right: 22,
    width: 62, height: 62, borderRadius: 31,
    shadowColor: '#DC143C', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.65, shadowRadius: 18, elevation: 18, zIndex: 100,
  },
  fabGrad: {
    width: 62, height: 62, borderRadius: 31,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', overflow: 'hidden',
  },
  fabSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '44%',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderTopLeftRadius: 31, borderTopRightRadius: 31,
  },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet: {
    borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: 24, paddingBottom: 44,
    borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000', shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.3, shadowRadius: 20, elevation: 20,
  },
  handle: { width: 44, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 20, letterSpacing: -0.5 },
  amountRow: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, paddingHorizontal: 16, marginBottom: 14,
    borderWidth: 1.5,
  },
  rupee: { fontSize: 28, fontWeight: '800', marginRight: 4 },
  amountInput: { flex: 1, fontSize: 28, fontWeight: '800', paddingVertical: 14 },
  input: {
    borderRadius: 14, padding: 14, fontSize: 15,
    marginBottom: 12, borderWidth: 1,
  },
  catActive: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 999, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  catSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '50%',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  catChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 999, borderWidth: 1,
  },
  catLabelActive: { color: '#fff', fontSize: 13, fontWeight: '700', marginLeft: 6 },
  catLabel: { fontSize: 13, marginLeft: 6 },
  submitBtn: {
    borderRadius: 18, padding: 18, alignItems: 'center',
    overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },
  submitSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '44%',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderTopLeftRadius: 18, borderTopRightRadius: 18,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
});
