import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Fixed deterministic row geometry powering O(1) FlatList getItemLayout at 60fps
// Español: Geometría fija determinista de fila que habilita getItemLayout O(1) en FlatList a 60fps
const ITEM_ROW_HEIGHT = 82;
const ITEM_ROW_MARGIN_BOTTOM = spacing.sm;
const ROW_BORDER_WIDTH = 1;
const SPRITE_BOX_SIZE = 46;
const SPRITE_IMAGE_SIZE = 36;

// English: Exact vertical stride (row height + bottom margin) exported for FlatList getItemLayout
// Español: Paso vertical exacto (altura de fila + margen inferior) exportado para getItemLayout de FlatList
export const ITEM_ROW_STRIDE = ITEM_ROW_HEIGHT + ITEM_ROW_MARGIN_BOTTOM;

// English: Builds reactive flat styles for ItemCatalogRow with subtle spriteBackdrop for dark mode
// Español: Construye estilos planos reactivos para ItemCatalogRow con halo spriteBackdrop en modo oscuro
export const createItemCatalogRowStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    row: {
      height: ITEM_ROW_HEIGHT,
      marginBottom: ITEM_ROW_MARGIN_BOTTOM,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: ROW_BORDER_WIDTH,
      borderColor: colors.border,
    },
    leftGroup: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    spriteBox: {
      width: SPRITE_BOX_SIZE,
      height: SPRITE_BOX_SIZE,
      borderRadius: radii.md,
      backgroundColor: colors.spriteBackdrop,
      borderWidth: ROW_BORDER_WIDTH,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    spriteImage: { width: SPRITE_IMAGE_SIZE, height: SPRITE_IMAGE_SIZE },
    infoColumn: { flex: 1, minWidth: 0, gap: spacing.xs },
    name: { ...typography.bodyBold, color: colors.textPrimary },
    categoryPill: {
      alignSelf: 'flex-start',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
    },
    categoryPillText: { ...typography.micro, color: colors.textInverse },
    rightColumn: { alignItems: 'flex-end', justifyContent: 'center', gap: spacing.xs, flexShrink: 0 },
    kindTag: {
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.sm,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: ROW_BORDER_WIDTH,
    },
    kindTagText: { ...typography.micro },
    priceText: { ...typography.caption, color: colors.textPrimary },
    notForSaleText: { ...typography.micro, color: colors.textSubtle },
  });
