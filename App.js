import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { ThemeProvider, useTheme } from './src/utils/ThemeContext';
import DashboardScreen from './src/screens/DashboardScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { HomeIcon, ListIcon, SettingsIcon } from './src/components/Icons';

const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'Dashboard',    label: 'Home',    Icon: HomeIcon },
  { name: 'Transactions', label: 'Txns',    Icon: ListIcon },
  { name: 'Settings',     label: 'Settings', Icon: SettingsIcon },
];

function CustomTabBar({ state, navigation }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBarOuter, { paddingBottom: insets.bottom, backgroundColor: t.bgCard, borderTopColor: t.glassBorder }]}>
      <LinearGradient
        colors={t.isDark ? ['rgba(20,20,30,0)', 'rgba(20,20,30,0.98)'] : ['rgba(255,255,255,0)', 'rgba(255,255,255,0.98)']}
        style={styles.tabBarBlur}
        pointerEvents="none"
      />
      <View style={styles.tabBarInner}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { Icon, label } = TABS[index];
          const color = focused ? t.primary : t.textDim;

          return (
            <TouchableOpacity
              key={route.key}
              style={styles.tabItem}
              onPress={() => {
                Haptics.selectionAsync();
                navigation.navigate(route.name);
              }}
              activeOpacity={0.7}
            >
              {focused && (
                <LinearGradient
                  colors={[t.primary + '28', t.primary + '08']}
                  style={styles.tabActiveBg}
                />
              )}
              <Icon size={22} color={color} />
              <Text style={[styles.tabLabel, { color }]}>{label}</Text>
              {focused && <View style={[styles.tabDot, { backgroundColor: t.primary }]} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function AppNavigator() {
  const t = useTheme();
  const navTheme = {
    dark: t.isDark,
    colors: {
      primary: t.primary,
      background: t.bg,
      card: t.bgCard,
      text: t.text,
      border: 'transparent',
      notification: t.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={t.isDark ? 'light' : 'dark'} />
      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        {TABS.map(tab => (
          <Tab.Screen
            key={tab.name}
            name={tab.name}
            component={
              tab.name === 'Dashboard' ? DashboardScreen :
              tab.name === 'Transactions' ? TransactionsScreen :
              SettingsScreen
            }
          />
        ))}
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 20,
  },
  tabBarBlur: {
    position: 'absolute', top: -20, left: 0, right: 0, height: 20,
  },
  tabBarInner: {
    flexDirection: 'row',
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 6, borderRadius: 16, overflow: 'hidden',
    position: 'relative', minHeight: 52,
  },
  tabActiveBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 16,
  },
  tabLabel: { fontSize: 10, fontWeight: '700', marginTop: 4, letterSpacing: 0.3 },
  tabDot: { width: 4, height: 4, borderRadius: 2, marginTop: 3 },
});
