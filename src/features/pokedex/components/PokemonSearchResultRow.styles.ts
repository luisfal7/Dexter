import { StyleSheet, type Insets } from 'react-native';
import { colors, radii, spacing, typography } from '@/shared/theme';

// English: Fixed deterministic row height enabling O(1) FlatList getItemLayout at 60fps
// Español: Altura fija determinista de fila que habilita getItemLayout O(1) en FlatList a 60fps
export const SEARCH_RESULT_ROW_HEIGHT = 60;

// English: Symmetric 4dp hitSlop expanding vertical touch targets to 44dp with zero overlap across 8dp gap
// Español: HitSlop simétrico de 4dp que amplía el objetivo vertical a 44dp sin solapamiento sobre el espacio de 8dp
export const QUICK_ACTION_HIT_SLOP: Insets = {
  top: spacing.xs,
  bottom: spacing.xs,
  left: spacing.xs,
  right: spacing.xs,
};

// English: Named geometry constants keeping row layout stable across state changes on 360dp screens
// Español: Constantes nombradas de geometría que mantienen estable la fila al cambiar de estado en 360dp
const SPRITE_SIZE = 34;
const FAVORITE_BUTTON_SIZE = 36;
const COMPARE_BUTTON_WIDTH = 46;
const COMPARE_BUTTON_HEIGHT = 36;
const BUTTON_BORDER_WIDTH = 1;
const DIVIDER_HEIGHT = 1;
const COMPARE_FULL_OPACITY = 0.55;

// English: Extracted styles for the private PokemonSearchResultRow component using shared theme tokens
// Español: Estilos extraídos para el componente privado PokemonSearchResultRow usando tokens compartidos del tema
export const styles = StyleSheet.create({
  row: {
    height: SEARCH_RESULT_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderBottomWidth: DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  mainTouchable: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sprite: {
    width: SPRITE_SIZE,
    height: SPRITE_SIZE,
    flexShrink: 0,
  },
  label: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    minWidth: 0,
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginLeft: spacing.sm,
    flexShrink: 0,
  },
  favoriteButton: {
    width: FAVORITE_BUTTON_SIZE,
    height: FAVORITE_BUTTON_SIZE,
    borderRadius: radii.pill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: BUTTON_BORDER_WIDTH,
    borderColor: colors.border,
  },
  favoriteButtonActive: {
    backgroundColor: colors.searchActions.favoriteActiveBg,
    borderColor: colors.categories.favorites,
  },
  compareButton: {
    width: COMPARE_BUTTON_WIDTH,
    height: COMPARE_BUTTON_HEIGHT,
    borderRadius: radii.pill,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: colors.surfaceMuted,
    borderWidth: BUTTON_BORDER_WIDTH,
    borderColor: colors.border,
  },
  compareButtonActive: {
    backgroundColor: colors.searchActions.compareActiveBg,
    borderColor: colors.searchActions.compareActiveBg,
  },
  compareButtonFull: {
    opacity: COMPARE_FULL_OPACITY,
  },
  comparePositionText: {
    ...typography.badge,
    color: colors.searchActions.compareActiveText,
  },
});
