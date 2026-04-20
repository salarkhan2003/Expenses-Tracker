import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { useTheme } from '../utils/ThemeContext';

export default function SpendingRing({ spent, budget, size = 120, label = 'Budget' }) {
  const t = useTheme();
  const anim = useRef(new Animated.Value(0)).current;
  const pct = Math.min(spent / Math.max(budget, 1), 1);

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: pct, duration: 1200, useNativeDriver: false }).start();
  }, [spent, budget]);

  const r = size / 2 - 12;
  const circ = 2 * Math.PI * r;
  const cx = size / 2, cy = size / 2;
  const strokeColor = pct > 0.85 ? t.danger : pct > 0.6 ? t.warning : t.primary;
  const strokeColor2 = pct > 0.85 ? '#FF6B35' : pct > 0.6 ? '#FF9500' : t.primaryLight;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <SvgGrad id="rg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={strokeColor} stopOpacity="1" />
            <Stop offset="1" stopColor={strokeColor2} stopOpacity="1" />
          </SvgGrad>
        </Defs>
        <Circle cx={cx} cy={cy} r={r} fill="none"
          stroke={t.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'}
          strokeWidth={10} />
        <Circle cx={cx} cy={cy} r={r} fill="none"
          stroke="url(#rg)"
          strokeWidth={10}
          strokeDasharray={`${pct * circ} ${circ}`}
          strokeDashoffset={0}
          rotation={-90} origin={`${cx},${cy}`}
          strokeLinecap="round" />
      </Svg>
      <Text style={{ color: t.text, fontSize: 17, fontWeight: '800' }}>{Math.round(pct * 100)}%</Text>
      <Text style={{ color: t.textMuted, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', marginTop: 1 }}>{label}</Text>
    </View>
  );
}
