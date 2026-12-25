import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for the Android-safe Classic Judge reference modal
// Español: Constantes nombradas de geometría para el modal de referencia del Juez Clásico seguro en Android
const MODAL_MAX_WIDTH = 380;
const CLOSE_BUTTON_SIZE = 34;
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for ClassicJudgeGuideModal using active theme colors and shadows
// Español: Construye estilos reactivos para ClassicJudgeGuideModal usando colores y sombras activos
export const createClassicJudgeGuideModalStyles = (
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
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: CARD_BORDER_WIDTH,
      borderBottomColor: colors.border,
    },
    headerTextGroup: { flex: 1, minWidth: 0, gap: spacing.xxs },
    title: { ...typography.cardTitle, color: colors.textPrimary },
    subtitle: { ...typography.caption, color: colors.textMuted },
    closeButton: {
      width: CLOSE_BUTTON_SIZE,
      height: CLOSE_BUTTON_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    bodyScroll: { flexGrow: 0, flexShrink: 1 },
    bodyContent: { padding: spacing.lg, gap: spacing.md },
    table: { borderRadius: radii.lg, borderWidth: CARD_BORDER_WIDTH, borderColor: colors.border, overflow: 'hidden' },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceSubtle,
      borderBottomWidth: CARD_BORDER_WIDTH,
      borderBottomColor: colors.border,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
      gap: spacing.xs,
    },
    colHeader: { ...typography.micro, color: colors.textMuted, flex: 1 },
    tableRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
      gap: spacing.xs,
      borderBottomWidth: CARD_BORDER_WIDTH,
      borderBottomColor: colors.border,
    },
    tableRowLast: { borderBottomWidth: spacing.none },
    cellPrimary: { ...typography.badge, color: colors.textPrimary, flex: 1 },
    cellSecondary: { ...typography.caption, color: colors.textSecondary, flex: 1 },
    highlightsCard: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.xs,
    },
    highlightRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    highlightDot: { width: spacing.sm, height: spacing.sm, borderRadius: radii.pill, flexShrink: 0 },
    highlightText: { ...typography.caption, color: colors.textPrimary, flex: 1 },
  });
