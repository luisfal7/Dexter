import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for the 6 stat stepper rows, range hints, and optional EV inputs
// Español: Constantes nombradas de geometría para las 6 filas de steppers, rangos y EVs opcionales
const CARD_BORDER_WIDTH = 1;
const STEP_BUTTON_SIZE = 34;
const STAT_INPUT_WIDTH = 64;
const EV_INPUT_WIDTH = 52;
const INPUT_HEIGHT = 34;
const BADGE_MIN_WIDTH = 66;
const DISABLED_OPACITY = 0.42;

// English: Builds reactive styles for IvReverseStatInputsCard using active theme colors
// Español: Construye estilos reactivos para IvReverseStatInputsCard usando colores activos del tema
export const createIvReverseStatInputsCardStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    },
    statBlock: { paddingVertical: spacing.sm, gap: spacing.xs },
    statBlockDivider: { borderTopWidth: CARD_BORDER_WIDTH, borderTopColor: colors.border },
    rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
    labelGroup: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    label: { ...typography.caption, color: colors.textPrimary, flexShrink: 1 },
    rangeHint: { ...typography.micro, color: colors.textSubtle, flexShrink: 0 },
    rowControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    stepperGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    stepButton: {
      width: STEP_BUTTON_SIZE, height: STEP_BUTTON_SIZE, borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle, borderWidth: CARD_BORDER_WIDTH, borderColor: colors.border,
      justifyContent: 'center', alignItems: 'center',
    },
    stepButtonDisabled: { opacity: DISABLED_OPACITY },
    statInput: {
      ...typography.bodyBold, color: colors.textPrimary, width: STAT_INPUT_WIDTH, height: INPUT_HEIGHT,
      borderRadius: radii.md, backgroundColor: colors.surfaceSubtle, borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border, textAlign: 'center', paddingVertical: spacing.none,
    },
    statInputDisabled: { opacity: DISABLED_OPACITY },
    statInputError: { borderColor: colors.danger },
    evInput: {
      ...typography.caption, color: colors.textSecondary, width: EV_INPUT_WIDTH, height: INPUT_HEIGHT,
      borderRadius: radii.md, backgroundColor: colors.surfaceSubtle, borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border, textAlign: 'center', paddingVertical: spacing.none,
    },
    deducedBadge: {
      minWidth: BADGE_MIN_WIDTH, paddingHorizontal: spacing.xs, paddingVertical: spacing.xxs,
      borderRadius: radii.pill, backgroundColor: colors.surfaceMuted, alignItems: 'center', flexShrink: 0,
    },
    deducedText: { ...typography.micro, color: colors.textInverse },
    deducedEmpty: { ...typography.micro, color: colors.textSubtle },
    outOfRangeText: { ...typography.micro, color: colors.danger },
  });
