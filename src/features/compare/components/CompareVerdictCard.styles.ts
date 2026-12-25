import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named border and mini-sprite geometry constants for the Verdict summary card
// Español: Constantes nombradas de borde y geometría de mini-sprites para la tarjeta de Veredicto
const CARD_BORDER_WIDTH = 1;
const OVERALL_SPRITE_SIZE = 34;
const TILE_SPRITE_SIZE = 24;

// English: Builds reactive styles for CompareVerdictCard using active theme colors
// Español: Construye estilos reactivos para CompareVerdictCard usando colores activos del tema
export const createCompareVerdictCardStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    section: { gap: spacing.sm },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary },
    overallCard: {
      backgroundColor: colors.compare.winnerSurface,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.compare.winnerAccent,
      padding: spacing.md,
      gap: spacing.sm,
    },
    overallCardTie: { borderColor: colors.compare.tieAccent },
    overallHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    overallBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 1 },
    overallBadgeText: { ...typography.badge, color: colors.compare.winnerAccent },
    overallBadgeTextTie: { color: colors.compare.tieAccent },
    overallValuePill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.compare.winnerAccent,
    },
    overallValuePillTie: { backgroundColor: colors.compare.tieAccent },
    overallValueText: { ...typography.micro, color: colors.textInverse },
    overallWinnersRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    spritesCluster: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs, flexShrink: 0 },
    overallSprite: { width: OVERALL_SPRITE_SIZE, height: OVERALL_SPRITE_SIZE },
    overallWinnerNames: { ...typography.subtitle, color: colors.textPrimary, flex: 1, minWidth: 0 },
    grid: { gap: spacing.sm },
    gridRow: { flexDirection: 'row', gap: spacing.sm },
    tile: {
      flex: 1,
      minWidth: 0,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.sm,
      gap: spacing.xs,
    },
    tileHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
    tileCategoryGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1, minWidth: 0 },
    tileCategoryText: { ...typography.micro, color: colors.textMuted, flexShrink: 1 },
    tiePill: {
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.compare.tieAccent,
      flexShrink: 0,
    },
    tiePillText: { ...typography.micro, color: colors.textInverse },
    tileBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
    tileSprite: { width: TILE_SPRITE_SIZE, height: TILE_SPRITE_SIZE },
    tileValue: { ...typography.badge, color: colors.compare.winnerAccent },
    tileValueTie: { color: colors.compare.tieAccent },
    tileWinnerNames: { ...typography.caption, color: colors.textPrimary },
  });
