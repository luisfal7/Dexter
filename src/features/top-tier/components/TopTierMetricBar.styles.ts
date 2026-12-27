import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
} from '@/shared/theme';

// English: Named geometry constants for the single-row scrollable Top Tier stat metric chip bar
// Español: Constantes nombradas de geometría para la fila horizontal desplazable de chips de métricas
const CHIP_HEIGHT = 36;
const CHIP_BORDER_WIDTH = 1;
const BAR_HORIZONTAL_PADDING = spacing.base;
const CHIP_HORIZONTAL_PADDING = spacing.md;

// English: Builds reactive styles for TopTierMetricBar using active theme tokens
// Español: Construye estilos reactivos para TopTierMetricBar usando tokens activos del tema
export const createTopTierMetricBarStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: {
      marginBottom: spacing.sm,
    },
    scrollContent: {
      paddingHorizontal: BAR_HORIZONTAL_PADDING,
      gap: spacing.sm,
      alignItems: 'center',
    },
    chip: {
      height: CHIP_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingHorizontal: CHIP_HORIZONTAL_PADDING,
      borderRadius: radii.pill,
      backgroundColor: colors.surface,
      borderWidth: CHIP_BORDER_WIDTH,
      borderColor: colors.border,
    },
    chipActive: {
      backgroundColor: colors.accentPurple,
      borderColor: colors.accentPurple,
    },
    chipLabel: {
      ...typography.badge,
      color: colors.textSecondary,
    },
    chipLabelActive: {
      color: colors.textInverse,
    },
  });
