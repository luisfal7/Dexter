import { StyleSheet } from 'react-native';
import {
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
} from '@/shared/theme';

// English: Fixed strip height shared with usePokemonDetailParallax to keep snapOffsets exact
// Español: Altura fija compartida con usePokemonDetailParallax para mantener exactos los snapOffsets
export const FORM_SELECTOR_HEIGHT = 48;

// English: Named chip geometry constants keeping Android Fabric elevation strictly at 0
// Español: Constantes nombradas de geometría manteniendo elevation estrictamente en 0 para Android Fabric
const CHIP_HEIGHT = 34;
const CHIP_BORDER_WIDTH = 1;
const CHIP_PADDING_HORIZONTAL = 14;
const CHIP_GAP = 8;
const STRIP_PADDING_TOP = 6;
const STRIP_PADDING_BOTTOM = 8;
const SPINNER_SCALE = 0.72;
const SELECTOR_Z_INDEX = 2;

// English: Builds WCAG AA reactive styles for PokemonFormSelector without Android elevation shadows
// Español: Construye estilos reactivos WCAG AA para PokemonFormSelector sin sombras de elevación en Android
export const createPokemonFormSelectorStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: {
      height: FORM_SELECTOR_HEIGHT,
      zIndex: SELECTOR_Z_INDEX,
      justifyContent: 'center',
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingTop: STRIP_PADDING_TOP,
      paddingBottom: STRIP_PADDING_BOTTOM,
      gap: CHIP_GAP,
    },
    chip: {
      height: CHIP_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingHorizontal: CHIP_PADDING_HORIZONTAL,
      borderRadius: radii.pill,
      backgroundColor: colors.formSelector.chipBg,
      borderWidth: CHIP_BORDER_WIDTH,
      borderColor: colors.formSelector.chipBorder,
      elevation: 0,
    },
    chipActive: {
      backgroundColor: colors.formSelector.chipActiveBg,
      borderColor: colors.formSelector.chipActiveBorder,
    },
    chipText: {
      ...typography.badge,
      color: colors.formSelector.chipText,
    },
    chipTextActive: {
      color: colors.formSelector.chipActiveText,
    },
    spinner: {
      transform: [{ scale: SPINNER_SCALE }],
    },
  });
