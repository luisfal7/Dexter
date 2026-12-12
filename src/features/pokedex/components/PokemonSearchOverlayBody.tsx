import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  type ListRenderItemInfo,
} from 'react-native';
import { Image } from 'expo-image';
import { EmptyState, LoadingState } from '@/shared/components';
import { metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSearchResult } from '../types';
import { styles } from './PokemonSearchOverlay.styles';

// English: Virtualization and formatting constants for search result rows
// Español: Constantes de virtualización y formato para las filas de resultados de búsqueda
const POKEDEX_ID_PAD_LENGTH = 3;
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
  onRetry: () => void;
  onSelectPokemon: (pokemon: PokemonSearchResult) => void;
}

// English: Formats a Pokédex identifier and capitalized name for search result rows
// Español: Formatea un identificador de Pokédex y el nombre capitalizado para las filas de resultados
const formatResultLabel = (pokemon: PokemonSearchResult): string => {
  const paddedId = String(pokemon.id).padStart(POKEDEX_ID_PAD_LENGTH, '0');
  const displayName =
    pokemon.name.length > 0
      ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)
      : pokemon.name;
  return `#${paddedId} ${displayName}`;
};

// English: Private body renderer handling inline states and a bounded virtualized FlatList
// Español: Renderizador privado del cuerpo que gestiona estados en línea y un FlatList virtualizado acotado
const PokemonSearchOverlayBodyComponent: React.FC<
  PokemonSearchOverlayBodyProps
> = ({
  query,
  results,
  isLoading,
  isError,
  maxListHeight,
  onRetry,
  onSelectPokemon,
}) => {
  const { t } = useTranslation();
  const trimmedQuery = query.trim();

  // English: Renders a single virtualized Pokémon search result row using expo-image
  // Español: Renderiza una fila virtualizada de resultado de búsqueda Pokémon usando expo-image
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PokemonSearchResult>) => (
      <TouchableOpacity
        activeOpacity={ITEM_ACTIVE_OPACITY}
        style={styles.resultItem}
        onPress={() => onSelectPokemon(item)}
        accessibilityRole="button"
        accessibilityLabel={formatResultLabel(item)}
      >
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.resultImage}
          contentFit="contain"
        />
        <Text style={styles.resultLabel} numberOfLines={1}>
          {formatResultLabel(item)}
        </Text>
      </TouchableOpacity>
    ),
    [onSelectPokemon]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback(
    (item: PokemonSearchResult): string => String(item.id),
    []
  );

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
            <TouchableOpacity
              style={styles.retryButton}
              activeOpacity={ITEM_ACTIVE_OPACITY}
              onPress={onRetry}
              accessibilityRole="button"
              accessibilityLabel={t('common.retry')}
            >
              <Text style={styles.retryLabel}>{t('common.retry')}</Text>
            </TouchableOpacity>
          }
        />
      ) : trimmedQuery.length === 0 ? (
        <EmptyState
          fullScreen={false}
          iconName="search-outline"
          iconSize={metrics.icons.xl}
          title={t('pokedex.searchHint')}
        />
      ) : results.length === 0 ? (
        <EmptyState
          fullScreen={false}
          iconName="search-outline"
          iconSize={metrics.icons.xl}
          title={t('common.noResults')}
        />
      ) : (
        <FlatList
          style={[styles.resultsList, { maxHeight: maxListHeight }]}
          contentContainerStyle={styles.resultsContent}
          data={results}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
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

// English: Memoized export keeping virtualized list updates responsive while typing
// Español: Exportación memoizada que mantiene ágiles las actualizaciones de la lista virtualizada al escribir
export const PokemonSearchOverlayBody = React.memo(
  PokemonSearchOverlayBodyComponent
);
