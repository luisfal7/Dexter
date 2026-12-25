import { StyleSheet } from 'react-native';
import { metrics, radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named border width and count pill width constants for horizontal topic filter chips
// Español: Constantes nombradas de borde y ancho mínimo para los chips horizontales de filtro de temas
const CHIP_BORDER_WIDTH = 1;
const COUNT_MIN_WIDTH = 20;

// English: Builds reactive styles for the private NewsTopicFilterBar using active theme tokens
// Español: Construye estilos reactivos para el componente privado NewsTopicFilterBar con tokens activos
export const createNewsTopicFilterBarStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: { flexGrow: 0, flexShrink: 0 },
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
    chipLabel: { ...typography.caption, color: colors.textPrimary },
    chipLabelActive: { ...typography.badge, color: colors.textInverse },
    countPill: {
      minWidth: COUNT_MIN_WIDTH,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countPillActive: { backgroundColor: colors.overlayLight },
    countText: { ...typography.micro, color: colors.textMuted },
    countTextActive: { color: colors.textInverse },
  });
