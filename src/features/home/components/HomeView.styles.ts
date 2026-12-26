import { StyleSheet } from 'react-native';
import {
  metrics,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for the curved hero, floating search bar, and news sheet clearance
// Español: Constantes nombradas de geometría para la cabecera curva, buscador flotante y margen de noticias
const HERO_CURVE_RADIUS = 30;
const POKEBALL_DECORATION_SIZE = 210;
const POKEBALL_DECORATION_OFFSET = -42;
const SEARCH_BAR_OVERLAP_OFFSET = metrics.buttonHeight / 2;
const SUBTITLE_OPACITY = 0.9;
const NEWS_SHEET_CLEARANCE = 260;

// English: Builds reactive styles for the redesigned HomeView keeping search shadows unclipped on Android
// Español: Construye estilos reactivos para el HomeView rediseñado sin recortar la sombra del buscador en Android
export const createHomeViewStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.surfaceAlt,
    },
    scrollContent: {
      paddingBottom: NEWS_SHEET_CLEARANCE,
    },
    heroBand: {
      position: 'relative',
      marginBottom: spacing.lg,
    },
    heroCurveLayer: {
      position: 'absolute',
      top: spacing.none,
      left: spacing.none,
      right: spacing.none,
      bottom: SEARCH_BAR_OVERLAP_OFFSET,
      backgroundColor: colors.heroBackground,
      borderBottomLeftRadius: HERO_CURVE_RADIUS,
      borderBottomRightRadius: HERO_CURVE_RADIUS,
      overflow: 'hidden',
    },
    pokeballDecoration: {
      position: 'absolute',
      top: POKEBALL_DECORATION_OFFSET,
      right: POKEBALL_DECORATION_OFFSET,
      width: POKEBALL_DECORATION_SIZE,
      height: POKEBALL_DECORATION_SIZE,
      borderRadius: POKEBALL_DECORATION_SIZE / 2,
      backgroundColor: colors.overlaySubtle,
    },
    heroContent: {
      paddingHorizontal: metrics.screenHorizontalPadding,
    },
    headerTitle: {
      ...typography.hero,
      color: colors.textInverse,
    },
    subtitle: {
      ...typography.subtitle,
      color: colors.textInverse,
      marginTop: spacing.xs,
      marginBottom: spacing.base,
      opacity: SUBTITLE_OPACITY,
    },
    searchBarSlot: {
      paddingHorizontal: metrics.screenHorizontalPadding,
    },
    searchBarCapsule: {
      backgroundColor: colors.surface,
      ...shadows.md,
    },
  });
