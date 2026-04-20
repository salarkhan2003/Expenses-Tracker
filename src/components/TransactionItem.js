import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../utils/ThemeContext';
import { CATEGORY_ICON_MAP, TrashIcon } from './Icons';

export default function TransactionItem({ tx, onDelete }) {
  const t = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const date = new Date(tx.date);
  const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const cat = t.CATEGORY_META[tx.category] || t.CATEGORY_META.Other;
  const CatIcon = CATEGORY_ICON_MAP[tx.category] || CATEGORY_ICON_MAP.Other;

  const onPressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, friction: 10 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5 }).start();

  return (
    <Animated.View style={[styles.wrap, { transform: [{ scale }], backgroundColor: t.bgCard, borderColor: t.glassBorder }]}>
      <TouchableOpacity activeOpacity={1} onPressIn={onPressIn} onPressOut={onPressOut} style={styles.inner}>
        <LinearGradient colors={cat.grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.iconBox}>
          <View style={styles.iconSheen} />
          <CatIcon size={18} color="#fff" />
        </LinearGradient>

        <View style={styles.info}>
          <Text style={[styles.merchant, { color: t.text }]} numberOfLines={1}>{tx.merchant}</Text>
          <Text style={[styles.meta, { color: t.textMuted }]}>{tx.category}  ·  {dateStr}  {timeStr}</Text>
        </View>

        <View style={styles.right}>
          <Text style={[styles.amount, { color: tx.type === 'credit' ? t.success : t.danger }]}>
            {tx.type === 'credit' ? '+' : '-'}₹{tx.amount?.toLocaleString('en-IN')}
          </Text>
          <View style={[styles.badge, { backgroundColor: tx.source === 'manual' ? t.warning + '22' : t.success + '22' }]}>
            <Text style={[styles.badgeText, { color: tx.source === 'manual' ? t.warning : t.success }]}>
              {tx.source === 'manual' ? 'manual' : 'auto'}
            </Text>
          </View>
        </View>

        {onDelete && (
          <TouchableOpacity onPress={() => onDelete(tx.id)} style={styles.del} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <TrashIcon size={15} color={t.textDim} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8, borderRadius: 18,
    borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  inner: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  iconBox: {
    width: 46, height: 46, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  iconSheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '45%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderTopLeftRadius: 15, borderTopRightRadius: 15,
  },
  info: { flex: 1 },
  merchant: { fontSize: 14, fontWeight: '700' },
  meta: { fontSize: 11, marginTop: 3 },
  right: { alignItems: 'flex-end', marginRight: 8 },
  amount: { fontSize: 15, fontWeight: '800' },
  badge: { marginTop: 4, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999 },
  badgeText: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  del: { padding: 4 },
});
