import React, { useCallback } from 'react';
import { View, StyleSheet, FlatList, type ListRenderItemInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingState, ScreenHeader } from '@/shared/components';
import { metrics, spacing, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSummary } from '@/shared/types';
import { PokemonCard } from './PokemonCard';

// English: FlatList virtualization constants tuned for two-column Pokémon grids
// Español: Constantes de virtualización de FlatList ajustadas para cuadrículas de Pokémon de dos columnas
const GRID_COLUMNS = 2;
const INITIAL_RENDER_COUNT = 10;
const BATCH_RENDER_COUNT = 10;
const LIST_WINDOW_SIZE = 5;

// English: Strictly typed props for the pure presentational PokemonListView component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonListView
export interface PokemonListViewProps {
  pokemons: readonly PokemonSummary[];
  isLoading: boolean;
  title: string;
  onSelectPokemon: (pokemon: PokemonSummary) => void;
  onLongPressPokemon?: (pokemon: PokemonSummary) => void;
  onBack: () => void;
  searchBar?: React.ReactNode;
  emptyMessage?: string;
}

// English: Builds reactive styles for PokemonListView from the active theme palette
// Español: Construye estilos reactivos para PokemonListView desde la paleta de tema activa
const createPokemonListViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceSubtle },
    searchContainer: { paddingHorizontal: metrics.screenHorizontalPadding, marginBottom: spacing.sm },
    listContent: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingBottom: spacing.lg,
      paddingTop: spacing.sm,
    },
    columnWrapper: { gap: spacing.sm },
    card: { flex: 1 },
  });

// English: Pure presentational Pokémon grid screen using shared header, loading, and empty states
// Español: Pantalla presentacional pura de cuadrícula Pokémon usando cabecera, carga y estado vacío compartidos
const PokemonListViewComponent: React.FC<PokemonListViewProps> = ({
  pokemons,
  isLoading,
  title,
  onSelectPokemon,
  onLongPressPokemon,
  onBack,
  searchBar,
  emptyMessage,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createPokemonListViewStyles);

  // English: Renders a single memoized Pokémon card inside the two-column grid
  // Español: Renderiza una tarjeta memoizada de Pokémon dentro de la cuadrícula de dos columnas
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PokemonSummary>) => (
      <PokemonCard
        id={item.id}
        name={item.name}
        imageUrl={item.imageUrl}
        style={styles.card}
        onPress={() => onSelectPokemon(item)}
        onLongPress={
          onLongPressPokemon ? () => onLongPressPokemon(item) : undefined
        }
      />
    ),
    [onLongPressPokemon, onSelectPokemon, styles.card]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback(
    (item: PokemonSummary): string => String(item.id),
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={title}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
      />

      {searchBar ? (
        <View style={styles.searchContainer}>{searchBar}</View>
      ) : null}

      {isLoading ? (
        <LoadingState message={t('common.loading')} />
      ) : pokemons.length === 0 ? (
        <EmptyState
          title={emptyMessage ?? t('pokedex.emptyList')}
          iconName="search-outline"
        />
      ) : (
        <FlatList
          data={pokemons}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={GRID_COLUMNS}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          initialNumToRender={INITIAL_RENDER_COUNT}
          maxToRenderPerBatch={BATCH_RENDER_COUNT}
          windowSize={LIST_WINDOW_SIZE}
          removeClippedSubviews
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export preventing redundant grid re-renders
// Español: Exportación memoizada que evita re-renderizados redundantes de la cuadrícula
export const PokemonListView = React.memo(PokemonListViewComponent);
