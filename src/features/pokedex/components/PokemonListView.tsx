import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, type ListRenderItemInfo } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, LoadingState, ScreenHeader } from '@/shared/components';
import { metrics, spacing, typography, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSummary } from '@/shared/types';
import { PokemonCard } from './PokemonCard';

// English: Virtualization, progressive pagination, and deterministic 2-column row stride constants
// Español: Constantes de virtualización, paginación progresiva y altura determinista de fila en 2 columnas
const GRID_COLUMNS = 2;
const INITIAL_RENDER_COUNT = 10;
const BATCH_RENDER_COUNT = 10;
const LIST_WINDOW_SIZE = 5;
const PROGRESSIVE_PAGE_SIZE = 60;
const END_REACHED_THRESHOLD = 0.6;
const POKEMON_CARD_ROW_HEIGHT = 180;
const POKEMON_CARD_ROW_STRIDE = POKEMON_CARD_ROW_HEIGHT + spacing.base;
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed props for the pure presentational PokemonListView component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonListView
export interface PokemonListViewProps {
  pokemons: readonly PokemonSummary[];
  isLoading: boolean;
  title: string;
  subtitle?: string;
  onSelectPokemon: (pokemon: PokemonSummary) => void;
  onLongPressPokemon?: (pokemon: PokemonSummary) => void;
  onBack?: () => void;
  searchBar?: React.ReactNode;
  emptyMessage?: string;
  enableProgressivePagination?: boolean;
  bottomTabClearance?: boolean;
}

// English: Builds reactive styles for PokemonListView from the active theme palette
// Español: Construye estilos reactivos para PokemonListView desde la paleta de tema activa
const createPokemonListViewStyles = (colors: ColorPalette) =>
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

// English: Pure presentational Pokémon grid supporting National Dex progressive pagination and tab clearance
// Español: Cuadrícula presentacional pura con paginación progresiva para National Dex y margen inferior de tab
const PokemonListViewComponent: React.FC<PokemonListViewProps> = ({
  pokemons,
  isLoading,
  title,
  subtitle,
  onSelectPokemon,
  onLongPressPokemon,
  onBack,
  searchBar,
  emptyMessage,
  enableProgressivePagination = false,
  bottomTabClearance = false,
}) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createPokemonListViewStyles);
  const [visibleCount, setVisibleCount] = useState(PROGRESSIVE_PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PROGRESSIVE_PAGE_SIZE);
  }, [enableProgressivePagination]);

  const displayedPokemons = useMemo<readonly PokemonSummary[]>(() => {
    if (!enableProgressivePagination || pokemons.length <= visibleCount) {
      return pokemons;
    }
    return pokemons.slice(0, visibleCount);
  }, [enableProgressivePagination, pokemons, visibleCount]);

  // English: Reveals the next 60-species slice in memory when approaching the end of the National Dex list
  // Español: Revela el siguiente bloque de 60 especies en memoria al acercarse al final del National Dex
  const handleEndReached = useCallback((): void => {
    if (!enableProgressivePagination) return;
    setVisibleCount((prev) => (prev < pokemons.length ? prev + PROGRESSIVE_PAGE_SIZE : prev));
  }, [enableProgressivePagination, pokemons.length]);

  // English: Deterministic O(1) row measurement for smooth 2-column scrolling across 1,000+ species
  // Español: Medición determinista O(1) de filas para desplazamiento fluido en 2 columnas sobre 1,000+ especies
  const getItemLayout = useCallback(
    (_data: ArrayLike<PokemonSummary> | null | undefined, index: number) => ({
      length: POKEMON_CARD_ROW_STRIDE,
      offset: POKEMON_CARD_ROW_STRIDE * index,
      index,
    }),
    []
  );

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
        onLongPress={onLongPressPokemon ? () => onLongPressPokemon(item) : undefined}
      />
    ),
    [onLongPressPokemon, onSelectPokemon, styles.card]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback((item: PokemonSummary): string => String(item.id), []);

  const resolvedPaddingBottom = bottomTabClearance
    ? metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs)
    : spacing.lg;

  return (
    <SafeAreaView style={styles.container} edges={bottomTabClearance ? TAB_SAFE_AREA_EDGES : undefined}>
      <ScreenHeader
        title={title}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
      />

      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {searchBar ? <View style={styles.searchContainer}>{searchBar}</View> : null}

      {isLoading ? (
        <LoadingState message={t('common.loading')} />
      ) : pokemons.length === 0 ? (
        <EmptyState title={emptyMessage ?? t('pokedex.emptyList')} iconName="search-outline" />
      ) : (
        <FlatList
          data={displayedPokemons}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          numColumns={GRID_COLUMNS}
          contentContainerStyle={[styles.listContent, { paddingBottom: resolvedPaddingBottom }]}
          columnWrapperStyle={styles.columnWrapper}
          onEndReached={enableProgressivePagination ? handleEndReached : undefined}
          onEndReachedThreshold={END_REACHED_THRESHOLD}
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
