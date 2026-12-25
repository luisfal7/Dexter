import { StyleSheet } from 'react-native';
import { metrics, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Builds reactive styles for the grouped FavoritesView screen from the active theme palette
// Español: Construye estilos reactivos para la pantalla agrupada FavoritesView desde la paleta activa
export const createFavoritesViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceSubtle },
    listContent: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xl,
    },
    section: { marginBottom: spacing.lg },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    sectionTitleGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      marginRight: spacing.sm,
    },
    sectionBadge: { marginRight: spacing.sm },
    sectionTitle: { ...typography.sectionTitle, color: colors.textPrimary },
    sectionCount: { ...typography.caption, color: colors.textMuted },
    cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  });
