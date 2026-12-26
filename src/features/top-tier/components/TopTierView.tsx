import React, { useCallback, useRef } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, type ListRenderItemInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingState, ScreenHeader, useTabBarScroll } from '@/shared/components';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { TopTierPokemon, TopTierSortOrder } from '../types';
import { TOP_TIER_ROW_STRIDE, TopTierItem } from './TopTierItem';
import { TopTierSortButton } from './TopTierSortButton';
import { createTopTierViewStyles } from './TopTierView.styles';

// English: Virtualization tuning constants for 1,300+ row FlatList rendering at 60fps
// Español: Constantes de ajuste de virtualización para renderizar más de 1,300 filas en FlatList a 60fps
const INITIAL_NUM_TO_RENDER = 12;
const MAX_TO_RENDER_PER_BATCH = 15;
const LIST_WINDOW_SIZE = 7;
const UPDATE_CELLS_BATCHING_PERIOD_MS = 50;
const RETRY_ACTIVE_OPACITY = 0.8;
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed props for the pure presentational TopTierView component
// Español: Props estrictamente tipadas para el componente presentacional puro TopTierView
export interface TopTierViewProps {
  pokemonList: readonly TopTierPokemon[];
  totalAvailable: number;
  isPartial: boolean;
  sortOrder: TopTierSortOrder;
  isLoading: boolean;
  isRefetching: boolean;
  isError: boolean;
  onToggleSortOrder: () => void;
  onRefresh: () => void;
  onSelectPokemon: (pokemon: TopTierPokemon) => void;
  onLongPressPokemon?: (pokemon: TopTierPokemon) => void;
  onBack: () => void;
}

// English: O(1) deterministic row layout calculator avoiding dynamic measurement jitter
// Español: Calculador determinista O(1) de layout de filas que evita saltos de medición dinámica
const getItemLayout = (
  _data: ArrayLike<TopTierPokemon> | null | undefined,
  index: number
): { length: number; offset: number; index: number } => ({
  length: TOP_TIER_ROW_STRIDE,
  offset: TOP_TIER_ROW_STRIDE * index,
  index,
});

// English: Pure presentational full-catalog Top Tier ranking view with O(1) virtualization and pull-to-refresh
// Español: Vista presentacional pura del ranking Top Tier completo con virtualización O(1) y pull-to-refresh
const TopTierViewComponent: React.FC<TopTierViewProps> = ({
  pokemonList, totalAvailable, isPartial, sortOrder, isLoading, isRefetching, isError,
  onToggleSortOrder, onRefresh, onSelectPokemon, onLongPressPokemon, onBack,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createTopTierViewStyles);
  const { onScroll, scrollEventThrottle, bottomClearance, resetTabBar } = useTabBarScroll();
  const listRef = useRef<FlatList<TopTierPokemon>>(null);

  // English: Alternates sort direction, restores tab bar visibility, and scrolls back to rank #1
  // Español: Alterna la dirección de ordenamiento, restaura el Tab Bar y desplaza al puesto #1
  const handleToggleSortOrder = useCallback((): void => {
    onToggleSortOrder();
    resetTabBar();
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, [onToggleSortOrder, resetTabBar]);

  // English: Renders an individual memoized row without inline press or long-press closures
  // Español: Renderiza una fila memoizada individual sin closures inline en onPress ni onLongPress
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<TopTierPokemon>) => (
      <TopTierItem item={item} rank={index + 1} onPress={onSelectPokemon} onLongPress={onLongPressPokemon} />
    ),
    [onLongPressPokemon, onSelectPokemon]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback((item: TopTierPokemon): string => String(item.id), []);

  return (
    <SafeAreaView style={styles.container} edges={TAB_SAFE_AREA_EDGES}>
      <ScreenHeader title={t('topTier.title')} onBack={onBack} backAccessibilityLabel={t('common.back')} />

      <View style={styles.controls}>
        <Text style={styles.infoText}>{t('topTier.rankingInfo', { count: pokemonList.length })}</Text>
        <TopTierSortButton sortOrder={sortOrder} onPress={handleToggleSortOrder} />
      </View>

      {isPartial && pokemonList.length > 0 ? (
        <View style={styles.partialBanner}>
          <Text style={styles.partialBannerText}>
            {t('topTier.partialNotice', { loaded: pokemonList.length, total: totalAvailable })}
          </Text>
        </View>
      ) : null}

      {isLoading ? (
        <LoadingState color={colors.accentPurple} message={t('common.loading')} subtitle={t('topTier.fetchingGenerations')} />
      ) : isError && pokemonList.length === 0 ? (
        <EmptyState
          iconName="alert-circle-outline"
          title={t('topTier.error')}
          action={
            <TouchableOpacity style={styles.retryButton} activeOpacity={RETRY_ACTIVE_OPACITY} onPress={onRefresh} accessibilityRole="button" accessibilityLabel={t('common.retry')}>
              <Text style={styles.retryLabel}>{t('common.retry')}</Text>
            </TouchableOpacity>
          }
        />
      ) : pokemonList.length === 0 ? (
        <EmptyState iconName="trophy-outline" title={t('topTier.empty')} />
      ) : (
        <FlatList
          ref={listRef}
          data={pokemonList}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          initialNumToRender={INITIAL_NUM_TO_RENDER}
          maxToRenderPerBatch={MAX_TO_RENDER_PER_BATCH}
          windowSize={LIST_WINDOW_SIZE}
          updateCellsBatchingPeriod={UPDATE_CELLS_BATCHING_PERIOD_MS}
          removeClippedSubviews
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor={colors.accentPurple}
              colors={[colors.accentPurple]}
              progressBackgroundColor={colors.surface}
            />
          }
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomClearance }]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export keeping ranking list transitions smooth
// Español: Exportación memoizada que mantiene fluidas las transiciones de la lista de ranking
export const TopTierView = React.memo(TopTierViewComponent);
