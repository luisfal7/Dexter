import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named layout constants for the theme selector modal card and radio option rows
// Español: Constantes nombradas de diseño para la tarjeta modal del selector de tema y filas de opción
const MODAL_MAX_WIDTH = 360;
const OPTION_BORDER_WIDTH = 1.5;
const OPTION_ICON_BOX_SIZE = 36;
const RADIO_INDICATOR_SIZE = 22;
const RADIO_BORDER_WIDTH = 1.5;

// English: Builds reactive styles for the private ThemeSelectorModal using theme colors and shadows
// Español: Construye estilos reactivos para el modal privado ThemeSelectorModal con colores y sombras del tema
export const createThemeSelectorModalStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    modalRoot: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.overlay,
    },
    card: {
      width: '100%',
      maxWidth: MODAL_MAX_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: radii.xxl,
      padding: spacing.lg,
      ...shadows.xl,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: spacing.base,
    },
    headerTextGroup: { flex: 1, paddingRight: spacing.sm },
    title: { ...typography.sectionTitle, color: colors.textPrimary, marginBottom: spacing.xxs },
    subtitle: { ...typography.caption, color: colors.textMuted },
    closeButton: {
      padding: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
    },
    optionsList: { gap: spacing.sm },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      borderRadius: radii.md,
      borderWidth: OPTION_BORDER_WIDTH,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    optionRowSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    optionIconBox: {
      width: OPTION_ICON_BOX_SIZE,
      height: OPTION_ICON_BOX_SIZE,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    optionIconBoxSelected: { backgroundColor: colors.primarySoft },
    optionTextGroup: { flex: 1, minWidth: 0 },
    optionLabel: { ...typography.cardTitle, color: colors.textPrimary },
    optionLabelSelected: { color: colors.primary },
    optionSubtitle: { ...typography.caption, color: colors.textMuted, marginTop: spacing.xxs },
    radioPlaceholder: {
      width: RADIO_INDICATOR_SIZE,
      height: RADIO_INDICATOR_SIZE,
      borderRadius: radii.pill,
      borderWidth: RADIO_BORDER_WIDTH,
      borderColor: colors.borderStrong,
      flexShrink: 0,
    },
  });
