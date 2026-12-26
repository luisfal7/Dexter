import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Deterministic vertical card geometry shared with HomeFavoritesCarousel O(1) getItemLayout
// Español: Geometría determinista de tarjeta vertical compartida con getItemLayout O(1) del carrusel
export const HOME_FAVORITE_CARD_WIDTH = 132;
export const HOME_FAVORITE_CARD_HEIGHT = 174;
export const HOME_FAVORITE_CARD_GAP = 10;
export const HOME_FAVORITE_CARD_STRIDE = HOME_FAVORITE_CARD_WIDTH + HOME_FAVORITE_CARD_GAP;

// English: Internal card spacing, top indicator row, and official artwork dimensions
// Español: Espaciado interno de tarjeta, fila superior de indicador y dimensiones del artwork oficial
const CARD_INNER_PADDING = 10;
const TOP_ROW_HEIGHT = 22;
const HEART_CIRCLE_SIZE = 22;
const ARTWORK_SIZE = 76;
const FALLBACK_BORDER_WIDTH = 1;

// English: Builds reactive styles separating outer elevation shadow from inner overflow clipping for Android
// Español: Construye estilos reactivos separando la sombra externa del recorte interno para Android Fabric
export const createHomeFavoriteCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    cardShadow: {
      width: HOME_FAVORITE_CARD_WIDTH,
      height: HOME_FAVORITE_CARD_HEIGHT,
      borderRadius: radii.lg,
      ...shadows.md,
    },
    cardClip: {
      flex: 1,
      borderRadius: radii.lg,
      overflow: 'hidden',
      padding: CARD_INNER_PADDING,
      justifyContent: 'space-between',
    },
    fallbackBorder: {
      borderWidth: FALLBACK_BORDER_WIDTH,
      borderColor: colors.border,
    },
    topRow: {
      height: TOP_ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    idText: {
      ...typography.micro,
    },
    heartCircle: {
      width: HEART_CIRCLE_SIZE,
      height: HEART_CIRCLE_SIZE,
      borderRadius: radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    artworkWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    artwork: {
      width: ARTWORK_SIZE,
      height: ARTWORK_SIZE,
    },
    footer: {
      gap: spacing.xs,
    },
    nameText: {
      ...typography.bodyBold,
    },
    badgesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
  });
