import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for comfortable rating pills and exact 0..31 steppers on 360dp screens
// Español: Constantes nombradas de geometría para píldoras de calificación y stepper exacto 0..31 en 360dp
const CARD_BORDER_WIDTH = 1;
const RATING_CHIP_MIN_HEIGHT = 34;
const STEPPER_BUTTON_SIZE = 34;
const EXACT_INPUT_WIDTH = 56;

// English: Builds reactive styles for JudgeStatInputRow using active theme colors
// Español: Construye estilos reactivos para JudgeStatInputRow usando colores activos del tema
export const createJudgeStatInputRowStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.sm,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    titleGroup: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs, flex: 1, minWidth: 0 },
    statName: { ...typography.bodyBold, color: colors.textPrimary },
    statusPill: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs, borderRadius: radii.pill },
    statusPillText: { ...typography.micro, color: colors.textInverse },
    exactToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xxs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      flexShrink: 0,
    },
    exactToggleActive: { backgroundColor: colors.categories.statsJudge, borderColor: colors.categories.statsJudge },
    exactToggleText: { ...typography.micro, color: colors.textMuted },
    exactToggleTextActive: { color: colors.textInverse },
    ratingsContent: { gap: spacing.xs, alignItems: 'center' },
    ratingChip: {
      minHeight: RATING_CHIP_MIN_HEIGHT,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    ratingLabel: { ...typography.caption, color: colors.textPrimary },
    ratingLabelActive: { ...typography.badge, color: colors.textInverse },
    ratingRange: { ...typography.micro, color: colors.textMuted },
    ratingRangeActive: { color: colors.textInverse },
    stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    stepperControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    stepButton: {
      width: STEPPER_BUTTON_SIZE,
      height: STEPPER_BUTTON_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    exactInput: {
      ...typography.cardTitle,
      color: colors.textPrimary,
      width: EXACT_INPUT_WIDTH,
      height: STEPPER_BUTTON_SIZE,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      textAlign: 'center',
      paddingVertical: spacing.none,
    },
    exactBoundsText: { ...typography.caption, color: colors.textMuted },
  });
