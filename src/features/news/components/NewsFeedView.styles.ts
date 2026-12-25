import { StyleSheet } from 'react-native';
import { metrics, radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Builds reactive styles for the private NewsFeedView full-screen news feed
// Español: Construye estilos reactivos para la vista privada de noticias a pantalla completa NewsFeedView
export const createNewsFeedViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceAlt },
    listContent: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingTop: spacing.xs,
      paddingBottom: spacing.lg,
    },
    actionButton: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radii.pill,
      backgroundColor: colors.primary,
    },
    actionButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });
