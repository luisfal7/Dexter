import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named border width constant for collapsible game-edition accordion cards
// Español: Constante nombrada de ancho de borde para tarjetas acordeón de edición de juego
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for PokemonEncounterVersionGroup using active theme colors
// Español: Construye estilos reactivos para PokemonEncounterVersionGroup usando colores activos
export const createPokemonEncounterVersionGroupStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    headerTextGroup: { flex: 1, minWidth: 0, gap: spacing.xs },
    versionName: { ...typography.bodyBold, color: colors.textPrimary },
    metaBadges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
    generationPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    generationText: { ...typography.micro, color: colors.textSecondary },
    countText: { ...typography.caption, color: colors.textMuted },
    body: { paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.sm },
    showMoreButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    showMoreText: { ...typography.caption, color: colors.textPrimary },
  });
