import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../utils/ThemeContext';

export default function GlassCard({ children, style, accent, noPad }) {
  const t = useTheme();
  return (
    <View style={[
      styles.card,
      {
        backgroundColor: t.bgCard,
        borderColor: accent ? (accent + '44') : t.glassBorder,
        shadowColor: accent || '#000',
      },
      noPad && { padding: 0 },
      style,
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
});
