import { StyleSheet } from 'react-native';
import {
  metrics,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Sheet corner radius constant matching Home hero visual curves
// Español: Constante de radio de esquina de la hoja alineada con las curvas del hero en Home
const SHEET_BORDER_RADIUS = 30;

// English: Builds reactive styles for PokemonNewsSheet adapting surface and elevation borders to dark mode
// Español: Construye estilos reactivos para PokemonNewsSheet adaptando superficie y bordes al modo oscuro
export const createNewsSheetStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    sheetBackground: {
      backgroundColor: colors.surface,
      borderRadius: SHEET_BORDER_RADIUS,
      ...shadows.xl,
    },
    handleIndicator: { backgroundColor: colors.textSubtle },
    container: { flex: 1, paddingHorizontal: metrics.screenHorizontalPadding },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.base,
    },
    title: { ...typography.sectionTitle, color: colors.textPrimary },
    viewAll: { ...typography.bodyBold, color: colors.tertiary },
    listContent: { paddingBottom: spacing.lg },
  });
