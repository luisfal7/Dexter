import { StyleSheet } from 'react-native';
import {
  fontWeights,
  radii,
  spacing,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Deterministic 3-layer row geometry shared with TopTierItem and O(1) FlatList getItemLayout
// Español: Geometría determinista de 3 capas compartida con TopTierItem y getItemLayout O(1) de FlatList
export const TOP_TIER_POP_OUT_HEADROOM = 12;
export const TOP_TIER_CARD_HEIGHT = 82;
export const TOP_TIER_ITEM_HEIGHT = TOP_TIER_POP_OUT_HEADROOM + TOP_TIER_CARD_HEIGHT;
export const TOP_TIER_ITEM_MARGIN_BOTTOM = 10;
export const TOP_TIER_ROW_STRIDE = TOP_TIER_ITEM_HEIGHT + TOP_TIER_ITEM_MARGIN_BOTTOM;

// English: Calibrated 4-zone dimensions and Android Fabric elevation guards for 360dp screens
// Español: Dimensiones calibradas de 4 zonas y guardas de elevación Android Fabric para pantallas de 360dp
const CARD_HORIZONTAL_MARGIN = spacing.base;
const CARD_PADDING_LEFT = 8;
const CARD_PADDING_RIGHT = 12;
const RANK_ZONE_WIDTH = 38;
const ARTWORK_WIDTH = 72;
const ARTWORK_HEIGHT = 78;
const ARTWORK_LEFT_OFFSET = CARD_PADDING_LEFT + RANK_ZONE_WIDTH;
const ARTWORK_Z_INDEX = 2;
const ARTWORK_ELEVATION = 4;
const STAT_ZONE_MIN_WIDTH = 54;
const IDENTITY_GAP = 5;
const IDENTITY_PADDING_LEFT = 4;
const IDENTITY_PADDING_RIGHT = 6;
const RANK_FONT_SIZE = 14;
const NAME_FONT_SIZE = 15;
const NAME_LINE_HEIGHT = 19;
const STAT_LABEL_FONT_SIZE = 10;
const STAT_LABEL_LINE_HEIGHT = 12;
const STAT_LABEL_LETTER_SPACING = 0.4;
const STAT_VALUE_FONT_SIZE = 22;
const STAT_VALUE_LINE_HEIGHT = 26;
const STAT_VALUE_FONT_WEIGHT = '800' as const;
const DARK_BORDER_WIDTH = 1;

// English: Builds Android-Fabric-safe reactive styles separating outer shadow, inner gradient clip, and 3D artwork
// Español: Construye estilos reactivos seguros en Android Fabric separando sombra externa, recorte interno y artwork 3D
export const createTopTierItemStyles = (
  colors: ColorPalette,
  isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    cell: {
      height: TOP_TIER_ITEM_HEIGHT,
      paddingTop: TOP_TIER_POP_OUT_HEADROOM,
      marginBottom: TOP_TIER_ITEM_MARGIN_BOTTOM,
      marginHorizontal: CARD_HORIZONTAL_MARGIN,
      overflow: 'visible',
      position: 'relative',
    },
    cardShadow: {
      height: TOP_TIER_CARD_HEIGHT,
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
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: CARD_PADDING_LEFT,
      paddingRight: CARD_PADDING_RIGHT,
      position: 'relative',
    },
    rankZone: {
      width: RANK_ZONE_WIDTH,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    rankText: {
      fontSize: RANK_FONT_SIZE,
      fontWeight: fontWeights.bold,
      fontVariant: ['tabular-nums'],
    },
    artworkSpacer: {
      width: ARTWORK_WIDTH,
      flexShrink: 0,
    },
    identityZone: {
      flex: 1,
      minWidth: 0,
      paddingLeft: IDENTITY_PADDING_LEFT,
      paddingRight: IDENTITY_PADDING_RIGHT,
      justifyContent: 'center',
      gap: IDENTITY_GAP,
    },
    nameText: {
      fontSize: NAME_FONT_SIZE,
      lineHeight: NAME_LINE_HEIGHT,
      fontWeight: fontWeights.bold,
    },
    typesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    statZone: {
      minWidth: STAT_ZONE_MIN_WIDTH,
      alignItems: 'flex-end',
      justifyContent: 'center',
      flexShrink: 0,
    },
    statLabel: {
      fontSize: STAT_LABEL_FONT_SIZE,
      lineHeight: STAT_LABEL_LINE_HEIGHT,
      fontWeight: fontWeights.bold,
      letterSpacing: STAT_LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
    },
    statValue: {
      fontSize: STAT_VALUE_FONT_SIZE,
      lineHeight: STAT_VALUE_LINE_HEIGHT,
      fontWeight: STAT_VALUE_FONT_WEIGHT,
      fontVariant: ['tabular-nums'],
    },
    artworkLayer: {
      position: 'absolute',
      top: spacing.none,
      left: ARTWORK_LEFT_OFFSET,
      width: ARTWORK_WIDTH,
      height: ARTWORK_HEIGHT,
      zIndex: ARTWORK_Z_INDEX,
      elevation: ARTWORK_ELEVATION,
    },
    artwork: {
      width: ARTWORK_WIDTH,
      height: ARTWORK_HEIGHT,
    },
  });
