import { StyleSheet } from 'react-native';
import { metrics, spacing, typography, type ColorPalette } from '@/shared/theme';
import { POKEMON_CARD_TOTAL_HEIGHT } from './PokemonCard.styles';

// English: Deterministic 2-column 3D Pokémon card height and vertical stride (176 + 12 = 188) for O(1) getItemLayout
// Español: Altura determinista de tarjeta 3D en 2 columnas y paso vertical (176 + 12 = 188) para getItemLayout O(1)
export const POKEMON_CARD_ROW_HEIGHT = POKEMON_CARD_TOTAL_HEIGHT;
export const POKEMON_CARD_ROW_STRIDE = POKEMON_CARD_ROW_HEIGHT + spacing.md;

// English: Builds reactive styles for PokemonListView calibrated for 3D pop-out cards
// Español: Construye estilos reactivos para PokemonListView calibrados para tarjetas 3D sobresalientes
export const createPokemonListViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceSubtle },
    subtitle: {
      ...typography.caption,
      color: colors.textMuted,
      paddingHorizontal: metrics.screenHorizontalPadding,
      marginBottom: spacing.sm,
    },
    searchContainer: { paddingHorizontal: metrics.screenHorizontalPadding, marginBottom: spacing.sm },
    listContent: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingTop: spacing.xs,
    },
    columnWrapper: { gap: spacing.md },
    card: { flex: 1, height: POKEMON_CARD_ROW_HEIGHT },
  });
