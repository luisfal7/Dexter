import type { TextStyle } from 'react-native';

// English: Standardized font size tokens
// Español: Tokens estandarizados de tamaño de fuente
export const fontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  display: 28,
  hero: 32,
} as const;

// English: Standardized font weight tokens aligned with React Native TextStyle
// Español: Tokens estandarizados de peso tipográfico alineados con TextStyle de React Native
export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const satisfies Record<string, TextStyle['fontWeight']>;

// English: Standardized line height tokens paired with font sizes
// Español: Tokens estandarizados de altura de línea emparejados con los tamaños de fuente
export const lineHeights = {
  xs: 14,
  sm: 16,
  md: 20,
  base: 22,
  lg: 24,
  xl: 26,
  xxl: 30,
  display: 34,
  hero: 38,
} as const;

// English: Supported semantic typography variants across the application
// Español: Variantes tipográficas semánticas soportadas en toda la aplicación
export type TypographyVariant =
  | 'hero'
  | 'screenTitle'
  | 'sectionTitle'
  | 'cardTitle'
  | 'subtitle'
  | 'body'
  | 'bodyBold'
  | 'caption'
  | 'badge'
  | 'micro';

// English: Semantic typography presets combining size, weight, and line height
// Español: Presets tipográficos semánticos que combinan tamaño, peso y altura de línea
export const typography: Record<TypographyVariant, TextStyle> = {
  hero: {
    fontSize: fontSizes.hero,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.hero,
  },
  screenTitle: {
    fontSize: fontSizes.display,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.display,
  },
  sectionTitle: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.xl,
  },
  cardTitle: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.base,
  },
  subtitle: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.base,
  },
  body: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.md,
  },
  bodyBold: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.md,
  },
  caption: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.sm,
  },
  badge: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.sm,
  },
  micro: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.xs,
  },
};
