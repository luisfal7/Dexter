import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Named layout constants for flat high-density Pokémon move rows
// Español: Constantes nombradas de diseño para filas planas de alta densidad de movimientos Pokémon
const ROW_BORDER_WIDTH = 1;
const TYPE_FALLBACK_SIZE = 30;
const METRIC_COLUMN_MIN_WIDTH = 36;
const BADGE_BORDER_WIDTH = 1;

// English: Extracted flat shadow-free styles for PokemonMoveRow ensuring 60fps scrolling on long move lists
// Español: Estilos planos sin sombras extraídos para PokemonMoveRow garantizando scroll fluido a 60fps en listas largas
export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: ROW_BORDER_WIDTH,
    borderBottomColor: colors.border,
  },
  leftContent: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  unknownTypeBadge: {
    width: TYPE_FALLBACK_SIZE,
    height: TYPE_FALLBACK_SIZE,
    borderRadius: TYPE_FALLBACK_SIZE / 2,
    backgroundColor: colors.surfaceMuted,
    borderWidth: BADGE_BORDER_WIDTH,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  moveName: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  learnBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: BADGE_BORDER_WIDTH,
    borderColor: colors.border,
  },
  learnBadgeText: {
    ...typography.micro,
    color: colors.textSecondary,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
  },
  categoryFallbackBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  categoryText: { ...typography.micro, color: colors.textInverse },
  categoryFallbackText: { ...typography.micro, color: colors.textMuted },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: spacing.xs,
  },
  metricColumn: {
    minWidth: METRIC_COLUMN_MIN_WIDTH,
    alignItems: 'center',
    gap: spacing.xxs,
  },
  metricLabel: { ...typography.micro, color: colors.textSubtle },
  metricValue: { ...typography.caption, color: colors.textPrimary },
  metricValueEmpty: { color: colors.textSubtle },
});
