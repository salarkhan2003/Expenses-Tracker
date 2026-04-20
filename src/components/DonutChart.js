import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, G, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { useTheme } from '../utils/ThemeContext';

export default function DonutChart({ data = [], total = 0, size = 210 }) {
  const t = useTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 1100, useNativeDriver: false }).start();
  }, [total, data.length]);

  const r = size / 2 - 24;
  const circ = 2 * Math.PI * r;
  const cx = size / 2, cy = size / 2;
  const SW = 24;

  let offset = 0;
  const segs = data.map((item, i) => {
    const pct = total > 0 ? item.amount / total : 0;
    const dash = pct * circ;
    const gap = circ - dash;
    const rot = (offset / circ) * 360 - 90;
    offset += dash;
    const cat = t.CATEGORY_META[item.category] || t.CATEGORY_META.Other;
    return { ...item, dash, gap, rot, i, cat };
  });

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          {segs.map(s => (
            <SvgGrad key={`dg${s.i}`} id={`dg${s.i}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={s.cat.grad[0]} stopOpacity="1" />
              <Stop offset="1" stopColor={s.cat.grad[1]} stopOpacity="1" />
            </SvgGrad>
          ))}
        </Defs>
        <G>
          <Circle cx={cx} cy={cy} r={r} fill="none"
            stroke={t.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'}
            strokeWidth={SW} />
          {segs.map(s => (
            <Circle key={s.i} cx={cx} cy={cy} r={r}
              fill="none"
              stroke={`url(#dg${s.i})`}
              strokeWidth={SW}
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={0}
              rotation={s.rot}
              origin={`${cx},${cy}`}
              strokeLinecap="round"
            />
          ))}
          <Circle cx={cx} cy={cy} r={r - SW / 2 - 6} fill={t.bgCard} />
        </G>
      </Svg>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ color: t.textMuted, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase' }}>SPENT</Text>
        <Text style={{ color: t.text, fontSize: 26, fontWeight: '800', marginTop: 2 }}>
          ₹{total >= 1000 ? (total / 1000).toFixed(1) + 'k' : total.toLocaleString('en-IN')}
        </Text>
        <Text style={{ color: t.textDim, fontSize: 11, marginTop: 2 }}>{data.length} categories</Text>
      </View>
    </View>
  );
}
