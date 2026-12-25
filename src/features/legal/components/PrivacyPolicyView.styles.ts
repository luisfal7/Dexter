import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Divider border width and scroll footer spacer constants
// Español: Constantes de grosor de divisor y espaciador inferior de desplazamiento
const DIVIDER_HEIGHT = 1;
const BOTTOM_SPACER_HEIGHT = 40;

// English: Builds reactive styles for PrivacyPolicyView using active theme colors
// Español: Construye estilos reactivos para PrivacyPolicyView usando colores activos del tema
export const createPrivacyPolicyViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { borderBottomWidth: DIVIDER_HEIGHT, borderBottomColor: colors.border },
    scrollView: { flex: 1 },
    scrollContent: { padding: spacing.lg },
    lastUpdated: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.lg },
    section: { marginBottom: spacing.xl },
    sectionTitle: {
      ...typography.sectionTitle,
      color: colors.textPrimary,
      marginBottom: spacing.sm,
      borderBottomWidth: DIVIDER_HEIGHT,
      borderBottomColor: colors.border,
      paddingBottom: spacing.xs,
    },
    paragraph: {
      ...typography.body,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
      flexShrink: 1,
    },
    bold: { ...typography.bodyBold, color: colors.textPrimary },
    listItem: { flexDirection: 'row', marginBottom: spacing.xs, paddingLeft: spacing.sm },
    bullet: { ...typography.bodyBold, color: colors.textSecondary, marginRight: spacing.xs },
    contactBox: { backgroundColor: colors.surfaceMuted, padding: spacing.base, borderRadius: radii.sm },
    link: {
      ...typography.body,
      color: colors.tertiary,
      textDecorationLine: 'underline',
      marginTop: spacing.xs,
    },
    bottomSpacer: { height: BOTTOM_SPACER_HEIGHT },
  });
