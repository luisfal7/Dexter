import { StyleSheet } from 'react-native';
import {
  colors,
  metrics,
  radii,
  spacing,
  typography,
} from '@/shared/theme';

// English: Extracted styles for TopTierView using shared design tokens
// Español: Estilos extraídos para TopTierView usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingVertical: spacing.md,
  },
  infoText: {
    ...typography.bodyBold,
    color: colors.textMuted,
    flex: 1,
    marginRight: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  loadMoreButton: {
    alignSelf: 'center',
    backgroundColor: colors.accentPurple,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    marginTop: spacing.md,
  },
  loadMoreLabel: {
    ...typography.bodyBold,
    color: colors.textInverse,
  },
});
