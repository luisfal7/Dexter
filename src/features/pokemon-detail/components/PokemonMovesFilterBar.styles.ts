import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Named border width constant for flat move filter chips
// Español: Constante nombrada de ancho de borde para los chips planos de filtro de movimientos
const CHIP_BORDER_WIDTH = 1;

// English: Extracted styles for the private PokemonMovesFilterBar using wrapping rows without horizontal ScrollView
// Español: Estilos extraídos para el componente privado PokemonMovesFilterBar con filas envolventes sin ScrollView horizontal
export const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CHIP_BORDER_WIDTH,
    borderColor: colors.border,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipTextActive: {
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
