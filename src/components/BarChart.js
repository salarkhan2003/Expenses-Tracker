import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../utils/ThemeContext';

export default function BarChart({ data = [], title = '7-Day Spending' }) {
  const t = useTheme();
  const anims = useRef(data.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    anims.forEach(a => a.setValue(0));
    Animated.stagger(55, anims.map((a, i) =>
      Animated.spring(a, { toValue: 1, friction: 7, tension: 50, useNativeDriver: false })
    )).start();
  }, [JSON.stringify(data.map(d => d.amount))]);

  const max = Math.max(...data.map(d => d.amount), 1);
  const BAR_H = 90;
  const palette = t.CHART_PALETTE;

  return (
    <View>
      <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginBottom: 16 }}>{title}</Text>
      <View style={styles.row}>
        {data.map((d, i) => {
          const pct = d.amount / max;
          const barH = anims[i]
            ? anims[i].interpolate({ inputRange: [0, 1], outputRange: [2, Math.max(pct * BAR_H, 4)] })
            : pct * BAR_H;
          const col = palette[i % palette.length];
          const col2 = palette[(i + 1) % palette.length];
          return (
            <View key={i} style={styles.col}>
              <View style={[styles.barBg, { height: BAR_H, backgroundColor: t.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)' }]}>
                <Animated.View style={[styles.barFill, { height: barH }]}>
                  <LinearGradient colors={[col, col2]} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
                </Animated.View>
              </View>
              <Text style={[styles.dayLabel, { color: t.textMuted }]}>{d.label}</Text>
              {d.amount > 0 && (
                <Text style={[styles.amt, { color: t.textDim }]}>
                  {d.amount >= 1000 ? (d.amount / 1000).toFixed(1) + 'k' : d.amount}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  col: { alignItems: 'center', flex: 1 },
  barBg: { width: 26, borderRadius: 10, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 10, overflow: 'hidden', minHeight: 4 },
  dayLabel: { fontSize: 10, marginTop: 6, fontWeight: '600' },
  amt: { fontSize: 8, marginTop: 2 },
});
