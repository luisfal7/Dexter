import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Named geometry constants distinguishing method pills from category toggle controls
// Español: Constantes nombradas de geometría que distinguen píldoras de método de interruptores de categoría
const CHIP_BORDER_WIDTH = 1;
const CATEGORY_TOGGLE_MIN_WIDTH = 84;

// English: Extracted styles for PokemonMovesFilterBar with distinct visual hierarchy and zero horizontal scroll
// Español: Estilos extraídos para PokemonMovesFilterBar con jerarquía visual clara y sin scroll horizontal
export const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  methodGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  methodChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CHIP_BORDER_WIDTH,
    borderColor: colors.border,
  },
  methodChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  categoryTray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CHIP_BORDER_WIDTH,
    borderColor: colors.border,
  },
  categoryToggle: {
    flexGrow: 1,
    minWidth: CATEGORY_TOGGLE_MIN_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    borderWidth: CHIP_BORDER_WIDTH,
    borderColor: colors.border,
  },
  categoryToggleText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  activeLabelText: {
    color: colors.textInverse,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.xxs,
  },
  countGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  countText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  resetButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  resetButtonText: {
    ...typography.micro,
    color: colors.textPrimary,
  },
});
