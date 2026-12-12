import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingState, ScreenHeader } from '@/shared/components';
import { colors } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { TopTierPokemon, TopTierSortOrder } from '../types';
import { TopTierItem } from './TopTierItem';
import { TopTierSortButton } from './TopTierSortButton';
import { styles } from './TopTierView.styles';

// English: Pagination scroll threshold and button feedback constants
// Español: Umbral de desplazamiento para paginación y constantes de interacción de botón
const LOAD_MORE_THRESHOLD = 0.4;
const LOAD_MORE_ACTIVE_OPACITY = 0.8;

// English: Strictly typed props for the pure presentational TopTierView component
// Español: Props estrictamente tipadas para el componente presentacional puro TopTierView
export interface TopTierViewProps {
  pokemonList: readonly TopTierPokemon[];
  sortOrder: TopTierSortOrder;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  onToggleSortOrder: () => void;
  onLoadMore: () => void;
  onSelectPokemon: (pokemon: TopTierPokemon) => void;
  onBack: () => void;
}

// English: Pure presentational paginated Top Tier ranking screen without route header coupling
// Español: Pantalla presentacional pura del ranking paginado Top Tier sin acoplamiento al header de ruta
const TopTierViewComponent: React.FC<TopTierViewProps> = ({
  pokemonList,
  sortOrder,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  onToggleSortOrder,
  onLoadMore,
  onSelectPokemon,
  onBack,
}) => {
  const { t } = useTranslation();

  // English: Renders an individual ranked Pokémon row
  // Español: Renderiza una fila individual de Pokémon clasificado
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<TopTierPokemon>) => (
      <TopTierItem
        item={item}
        rank={index + 1}
        onPress={() => onSelectPokemon(item)}
      />
    ),
    [onSelectPokemon]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback(
    (item: TopTierPokemon): string => String(item.id),
    []
  );

  // English: Renders pagination loading indicator or manual load-more CTA at the bottom of the list
  // Español: Renderiza el indicador de carga paginada o el botón manual de cargar más al final de la lista
  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <LoadingState
          fullScreen={false}
          size="small"
          color={colors.accentPurple}
        />
      );
    }

    if (!hasNextPage) {
      return null;
    }

    return (
      <TouchableOpacity
        style={styles.loadMoreButton}
        activeOpacity={LOAD_MORE_ACTIVE_OPACITY}
        onPress={onLoadMore}
        accessibilityRole="button"
        accessibilityLabel={t('topTier.loadMore')}
      >
        <Text style={styles.loadMoreLabel}>{t('topTier.loadMore')}</Text>
      </TouchableOpacity>
    );
  }, [hasNextPage, isFetchingNextPage, onLoadMore, t]);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={t('topTier.title')}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
      />

      <View style={styles.controls}>
        <Text style={styles.infoText}>
          {t('topTier.rankingInfo', { count: pokemonList.length })}
        </Text>
        <TopTierSortButton sortOrder={sortOrder} onPress={onToggleSortOrder} />
      </View>

      {isLoading ? (
        <LoadingState
          color={colors.accentPurple}
          message={t('common.loading')}
          subtitle={t('topTier.fetchingGenerations')}
        />
      ) : pokemonList.length === 0 ? (
        <EmptyState iconName="trophy-outline" title={t('topTier.empty')} />
      ) : (
        <FlatList
          data={pokemonList}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListFooterComponent={renderFooter}
          onEndReached={hasNextPage ? onLoadMore : undefined}
          onEndReachedThreshold={LOAD_MORE_THRESHOLD}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export keeping ranking list transitions smooth
// Español: Exportación memoizada que mantiene fluidas las transiciones de la lista de ranking
export const TopTierView = React.memo(TopTierViewComponent);
