import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for unified NewsCard layouts across list and Home sheet
// Español: Constantes nombradas de geometría para diseños unificados de NewsCard en lista y hoja de Inicio
const THUMBNAIL_CONTAINER_WIDTH = 60;
const THUMBNAIL_CONTAINER_HEIGHT = 40;
const THUMBNAIL_IMAGE_SIZE = 30;
const THUMBNAIL_IMAGE_OPACITY = 0.5;
const SHEET_DIVIDER_HEIGHT = 1;
const TOPIC_DOT_SIZE = 6;

// English: Builds reactive styles for NewsCard using active theme colors and shadows
// Español: Construye estilos reactivos para NewsCard usando colores y sombras activos del tema
export const createNewsCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    baseContainer: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.base,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    cardContainer: {
      marginBottom: spacing.base,
      ...shadows.md,
    },
    sheetContainer: {
      marginBottom: spacing.sm,
      borderBottomWidth: SHEET_DIVIDER_HEIGHT,
      borderBottomColor: colors.border,
    },
    textColumn: { flex: 1, minWidth: 0, paddingRight: spacing.md },
    headline: { ...typography.bodyBold, color: colors.textPrimary, marginBottom: spacing.xs },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    topicBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
      flexShrink: 0,
    },
    topicDot: { width: TOPIC_DOT_SIZE, height: TOPIC_DOT_SIZE, borderRadius: TOPIC_DOT_SIZE / 2 },
    topicText: { ...typography.micro, color: colors.textSecondary },
    dateText: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
    thumbnailFrame: {
      width: THUMBNAIL_CONTAINER_WIDTH,
      height: THUMBNAIL_CONTAINER_HEIGHT,
      backgroundColor: colors.spriteBackdrop,
      borderRadius: radii.sm,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    thumbnail: {
      width: THUMBNAIL_IMAGE_SIZE,
      height: THUMBNAIL_IMAGE_SIZE,
      opacity: THUMBNAIL_IMAGE_OPACITY,
    },
  });
