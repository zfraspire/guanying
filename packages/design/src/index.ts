export type ThemeMode = 'dark' | 'light';

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48,
} as const;

export const radius = {
  xs: 6, sm: 10, md: 16, lg: 22, xl: 32, pill: 999,
} as const;

export const fontSize = {
  xs: 11, sm: 13, md: 15, lg: 18, xl: 22, xxl: 30, hero: 40,
} as const;

export const fontWeight = {
  regular: '400', medium: '500', semibold: '600', bold: '700',
} as const;

const scale = { spacing, radius, fontSize, fontWeight };

export const darkColors = {
  primary: '#7C5CFF',
  primaryHover: '#9178FF',
  primarySoft: 'rgba(124, 92, 255, 0.16)',
  accent: '#00D6B4',
  accentSoft: 'rgba(0, 214, 180, 0.14)',
  warm: '#FF7A59',
  background: '#0A0A10',
  backgroundElevated: '#101018',
  surface: '#17171F',
  surfaceElevated: '#21212D',
  border: '#2C2C3A',
  text: '#F6F6FA',
  textSecondary: '#A6A6BA',
  textMuted: '#707085',
  danger: '#FF5470',
  success: '#3DD68C',
  overlay: 'rgba(0, 0, 0, 0.72)',
  skeleton: '#23232F',
};

export const lightColors = {
  primary: '#6B4EFF',
  primaryHover: '#5A3DF0',
  primarySoft: 'rgba(107, 78, 255, 0.10)',
  accent: '#00BFA0',
  accentSoft: 'rgba(0, 191, 160, 0.10)',
  warm: '#FF6B45',
  background: '#F6F6FA',
  backgroundElevated: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceElevated: '#F0F0F6',
  border: '#E4E4ED',
  text: '#17171F',
  textSecondary: '#5C5C70',
  textMuted: '#9494A6',
  danger: '#E63E5C',
  success: '#1FA96B',
  overlay: 'rgba(20, 20, 30, 0.48)',
  skeleton: '#ECECF2',
};

export type ThemeColors = typeof darkColors;

export function getColors(theme: ThemeMode): ThemeColors {
  return theme === 'dark' ? darkColors : lightColors;
}

/** 双端共用的设计 token，RN 内联样式与 Web CSS 变量均由此派生 */
export const tokens = {
  ...scale,
  colors: darkColors,
  darkColors,
  lightColors,
  getColors,
};
