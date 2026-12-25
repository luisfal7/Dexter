import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Named geometry constants for the 6 observed stat and optional EV input rows
// Español: Constantes nombradas de geometría para las 6 filas de estadísticas observadas y EVs opcionales
const CARD_BORDER_WIDTH = 1;
const STAT_INPUT_WIDTH = 58;
const EV_INPUT_WIDTH = 46;
const INPUT_HEIGHT = 36;
const BADGE_MIN_WIDTH = 66;

// English: Extracted styles for the private IvReverseStatInputsCard subcomponent
// Español: Estilos extraídos para el subcomponente privado IvReverseStatInputsCard
export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  labelGroup: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  label: { ...typography.caption, color: colors.textPrimary, flexShrink: 1 },
  statInput: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    width: STAT_INPUT_WIDTH,
    height: INPUT_HEIGHT,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
    textAlign: 'center',
    paddingVertical: spacing.none,
  },
  statInputError: { borderColor: colors.danger },
  evInput: {
    ...typography.caption,
    color: colors.textSecondary,
    width: EV_INPUT_WIDTH,
    height: INPUT_HEIGHT,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
    textAlign: 'center',
    paddingVertical: spacing.none,
  },
  deducedBadge: {
    minWidth: BADGE_MIN_WIDTH,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  deducedText: { ...typography.micro, color: colors.textInverse },
  deducedEmpty: { ...typography.micro, color: colors.textSubtle },
});
