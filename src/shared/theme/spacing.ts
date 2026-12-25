import { Dimensions, type Insets } from 'react-native';

// English: Capture initial window dimensions for responsive layout metrics
// Español: Captura las dimensiones iniciales de la ventana para métricas de diseño responsivo
const { width: windowWidth, height: windowHeight } = Dimensions.get('window');

// English: Standardized spacing scale eliminating magic pixel numbers across views
// Español: Escala de espaciado estandarizada que elimina números mágicos de píxeles en las vistas
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
} as const;

// English: Standardized border radius scale for cards, inputs, badges, and pills
// Español: Escala estandarizada de radios de borde para tarjetas, inputs, insignias y píldoras
export const radii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 9999,
} as const;

// English: Default hit slop applied to icon buttons to ensure comfortable touch targets
// Español: Área táctil adicional por defecto aplicada a botones de icono para garantizar comodidad
const defaultHitSlop: Insets = {
  top: spacing.sm,
  bottom: spacing.sm,
  left: spacing.sm,
  right: spacing.sm,
};

// English: Global layout and icon sizing metrics for responsive UI consistency
// Español: Métricas globales de diseño y tamaños de icono para consistencia visual responsiva
export const metrics = {
  screenWidth: windowWidth,
  screenHeight: windowHeight,
  screenHorizontalPadding: spacing.xl,
  screenVerticalPadding: spacing.xl,
  headerHeight: 56,
  buttonHeight: 50,
  categoryCardHeight: 65,
  touchTargetMin: 44,
  borderRadius: radii.md,
  cardBorderRadius: radii.lg,
  hitSlop: defaultHitSlop,
  icons: {
    xs: 14,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 28,
    xxl: 32,
    hero: 64,
  },
  floatingTabBar: {
    height: 64,
    horizontalMargin: 16,
    bottomGap: 12,
    borderRadius: 32,
    clearance: 92,
  },
} as const;

// English: Exported token key types for strict prop typing
// Español: Tipos de claves de tokens exportados para tipado estricto de props
export type SpacingToken = keyof typeof spacing;
export type RadiusToken = keyof typeof radii;
export type IconSizeToken = keyof typeof metrics.icons;
