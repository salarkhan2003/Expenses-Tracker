import React from 'react';
import Svg, { Path, Circle, Rect, Line, Polyline, G, Polygon } from 'react-native-svg';

const I = ({ size = 22, color = '#fff', children, vb = '0 0 24 24' }) => (
  <Svg width={size} height={size} viewBox={vb} fill="none" stroke={color}
    strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </Svg>
);

export const HomeIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
    <Path d="M9 21V12h6v9" />
  </I>
);

export const ListIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Line x1="8" y1="6" x2="21" y2="6" />
    <Line x1="8" y1="12" x2="21" y2="12" />
    <Line x1="8" y1="18" x2="21" y2="18" />
    <Line x1="3" y1="6" x2="3.01" y2="6" />
    <Line x1="3" y1="12" x2="3.01" y2="12" />
    <Line x1="3" y1="18" x2="3.01" y2="18" />
  </I>
);

export const ReceiptIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Polyline points="6 2 3 6 3 20 21 20 21 6 18 2" />
    <Rect x="6" y="2" width="12" height="4" />
    <Line x1="9" y1="12" x2="15" y2="12" />
    <Line x1="9" y1="16" x2="15" y2="16" />
  </I>
);

export const SettingsIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Circle cx="12" cy="12" r="3" />
    <Path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </I>
);

export const FoodIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M18 8h1a4 4 0 010 8h-1" />
    <Path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
    <Line x1="6" y1="1" x2="6" y2="4" />
    <Line x1="10" y1="1" x2="10" y2="4" />
    <Line x1="14" y1="1" x2="14" y2="4" />
  </I>
);

export const CarIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Rect x="1" y="3" width="15" height="13" rx="2" />
    <Path d="M16 8h4l3 3v5h-7V8z" />
    <Circle cx="5.5" cy="18.5" r="2.5" />
    <Circle cx="18.5" cy="18.5" r="2.5" />
  </I>
);

export const ShoppingIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
    <Line x1="3" y1="6" x2="21" y2="6" />
    <Path d="M16 10a4 4 0 01-8 0" />
  </I>
);

export const FilmIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Rect x="2" y="2" width="20" height="20" rx="2.18" />
    <Line x1="7" y1="2" x2="7" y2="22" />
    <Line x1="17" y1="2" x2="17" y2="22" />
    <Line x1="2" y1="12" x2="22" y2="12" />
    <Line x1="2" y1="7" x2="7" y2="7" />
    <Line x1="2" y1="17" x2="7" y2="17" />
    <Line x1="17" y1="17" x2="22" y2="17" />
    <Line x1="17" y1="7" x2="22" y2="7" />
  </I>
);

export const HeartIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
  </I>
);

export const ZapIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </I>
);

export const CashIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Rect x="1" y="4" width="22" height="16" rx="2" />
    <Line x1="1" y1="10" x2="23" y2="10" />
  </I>
);

export const CardIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Rect x="1" y="4" width="22" height="16" rx="2" />
    <Line x1="1" y1="10" x2="23" y2="10" />
    <Line x1="6" y1="16" x2="10" y2="16" />
  </I>
);

export const PlusIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Line x1="12" y1="5" x2="12" y2="19" />
    <Line x1="5" y1="12" x2="19" y2="12" />
  </I>
);

export const BellIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <Path d="M13.73 21a2 2 0 01-3.46 0" />
  </I>
);

export const SunIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Circle cx="12" cy="12" r="5" />
    <Line x1="12" y1="1" x2="12" y2="3" />
    <Line x1="12" y1="21" x2="12" y2="23" />
    <Line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <Line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <Line x1="1" y1="12" x2="3" y2="12" />
    <Line x1="21" y1="12" x2="23" y2="12" />
    <Line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <Line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </I>
);

export const MoonIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </I>
);

export const TrendUpIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <Polyline points="17 6 23 6 23 12" />
  </I>
);

export const TrendDownIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
    <Polyline points="17 18 23 18 23 12" />
  </I>
);

export const WalletIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" />
    <Path d="M16 3H8a2 2 0 00-2 2v2h12V5a2 2 0 00-2-2z" />
    <Circle cx="17" cy="14" r="1" fill="currentColor" />
  </I>
);

export const CloseIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Line x1="18" y1="6" x2="6" y2="18" />
    <Line x1="6" y1="6" x2="18" y2="18" />
  </I>
);

export const SearchIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Circle cx="11" cy="11" r="8" />
    <Line x1="21" y1="21" x2="16.65" y2="16.65" />
  </I>
);

export const TrashIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Polyline points="3 6 5 6 21 6" />
    <Path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
    <Path d="M10 11v6M14 11v6" />
    <Path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
  </I>
);

export const CameraIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
    <Circle cx="12" cy="13" r="4" />
  </I>
);

export const ImageIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Rect x="3" y="3" width="18" height="18" rx="2" />
    <Circle cx="8.5" cy="8.5" r="1.5" />
    <Polyline points="21 15 16 10 5 21" />
  </I>
);

export const EditIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <Path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </I>
);

export const CheckIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Polyline points="20 6 9 17 4 12" />
  </I>
);

export const PercentIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Line x1="19" y1="5" x2="5" y2="19" />
    <Circle cx="6.5" cy="6.5" r="2.5" />
    <Circle cx="17.5" cy="17.5" r="2.5" />
  </I>
);

export const FileTextIcon = ({ size, color }) => (
  <I size={size} color={color}>
    <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <Polyline points="14 2 14 8 20 8" />
    <Line x1="16" y1="13" x2="8" y2="13" />
    <Line x1="16" y1="17" x2="8" y2="17" />
    <Polyline points="10 9 9 9 8 9" />
  </I>
);

export const CATEGORY_ICON_MAP = {
  Food: FoodIcon,
  Transport: CarIcon,
  Shopping: ShoppingIcon,
  Entertainment: FilmIcon,
  Health: HeartIcon,
  Bills: ZapIcon,
  Cash: CashIcon,
  Other: CardIcon,
};
