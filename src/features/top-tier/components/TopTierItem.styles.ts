import { StyleSheet } from 'react-native';
import {
  colors,
  metrics,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';

// English: Deterministic row geometry shared with TopTierItem and O(1) FlatList getItemLayout
// Español: Geometría determinista de fila compartida con TopTierItem y getItemLayout O(1) de FlatList
export const TOP_TIER_ITEM_HEIGHT = 84;
export const TOP_TIER_ITEM_MARGIN_BOTTOM = spacing.sm;
export const TOP_TIER_ROW_STRIDE =
  TOP_TIER_ITEM_HEIGHT + TOP_TIER_ITEM_MARGIN_BOTTOM;

// English: Internal column and artwork dimensions for TopTierItem rows
// Español: Dimensiones internas de columna e ilustración para filas de TopTierItem
const RANK_COLUMN_WIDTH = 44;
const ARTWORK_SIZE = 60;

// English: Extracted styles for TopTierItem using shared design tokens
// Español: Estilos extraídos para TopTierItem usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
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
  rankContainer: {
    width: RANK_COLUMN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    ...typography.cardTitle,
    color: colors.textMuted,
  },
  artwork: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    marginBottom: spacing.xxs,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsLabel: {
    ...typography.body,
    color: colors.textMuted,
    marginRight: spacing.xs,
  },
  statsValue: {
    ...typography.cardTitle,
    color: colors.primary,
  },
  typesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.xs,
  },
  typeBadge: {
    marginLeft: spacing.xs,
  },
});
