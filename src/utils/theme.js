export const DARK = {
  bg: '#0C0C12',
  bgDeep: '#08080E',
  bgCard: '#14141E',
  surface: '#1E1E2C',
  surfaceHigh: '#262636',
  glassBorder: 'rgba(255,255,255,0.09)',
  glassBorderStrong: 'rgba(255,255,255,0.16)',
  text: '#FFFFFF',
  textSoft: 'rgba(255,255,255,0.82)',
  textMuted: 'rgba(255,255,255,0.48)',
  textDim: 'rgba(255,255,255,0.22)',
  isDark: true,
};

export const LIGHT = {
  bg: '#F2F2F7',
  bgDeep: '#E5E5EA',
  bgCard: '#FFFFFF',
  surface: '#F2F2F7',
  surfaceHigh: '#E5E5EA',
  glassBorder: 'rgba(0,0,0,0.08)',
  glassBorderStrong: 'rgba(0,0,0,0.15)',
  text: '#0C0C12',
  textSoft: 'rgba(0,0,0,0.78)',
  textMuted: 'rgba(0,0,0,0.48)',
  textDim: 'rgba(0,0,0,0.22)',
  isDark: false,
};

export const accent = {
  primary: '#DC143C',
  primaryLight: '#FF2D55',
  primaryDark: '#8B0000',
  success: '#30D158',
  danger: '#FF453A',
  warning: '#FFD60A',
  gold: '#FFD700',
  info: '#0A84FF',
};

export const CATEGORY_META = {
  Food:          { grad: ['#FF2D55','#FF6B35'], light: '#FF2D55' },
  Transport:     { grad: ['#FF9500','#FFD60A'], light: '#FF9500' },
  Shopping:      { grad: ['#BF5AF2','#FF2D55'], light: '#BF5AF2' },
  Entertainment: { grad: ['#0A84FF','#5E5CE6'], light: '#0A84FF' },
  Health:        { grad: ['#30D158','#34C759'], light: '#30D158' },
  Bills:         { grad: ['#FFD60A','#FF9500'], light: '#FFD60A' },
  Cash:          { grad: ['#64D2FF','#0A84FF'], light: '#64D2FF' },
  Other:         { grad: ['#8E8E93','#636366'], light: '#8E8E93' },
};

export const CHART_PALETTE = [
  '#FF2D55','#FF6B35','#FFD60A','#30D158',
  '#64D2FF','#0A84FF','#BF5AF2','#FF375F',
];

export const fonts = {
  xs: 11, sm: 13, md: 15, lg: 18,
  xl: 24, xxl: 32, xxxl: 44,
};

export const radius = {
  sm: 8, md: 12, lg: 18, xl: 24, xxl: 32, full: 999,
};
