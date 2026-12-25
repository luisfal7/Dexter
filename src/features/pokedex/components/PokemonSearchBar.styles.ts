import { StyleSheet } from 'react-native';
import {
  fontWeights,
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
} from '@/shared/theme';

// English: Builds reactive styles for the compact PokemonSearchBar trigger using active theme tokens
// Español: Construye estilos reactivos para el disparador compacto PokemonSearchBar con tokens activos
export const createPokemonSearchBarStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    trigger: {
      height: metrics.buttonHeight,
      backgroundColor: colors.surfaceMuted,
      borderRadius: radii.pill,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
    },
    searchIcon: { marginRight: spacing.sm },
    placeholderText: {
      ...typography.subtitle,
      fontWeight: fontWeights.regular,
      color: colors.textSubtle,
      flex: 1,
    },
  });
