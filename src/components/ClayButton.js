import React, { useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

export default function ClayButton({ label, onPress, colors: gc, icon: Icon, style, small, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  const gradColors = gc || ['#DC143C', '#8B0000'];

  const onPressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, friction: 8 }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5 }).start();
    if (onPress && !disabled) onPress();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled}
      >
        <LinearGradient
          colors={disabled ? ['#444', '#333'] : gradColors}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.btn, small && styles.small]}
        >
          {/* Clay top sheen */}
          <View style={[styles.sheen, small && styles.sheenSmall]} />
          {Icon && <View style={styles.iconWrap}><Icon size={18} color="#fff" /></View>}
          <Text style={[styles.label, small && styles.labelSm]}>{label}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 20,
    paddingVertical: 16, paddingHorizontal: 28,
    alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 10, elevation: 10,
    overflow: 'hidden',
  },
  small: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 14 },
  sheen: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '42%',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  sheenSmall: { borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  iconWrap: { marginRight: 8 },
  label: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  labelSm: { fontSize: 13 },
});
