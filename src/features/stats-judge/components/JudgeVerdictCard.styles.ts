import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named border width constant for the real-time Stats Judge verdict card
// Español: Constante nombrada de ancho de borde para la tarjeta de veredicto en tiempo real
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for JudgeVerdictCard using active theme colors
// Español: Construye estilos reactivos para JudgeVerdictCard usando colores activos del tema
export const createJudgeVerdictCardStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.statsJudge.verdictSurface,
      borderRadius: radii.xl,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.categories.statsJudge,
      padding: spacing.md,
      gap: spacing.sm,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    tierGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 1 },
    tierTitle: { ...typography.cardTitle, color: colors.textPrimary, flexShrink: 1 },
    totalsGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 0 },
    totalPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    totalText: { ...typography.micro, color: colors.textPrimary },
    percentPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.categories.statsJudge,
    },
    percentText: { ...typography.micro, color: colors.textInverse },
    ambiguousNote: { ...typography.caption, color: colors.textMuted },
    badgesRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
    profileBadge: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radii.pill },
    profileBadgeText: { ...typography.micro, color: colors.textInverse },
    zeroBadge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.statsJudge.strategicZero,
    },
    zeroBadgeText: { ...typography.micro, color: colors.textInverse },
    countsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    countChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    countChipText: { ...typography.caption, color: colors.textSecondary },
    hyperNoteBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.xs,
      padding: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.statsJudge.hyperTrained,
    },
    hyperNoteText: { ...typography.caption, color: colors.textSecondary, flex: 1 },
    capsBox: {
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.sm,
      gap: spacing.xs,
    },
    capsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    capsText: { ...typography.caption, color: colors.textPrimary, flex: 1 },
    priorityText: { ...typography.micro, color: colors.textMuted },
  });
