import { StyleSheet } from 'react-native';
import {
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Deterministic row geometry shared with TopTierItem and O(1) FlatList getItemLayout
// Español: Geometría determinista de fila compartida con TopTierItem y getItemLayout O(1) de FlatList
export const TOP_TIER_ITEM_HEIGHT = 84;
export const TOP_TIER_ITEM_MARGIN_BOTTOM = spacing.sm;
export const TOP_TIER_ROW_STRIDE =
  TOP_TIER_ITEM_HEIGHT + TOP_TIER_ITEM_MARGIN_BOTTOM;

// English: Internal column and artwork backdrop dimensions for TopTierItem rows
// Español: Dimensiones internas de columna y halo de ilustración para filas de TopTierItem
const RANK_COLUMN_WIDTH = 44;
const ARTWORK_BACKDROP_SIZE = 62;
const ARTWORK_SIZE = 56;

// English: Builds reactive styles for TopTierItem with spriteBackdrop and dark-mode elevation borders
// Español: Construye estilos reactivos para TopTierItem con spriteBackdrop y bordes en modo oscuro
export const createTopTierItemStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    container: {
      height: TOP_TIER_ITEM_HEIGHT,
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      paddingHorizontal: spacing.md,
      marginBottom: TOP_TIER_ITEM_MARGIN_BOTTOM,
      marginHorizontal: metrics.screenHorizontalPadding,
      alignItems: 'center',
      ...shadows.md,
    },
    rankContainer: { width: RANK_COLUMN_WIDTH, justifyContent: 'center', alignItems: 'center' },
    rankText: { ...typography.cardTitle, color: colors.textMuted },
    artworkBackdrop: {
      width: ARTWORK_BACKDROP_SIZE,
      height: ARTWORK_BACKDROP_SIZE,
      borderRadius: ARTWORK_BACKDROP_SIZE / 2,
      backgroundColor: colors.spriteBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    artwork: { width: ARTWORK_SIZE, height: ARTWORK_SIZE },
    info: { flex: 1, justifyContent: 'center' },
    name: { ...typography.cardTitle, color: colors.textPrimary, marginBottom: spacing.xxs },
    statsRow: { flexDirection: 'row', alignItems: 'center' },
    statsLabel: { ...typography.body, color: colors.textMuted, marginRight: spacing.xs },
    statsValue: { ...typography.cardTitle, color: colors.primary },
    typesContainer: { flexDirection: 'row', alignItems: 'center', marginLeft: spacing.xs },
    typeBadge: { marginLeft: spacing.xs },
  });
