import { StyleSheet } from 'react-native';
import { metrics, radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Border width constant for the discrete partial-catalog notice banner
// Español: Constante de grosor de borde para el aviso discreto de catálogo parcial
const BANNER_BORDER_WIDTH = 1;

// English: Builds reactive styles for TopTierView using active theme colors
// Español: Construye estilos reactivos para TopTierView usando colores activos del tema
export const createTopTierViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceAlt },
    controls: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingVertical: spacing.md,
    },
    infoText: { ...typography.bodyBold, color: colors.textMuted, flex: 1, marginRight: spacing.sm },
    partialBanner: {
      marginHorizontal: metrics.screenHorizontalPadding,
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: BANNER_BORDER_WIDTH,
      borderColor: colors.border,
    },
    partialBannerText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
    listContent: { paddingBottom: spacing.xl },
    retryButton: {
      backgroundColor: colors.accentPurple,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: radii.pill,
    },
    retryLabel: { ...typography.bodyBold, color: colors.textInverse },
  });
