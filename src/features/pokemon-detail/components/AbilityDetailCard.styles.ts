import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants aligning AbilityDetailCard with MoveDetailCard and Quick Preview
// Español: Constantes nombradas de geometría alineando AbilityDetailCard con MoveDetailCard y Quick Preview
const CARD_MAX_WIDTH = 360;
const CLOSE_BUTTON_SIZE = 34;
const POKEBALL_DECORATION_SIZE = 120;
const POKEBALL_DECORATION_OFFSET = -30;
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for AbilityDetailCard using active theme colors and shadows
// Español: Construye estilos reactivos para AbilityDetailCard usando colores y sombras activos
export const createAbilityDetailCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    card: {
      width: '100%',
      maxWidth: CARD_MAX_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: radii.xxl,
      overflow: 'hidden',
      ...shadows.xl,
    },
    header: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.base,
      position: 'relative',
      overflow: 'hidden',
      flexShrink: 0,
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
    headerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    title: { ...typography.sectionTitle, color: colors.textInverse, flex: 1 },
    closeButton: {
      width: CLOSE_BUTTON_SIZE,
      height: CLOSE_BUTTON_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.overlayLight,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    badgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
    slotBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.overlayLight,
    },
    slotBadgeText: { ...typography.badge, color: colors.textInverse },
    bodyScroll: { flexGrow: 0, flexShrink: 1 },
    bodyContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.base, gap: spacing.base },
    description: { ...typography.body, color: colors.textSecondary },
    debutRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    debutLabel: { ...typography.caption, color: colors.textMuted, flexShrink: 0 },
    debutValue: { ...typography.caption, color: colors.textPrimary, flex: 1, textAlign: 'right' },
    effectBlock: { gap: spacing.xs },
    sectionTitle: { ...typography.caption, color: colors.textMuted },
    effectBox: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
    },
    effectText: { ...typography.caption, color: colors.textSecondary },
    retryButton: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radii.pill },
    retryButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });
