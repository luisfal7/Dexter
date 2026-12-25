import { StyleSheet } from 'react-native';
import {
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for the Android-safe floating settings menu card
// Español: Constantes nombradas de geometría para la tarjeta flotante de menú de ajustes
const CARD_MAX_WIDTH = 380;
const ICON_BOX_SIZE = 36;
const ROW_DIVIDER_HEIGHT = 1;

// English: Builds reactive styles separating outer elevation shadow from inner overflow clipping
// Español: Construye estilos reactivos separando la sombra de elevación externa del recorte interno
export const createFloatingMenuModalStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    modalRoot: {
      flex: 1,
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingHorizontal: metrics.floatingTabBar.horizontalMargin,
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.overlay,
    },
    cardShadow: {
      width: '100%',
      maxWidth: CARD_MAX_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: radii.xxl,
      ...shadows.xl,
    },
    cardClip: {
      borderRadius: radii.xxl,
      overflow: 'hidden',
      paddingHorizontal: spacing.base,
      paddingTop: spacing.base,
      paddingBottom: spacing.sm,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.xs,
    },
    title: {
      ...typography.sectionTitle,
      color: colors.textPrimary,
      flexShrink: 1,
    },
    closeButton: {
      padding: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xs,
      gap: spacing.md,
    },
    rowDivider: {
      height: ROW_DIVIDER_HEIGHT,
      backgroundColor: colors.border,
      marginHorizontal: spacing.xs,
    },
    iconBox: {
      width: ICON_BOX_SIZE,
      height: ICON_BOX_SIZE,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    rowLabel: {
      ...typography.cardTitle,
      color: colors.textPrimary,
      flexShrink: 0,
    },
    rowTrailing: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: spacing.xs,
      minWidth: 0,
    },
    rowValue: {
      ...typography.caption,
      color: colors.textMuted,
      textAlign: 'right',
      flexShrink: 1,
    },
  });
