import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Named border and badge geometry constants for compact encounter location rows
// Español: Constantes nombradas de borde y geometría de insignias para filas compactas de ubicación
const ROW_BORDER_WIDTH = 1;
const CHANCE_PILL_MIN_WIDTH = 44;

// English: Extracted styles for the private PokemonEncounterRow component using shared theme tokens
// Español: Estilos extraídos para el componente privado PokemonEncounterRow usando tokens compartidos del tema
export const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: ROW_BORDER_WIDTH,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  locationName: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    flex: 1,
    minWidth: 0,
  },
  chancePill: {
    minWidth: CHANCE_PILL_MIN_WIDTH,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chanceText: {
    ...typography.micro,
    color: colors.textInverse,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  methodGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
    minWidth: 0,
  },
  methodLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  levelPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: ROW_BORDER_WIDTH,
    borderColor: colors.border,
    flexShrink: 0,
  },
  levelText: {
    ...typography.micro,
    color: colors.textSecondary,
  },
  conditionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xxs,
  },
  conditionChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: ROW_BORDER_WIDTH,
    borderColor: colors.border,
  },
  conditionText: {
    ...typography.micro,
    color: colors.textMuted,
  },
});
