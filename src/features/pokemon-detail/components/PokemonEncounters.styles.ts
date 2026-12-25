import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named border width constant for outline show-more controls in the Encounters tab
// Español: Constante nombrada de ancho de borde para controles de ver más en la pestaña Captura
const BUTTON_BORDER_WIDTH = 1;

// English: Builds reactive styles for PokemonEncounters using active theme colors
// Español: Construye estilos reactivos para PokemonEncounters usando colores activos
export const createPokemonEncountersStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { gap: spacing.md },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    title: { ...typography.cardTitle, color: colors.textPrimary },
    summaryText: { ...typography.caption, color: colors.textMuted },
    groupsList: { gap: spacing.sm },
    showMoreEditionsButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.base,
      borderRadius: radii.lg,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: BUTTON_BORDER_WIDTH,
      borderColor: colors.border,
    },
    showMoreEditionsText: { ...typography.bodyBold, color: colors.textPrimary },
    retryButton: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radii.pill },
    retryButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });
