import { StyleSheet } from 'react-native';
import { colors, metrics, radii, spacing, typography } from '@/shared/theme';

// English: Named border width and height constants for horizontal topic filter chips
// Español: Constantes nombradas de borde y altura para los chips horizontales de filtro de temas
const CHIP_BORDER_WIDTH = 1;
const COUNT_MIN_WIDTH = 20;

// English: Extracted styles for the private NewsTopicFilterBar component using shared theme tokens
// Español: Estilos extraídos para el componente privado NewsTopicFilterBar usando tokens compartidos del tema
export const styles = StyleSheet.create({
  wrapper: {
    flexGrow: 0,
    flexShrink: 0,
  },
  content: {
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: CHIP_BORDER_WIDTH,
    borderColor: colors.border,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  chipLabelActive: {
    ...typography.badge,
    color: colors.textInverse,
  },
  countPill: {
    minWidth: COUNT_MIN_WIDTH,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPillActive: {
    backgroundColor: colors.overlayLight,
  },
  countText: {
    ...typography.micro,
    color: colors.textMuted,
  },
  countTextActive: {
    color: colors.textInverse,
  },
});
