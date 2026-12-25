import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Hero stage dimensions balancing pixel-art/GIF clarity with HD artwork framing at 1.0x and 1.5x zoom
// Español: Dimensiones del escenario del hero equilibrando nitidez pixel-art/GIF y arte HD en zoom 1.0x y 1.5x
export const HERO_STAGE_STEP = 250;
const HERO_STAGE_HEIGHT = 232;
const HERO_ARTWORK_SIZE = 232;
const HERO_SPRITE_SIZE = 184;
const VIRTUAL_SLOT_COUNT = 3;

// English: Builds reactive styles for PokemonDetailHeroGallery using active theme colors
// Español: Construye estilos reactivos para PokemonDetailHeroGallery usando colores activos
export const createPokemonDetailHeroGalleryStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: { alignItems: 'center', width: HERO_STAGE_STEP },
    stageClip: {
      width: HERO_STAGE_STEP,
      height: HERO_STAGE_HEIGHT,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    track: {
      flexDirection: 'row',
      width: HERO_STAGE_STEP * VIRTUAL_SLOT_COUNT,
      height: HERO_STAGE_HEIGHT,
      marginLeft: -HERO_STAGE_STEP,
    },
    slot: {
      width: HERO_STAGE_STEP,
      height: HERO_STAGE_HEIGHT,
      justifyContent: 'center',
      alignItems: 'center',
    },
    artworkImage: { width: HERO_ARTWORK_SIZE, height: HERO_ARTWORK_SIZE },
    spriteImage: { width: HERO_SPRITE_SIZE, height: HERO_SPRITE_SIZE },
    counterBadge: {
      marginTop: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.overlaySubtle,
    },
    counterText: { ...typography.micro, color: colors.textInverse },
  });
