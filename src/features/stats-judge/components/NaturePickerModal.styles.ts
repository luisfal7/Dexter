import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for the Android-safe 25-Nature filterable picker modal
// Español: Constantes nombradas de geometría para el modal selector filtrable de 25 Naturalezas
const MODAL_MAX_WIDTH = 380;
const CLOSE_BUTTON_SIZE = 34;
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for NaturePickerModal using active theme colors and shadows
// Español: Construye estilos reactivos para NaturePickerModal usando colores y sombras activos
export const createNaturePickerModalStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    modalRoot: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.lg },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.overlay },
    card: {
      width: '100%',
      maxWidth: MODAL_MAX_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: radii.xxl,
      overflow: 'hidden',
      ...shadows.xl,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: CARD_BORDER_WIDTH,
      borderBottomColor: colors.border,
    },
    title: { ...typography.sectionTitle, color: colors.textPrimary, flex: 1 },
    closeButton: {
      width: CLOSE_BUTTON_SIZE,
      height: CLOSE_BUTTON_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginHorizontal: spacing.lg,
      marginVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    searchInput: { ...typography.body, color: colors.textPrimary, flex: 1, paddingVertical: spacing.none },
    list: { flexGrow: 0 },
    listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    rowSelected: { borderColor: colors.categories.statsJudge, backgroundColor: colors.statsJudge.verdictSurface },
    rowTextGroup: { flex: 1, minWidth: 0, gap: spacing.xxs },
    natureName: { ...typography.bodyBold, color: colors.textPrimary },
    effectRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs },
    boostedText: { ...typography.micro, color: colors.statsJudge.best },
    hinderedText: { ...typography.micro, color: colors.statsJudge.decent },
    neutralText: { ...typography.micro, color: colors.textMuted },
  });
