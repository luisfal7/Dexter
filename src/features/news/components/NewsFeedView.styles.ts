import { StyleSheet } from 'react-native';
import { colors, metrics, radii, spacing, typography } from '@/shared/theme';

// English: Extracted styles for the private NewsFeedView full-screen news feed
// Español: Estilos extraídos para la vista privada de noticias a pantalla completa NewsFeedView
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
  },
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
  actionButtonText: {
    ...typography.bodyBold,
    color: colors.textInverse,
  },
});
