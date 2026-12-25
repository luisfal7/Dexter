import { StyleSheet } from 'react-native';
import {
  fontWeights,
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for the floating capsule, 5 tab slots, badge, and indicator dot
// Español: Constantes nombradas de geometría para la cápsula flotante, 5 pestañas, insignia y punto activo
const CAPSULE_MAX_WIDTH = 440;
const ICON_SLOT_SIZE = 24;
const INDICATOR_DOT_SIZE = 4;
const COMPARE_BADGE_SIZE = 15;
const COMPARE_BADGE_TOP_OFFSET = -3;
const COMPARE_BADGE_RIGHT_OFFSET = -8;
const COMPARE_BADGE_FONT_SIZE = 9;
const TAB_LABEL_LINE_HEIGHT = 12;

// English: Builds reactive styles separating outer shadow capsule from inner overflow clipping for Android
// Español: Construye estilos reactivos separando la cápsula con sombra externa del recorte interno para Android
export const createFloatingTabBarStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    wrapper: {
      position: 'absolute',
      left: metrics.floatingTabBar.horizontalMargin,
      right: metrics.floatingTabBar.horizontalMargin,
      alignItems: 'center',
    },
    capsuleShadow: {
      width: '100%',
      maxWidth: CAPSULE_MAX_WIDTH,
      height: metrics.floatingTabBar.height,
      borderRadius: metrics.floatingTabBar.borderRadius,
      backgroundColor: colors.surface,
      ...shadows.xl,
    },
    capsuleClip: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: metrics.floatingTabBar.borderRadius,
      overflow: 'hidden',
      paddingHorizontal: spacing.xs,
    },
    tabButton: {
      flex: 1,
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.xxs,
      gap: spacing.xxs,
    },
    iconSlot: {
      width: ICON_SLOT_SIZE,
      height: ICON_SLOT_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    compareBadge: {
      position: 'absolute',
      top: COMPARE_BADGE_TOP_OFFSET,
      right: COMPARE_BADGE_RIGHT_OFFSET,
      width: COMPARE_BADGE_SIZE,
      height: COMPARE_BADGE_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.categories.compare,
      alignItems: 'center',
      justifyContent: 'center',
    },
    compareBadgeText: {
      fontSize: COMPARE_BADGE_FONT_SIZE,
      fontWeight: fontWeights.bold,
      color: colors.textInverse,
      includeFontPadding: false,
    },
    label: {
      ...typography.micro,
      lineHeight: TAB_LABEL_LINE_HEIGHT,
      color: colors.textMuted,
      textAlign: 'center',
    },
    labelActive: {
      color: colors.primary,
    },
    dotSlot: {
      height: INDICATOR_DOT_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeDot: {
      width: INDICATOR_DOT_SIZE,
      height: INDICATOR_DOT_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.primary,
    },
    dotVisible: { opacity: 1 },
    dotHidden: { opacity: 0 },
  });
