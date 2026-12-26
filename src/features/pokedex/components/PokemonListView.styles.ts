import { StyleSheet } from 'react-native';
import { metrics, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Deterministic 2-column Pokémon card height and vertical stride for O(1) FlatList getItemLayout
// Español: Altura determinista de tarjeta Pokémon en 2 columnas y paso vertical para getItemLayout O(1)
export const POKEMON_CARD_ROW_HEIGHT = 180;
export const POKEMON_CARD_ROW_STRIDE = POKEMON_CARD_ROW_HEIGHT + spacing.base;

// English: Builds reactive styles for PokemonListView from the active theme palette
// Español: Construye estilos reactivos para PokemonListView desde la paleta de tema activa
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
      paddingTop: spacing.sm,
    },
    columnWrapper: { gap: spacing.sm },
    card: { flex: 1, height: POKEMON_CARD_ROW_HEIGHT },
  });
