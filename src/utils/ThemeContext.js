import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK, LIGHT, accent, CATEGORY_META, CHART_PALETTE, fonts, radius } from './theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('et_theme').then(v => {
      if (v !== null) setIsDark(v === 'dark');
    });
  }, []);

  const toggle = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem('et_theme', next ? 'dark' : 'light');
  };

  const base = isDark ? DARK : LIGHT;
  const t = { ...base, ...accent, CATEGORY_META, CHART_PALETTE, fonts, radius, isDark, toggleTheme: toggle };

  return <ThemeContext.Provider value={t}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
