import { StyleSheet } from 'react-native';
import { colors, metrics, spacing, typography } from '@/shared/theme';

// English: Extracted styles for the grouped FavoritesView screen using shared design tokens
// Español: Estilos extraídos para la pantalla agrupada FavoritesView usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceSubtle,
  },
  listContent: {
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.lg,
  },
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
  sectionBadge: {
    marginRight: spacing.sm,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
  },
  sectionCount: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
