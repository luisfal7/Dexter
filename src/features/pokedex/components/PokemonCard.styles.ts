import { StyleSheet } from 'react-native';
import {
  fontWeights,
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Deterministic 3-layer geometry constants for 3D pop-out Pokédex cards
// Español: Constantes deterministas de geometría de 3 capas para tarjetas 3D sobresalientes
export const POP_OUT_HEADROOM = 24;
export const POKEMON_CARD_BODY_HEIGHT = 152;
export const POKEMON_CARD_TOTAL_HEIGHT = POP_OUT_HEADROOM + POKEMON_CARD_BODY_HEIGHT;

const ARTWORK_SIZE = 122;
const DEPTH_OVAL_WIDTH = 82;
const DEPTH_OVAL_HEIGHT = 16;
const DEPTH_OVAL_BOTTOM = 36;
const NAME_BOTTOM = 12;
const NAME_HORIZONTAL_PADDING = 10;
const ID_TOP_OFFSET = POP_OUT_HEADROOM + 10;
const ID_RIGHT_OFFSET = 12;
const ARTWORK_Z_INDEX = 2;
const ARTWORK_ELEVATION = 4;
const ID_Z_INDEX = 3;
const ID_ELEVATION = 5;
const DARK_BORDER_WIDTH = 1;

// English: Builds Android-Fabric-safe reactive styles separating outer shadow, inner gradient clip, and 3D layers
// Español: Construye estilos reactivos seguros en Android Fabric separando sombra externa, recorte interno y capas 3D
export const createPokemonCardStyles = (
  colors: ColorPalette,
  isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    cell: {
      flex: 1,
      height: POKEMON_CARD_TOTAL_HEIGHT,
      paddingTop: POP_OUT_HEADROOM,
      overflow: 'visible',
      marginBottom: spacing.md,
      position: 'relative',
    },
    cardShadow: {
      height: POKEMON_CARD_BODY_HEIGHT,
      borderRadius: radii.xl,
      ...shadows.md,
      ...(isDark
        ? {
            elevation: 0,
            borderWidth: DARK_BORDER_WIDTH,
            borderColor: colors.cardBorder,
          }
        : {}),
    },
    cardClip: {
      flex: 1,
      borderRadius: radii.xl,
      overflow: 'hidden',
      position: 'relative',
    },
    depthOval: {
      position: 'absolute',
      width: DEPTH_OVAL_WIDTH,
      height: DEPTH_OVAL_HEIGHT,
      borderRadius: radii.pill,
      bottom: DEPTH_OVAL_BOTTOM,
      alignSelf: 'center',
      backgroundColor: colors.pokemonCardShadow,
    },
    nameText: {
      position: 'absolute',
      left: NAME_HORIZONTAL_PADDING,
      right: NAME_HORIZONTAL_PADDING,
      bottom: NAME_BOTTOM,
      ...typography.cardTitle,
      textAlign: 'center',
    },
    artworkLayer: {
      position: 'absolute',
      top: spacing.none,
      left: spacing.none,
      right: spacing.none,
      alignItems: 'center',
      zIndex: ARTWORK_Z_INDEX,
      elevation: ARTWORK_ELEVATION,
    },
    artwork: {
      width: ARTWORK_SIZE,
      height: ARTWORK_SIZE,
    },
    idLayer: {
      position: 'absolute',
      top: ID_TOP_OFFSET,
      right: ID_RIGHT_OFFSET,
      zIndex: ID_Z_INDEX,
      elevation: ID_ELEVATION,
    },
    idText: {
      ...typography.caption,
      fontWeight: fontWeights.semibold,
    },
  });
