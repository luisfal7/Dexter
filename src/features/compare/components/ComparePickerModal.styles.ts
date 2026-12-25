import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for the Android-safe Pokémon picker modal
// Español: Constantes nombradas de geometría para el modal selector de Pokémon seguro en Android
const MODAL_MAX_WIDTH = 380;
const CLOSE_BUTTON_SIZE = 34;
const ROW_SPRITE_SIZE = 40;
const CARD_BORDER_WIDTH = 1;
const DISABLED_ROW_OPACITY = 0.58;

// English: Builds reactive styles for ComparePickerModal using active theme colors and shadows
// Español: Construye estilos reactivos para ComparePickerModal usando colores y sombras activos
export const createComparePickerModalStyles = (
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
    headerTextGroup: { flex: 1, minWidth: 0 },
    title: { ...typography.sectionTitle, color: colors.textPrimary },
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
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginHorizontal: spacing.lg,
      marginTop: spacing.md,
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    searchInput: { ...typography.body, color: colors.textPrimary, flex: 1, paddingVertical: spacing.none },
    duplicateBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      marginHorizontal: spacing.lg,
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.md,
      backgroundColor: colors.primarySoft,
    },
    duplicateBannerText: { ...typography.caption, color: colors.danger, flex: 1 },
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
    rowDisabled: { opacity: DISABLED_ROW_OPACITY },
    rowLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minWidth: 0 },
    rowSprite: {
      width: ROW_SPRITE_SIZE,
      height: ROW_SPRITE_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.spriteBackdrop,
      flexShrink: 0,
    },
    rowTextGroup: { flex: 1, minWidth: 0 },
    rowId: { ...typography.micro, color: colors.textSubtle },
    rowName: { ...typography.bodyBold, color: colors.textPrimary },
    addedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xxs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
    },
    addedBadgeText: { ...typography.micro, color: colors.textMuted },
    retryButton: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
      borderRadius: radii.pill,
      backgroundColor: colors.categories.compare,
    },
    retryButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });
