import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Border width and horizontal screen padding constants calibrated for 360dp cards
// Español: Constantes de grosor de borde y margen lateral calibradas para tarjetas en 360dp
const BANNER_BORDER_WIDTH = 1;
const SECTION_HORIZONTAL_PADDING = spacing.base;

// English: Builds reactive styles for TopTierView using active theme colors
// Español: Construye estilos reactivos para TopTierView usando colores activos del tema
export const createTopTierViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceAlt },
    controls: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: SECTION_HORIZONTAL_PADDING,
      paddingTop: spacing.xs,
      paddingBottom: spacing.sm,
    },
    infoText: {
      ...typography.caption,
      color: colors.textMuted,
      flex: 1,
    },
    partialBanner: {
      marginHorizontal: SECTION_HORIZONTAL_PADDING,
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: BANNER_BORDER_WIDTH,
      borderColor: colors.border,
    },
    partialBannerText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
    listContent: { paddingTop: spacing.xs },
    retryButton: {
      backgroundColor: colors.accentPurple,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radii.pill,
    },
    retryLabel: { ...typography.bodyBold, color: colors.textInverse },
  });
