import { StyleSheet } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Named border width constant for horizontal item category filter pills
// Español: Constante nombrada de ancho de borde para las píldoras horizontales de categoría de objetos
const CHIP_BORDER_WIDTH = 1;

// English: Extracted styles for the private ItemsCategoryBar component using shared theme tokens
// Español: Estilos extraídos para el componente privado ItemsCategoryBar usando tokens compartidos del tema
export const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.base,
    gap: spacing.xs,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: CHIP_BORDER_WIDTH,
    borderColor: colors.border,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  chipLabelActive: {
    color: colors.textInverse,
  },
  countBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  countBadgeActive: {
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
