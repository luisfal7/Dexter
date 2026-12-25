import { StyleSheet } from 'react-native';
import { metrics, radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named border width constant for one-tap preset chips
// Español: Constante nombrada de ancho de borde para los chips de presets en 1 toque
const CHIP_BORDER_WIDTH = 1;

// English: Builds reactive styles for JudgePresetsBar using active theme colors
// Español: Construye estilos reactivos para JudgePresetsBar usando colores activos del tema
export const createJudgePresetsBarStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: { flexGrow: 0, flexShrink: 0 },
    content: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingVertical: spacing.xs,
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
    chipActive: { backgroundColor: colors.categories.statsJudge, borderColor: colors.categories.statsJudge },
    chipText: { ...typography.caption, color: colors.textPrimary },
    chipTextActive: { ...typography.badge, color: colors.textInverse },
    resetChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CHIP_BORDER_WIDTH,
      borderColor: colors.border,
    },
    resetText: { ...typography.caption, color: colors.textMuted },
  });
