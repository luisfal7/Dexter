import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Named border and divider geometry constants for the Pokémon training profile card
// Español: Constantes nombradas de borde y divisor para la tarjeta de entrenamiento Pokémon
const CARD_BORDER_WIDTH = 1;
const DIVIDER_HEIGHT = 1;

// English: Extracted flat styles for the private PokemonTraining card using shared theme tokens
// Español: Estilos planos extraídos para la tarjeta privada PokemonTraining usando tokens compartidos del tema
export const styles = StyleSheet.create({
  section: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  rowDivider: {
    borderBottomWidth: DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 0,
  },
  rowValue: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    flexShrink: 1,
    textAlign: 'right',
  },
  rowValueMuted: {
    color: colors.textSubtle,
  },
  evPillGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    flex: 1,
  },
  evPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CARD_BORDER_WIDTH,
  },
  evPillText: {
    ...typography.caption,
  },
});
