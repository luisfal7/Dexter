import React, { useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, type ListRenderItemInfo } from 'react-native';
import { EmptyState, LoadingState } from '@/shared/components';
import { metrics, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSearchResult } from '../types';
import { createPokemonSearchOverlayStyles } from './PokemonSearchOverlay.styles';
import { PokemonSearchResultRow, SEARCH_RESULT_ROW_HEIGHT } from './PokemonSearchResultRow';

// English: Virtualization and touch feedback constants for search result lists
// Español: Constantes de virtualización y respuesta táctil para listas de resultados de búsqueda
const ITEM_ACTIVE_OPACITY = 0.7;
const INITIAL_RENDER_COUNT = 12;
const BATCH_RENDER_COUNT = 12;
const LIST_WINDOW_SIZE = 7;

// English: Strictly typed props for the private PokemonSearchOverlayBody subcomponent
// Español: Props estrictamente tipadas para el subcomponente privado PokemonSearchOverlayBody
export interface PokemonSearchOverlayBodyProps {
  query: string;
  results: readonly PokemonSearchResult[];
  isLoading: boolean;
  isError: boolean;
  maxListHeight: number;
  enableQuickActions: boolean;
  favoriteIds: ReadonlySet<number>;
  comparePositions: ReadonlyMap<number, number>;
  isCompareFull: boolean;
  onRetry: () => void;
  onSelectPokemon: (pokemon: PokemonSearchResult) => void;
  onToggleFavorite: (pokemon: PokemonSearchResult) => void;
  onToggleCompare: (pokemon: PokemonSearchResult) => void;
}

// English: O(1) deterministic row layout calculator avoiding dynamic measurement jitter
// Español: Calculador determinista O(1) de layout de filas que evita saltos de medición dinámica
const getItemLayout = (
  _data: ArrayLike<PokemonSearchResult> | null | undefined,
  index: number
): { length: number; offset: number; index: number } => ({
  length: SEARCH_RESULT_ROW_HEIGHT,
  offset: SEARCH_RESULT_ROW_HEIGHT * index,
  index,
});

// English: Private body renderer handling inline states and a 60fps virtualized FlatList with quick actions
// Español: Renderizador privado del cuerpo que gestiona estados en línea y un FlatList a 60fps con acciones rápidas
const PokemonSearchOverlayBodyComponent: React.FC<PokemonSearchOverlayBodyProps> = ({
  query, results, isLoading, isError, maxListHeight, enableQuickActions, favoriteIds,
  comparePositions, isCompareFull, onRetry, onSelectPokemon, onToggleFavorite, onToggleCompare,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createPokemonSearchOverlayStyles);
  const trimmedQuery = query.trim();

  // English: Signals FlatList to re-evaluate visible rows only when quick-action sets change
  // Español: Señala a FlatList re-evaluar filas visibles únicamente cuando cambian los conjuntos de acciones
  const listExtraData = useMemo(
    () => ({ favoriteIds, comparePositions, isCompareFull, enableQuickActions }),
    [comparePositions, enableQuickActions, favoriteIds, isCompareFull]
  );

  // English: Renders a single memoized search row passing only primitive state props for isolated re-renders
  // Español: Renderiza una fila memoizada pasando solo props primitivas para aislar re-renderizados
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PokemonSearchResult>) => (
      <PokemonSearchResultRow
        pokemon={item}
        enableQuickActions={enableQuickActions}
        isFavorite={favoriteIds.has(item.id)}
        comparePosition={comparePositions.get(item.id) ?? null}
        isCompareFull={isCompareFull}
        onSelectPokemon={onSelectPokemon}
        onToggleFavorite={onToggleFavorite}
        onToggleCompare={onToggleCompare}
      />
    ),
    [comparePositions, enableQuickActions, favoriteIds, isCompareFull, onSelectPokemon, onToggleCompare, onToggleFavorite]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback((item: PokemonSearchResult): string => String(item.id), []);

  return (
    <View style={styles.body}>
      {isLoading ? (
        <LoadingState fullScreen={false} message={t('common.loading')} />
      ) : isError ? (
        <EmptyState
          fullScreen={false}
          iconName="alert-circle-outline"
          iconSize={metrics.icons.xl}
          title={t('pokedex.searchError')}
          action={
            <TouchableOpacity style={styles.retryButton} activeOpacity={ITEM_ACTIVE_OPACITY} onPress={onRetry} accessibilityRole="button" accessibilityLabel={t('common.retry')}>
              <Text style={styles.retryLabel}>{t('common.retry')}</Text>
            </TouchableOpacity>
          }
        />
      ) : trimmedQuery.length === 0 ? (
        <EmptyState fullScreen={false} iconName="search-outline" iconSize={metrics.icons.xl} title={t('pokedex.searchHint')} />
      ) : results.length === 0 ? (
        <EmptyState fullScreen={false} iconName="search-outline" iconSize={metrics.icons.xl} title={t('common.noResults')} />
      ) : (
        <FlatList
          style={[styles.resultsList, { maxHeight: maxListHeight }]}
          contentContainerStyle={styles.resultsContent}
          data={results}
          extraData={listExtraData}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator
          initialNumToRender={INITIAL_RENDER_COUNT}
          maxToRenderPerBatch={BATCH_RENDER_COUNT}
          windowSize={LIST_WINDOW_SIZE}
        />
      )}
    </View>
  );
};

// English: Memoized export keeping virtualized list updates responsive while typing or toggling actions
// Español: Exportación memoizada que mantiene ágiles las actualizaciones de la lista al escribir o alternar acciones
export const PokemonSearchOverlayBody = React.memo(PokemonSearchOverlayBodyComponent);
