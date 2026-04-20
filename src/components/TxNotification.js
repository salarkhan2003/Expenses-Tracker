import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../utils/ThemeContext';
import { CloseIcon, WalletIcon } from './Icons';
import { CATEGORY_ICON_MAP } from './Icons';

const { width } = Dimensions.get('window');

export default function TxNotification({ tx, onClose }) {
  const t = useTheme();
  const slideY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!tx) return;
    Animated.parallel([
      Animated.spring(slideY, { toValue: 0, friction: 8, tension: 70, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => dismiss(), 5000);
    return () => clearTimeout(timer);
  }, [tx]);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(slideY, { toValue: -120, duration: 300, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onClose && onClose());
  };

  if (!tx) return null;
  const cat = t.CATEGORY_META[tx.category] || t.CATEGORY_META.Other;
  const CatIcon = CATEGORY_ICON_MAP[tx.category] || WalletIcon;

  return (
    <Animated.View style={[styles.wrap, { transform: [{ translateY: slideY }], opacity }]}>
      <LinearGradient
        colors={['rgba(20,20,30,0.98)', 'rgba(14,14,22,0.98)']}
        style={[styles.card, { borderColor: cat.grad[0] + '55' }]}
      >
        <LinearGradient colors={cat.grad} style={styles.iconBox}>
          <CatIcon size={18} color="#fff" />
        </LinearGradient>
        <View style={styles.info}>
          <Text style={[styles.label, { color: t.textMuted }]}>New Transaction Caught</Text>
          <Text style={[styles.merchant, { color: t.text }]} numberOfLines={1}>{tx.merchant}</Text>
          <Text style={[styles.amount, { color: cat.grad[0] }]}>
            {tx.type === 'credit' ? '+' : '-'}₹{tx.amount?.toLocaleString('en-IN')}
          </Text>
        </View>
        <TouchableOpacity onPress={dismiss} style={styles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <CloseIcon size={16} color={t.textMuted} />
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute', top: 52, left: 16, right: 16, zIndex: 9999,
  },
  card: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 20, padding: 14,
    borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5, shadowRadius: 20, elevation: 20,
  },
  iconBox: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  info: { flex: 1 },
  label: { fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 2 },
  merchant: { fontSize: 14, fontWeight: '700' },
  amount: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  closeBtn: { padding: 4 },
});
