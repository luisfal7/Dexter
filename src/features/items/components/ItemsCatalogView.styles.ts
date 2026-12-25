import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named layout constants for the Items & Berries catalog screen
// Español: Constantes nombradas de diseño para la pantalla del catálogo de Objetos y Bayas
const SEARCH_INPUT_HEIGHT = 44;
const INPUT_BORDER_WIDTH = 1;
const PARTIAL_BANNER_BORDER_WIDTH = 1;

// English: Builds reactive styles for ItemsCatalogView using active theme colors
// Español: Construye estilos reactivos para ItemsCatalogView usando colores activos del tema
export const createItemsCatalogViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceAlt },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      height: SEARCH_INPUT_HEIGHT,
      marginHorizontal: spacing.base,
      marginTop: spacing.xs,
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radii.pill,
      backgroundColor: colors.surface,
      borderWidth: INPUT_BORDER_WIDTH,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      ...typography.body,
      color: colors.textPrimary,
      paddingVertical: spacing.none,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.base,
      marginBottom: spacing.sm,
    },
    resultsCount: { ...typography.caption, color: colors.textMuted },
    partialBanner: {
      marginHorizontal: spacing.base,
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      borderWidth: PARTIAL_BANNER_BORDER_WIDTH,
      borderColor: colors.categories.items,
    },
    partialBannerText: { ...typography.caption, color: colors.textSecondary },
    listContent: { paddingHorizontal: spacing.base, paddingBottom: spacing.xxl },
    actionButton: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
      borderRadius: radii.pill,
      backgroundColor: colors.categories.items,
    },
    actionButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });
