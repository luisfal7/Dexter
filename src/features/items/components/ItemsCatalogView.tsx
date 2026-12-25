import React, { useCallback, useRef } from 'react';
import { FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View, type ListRenderItemInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, LoadingState, ScreenHeader } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ItemCatalogEntry, ItemCategoryCounts, ItemCategoryFilter } from '../types';
import { ITEM_ROW_STRIDE, ItemCatalogRow } from './ItemCatalogRow';
import { ItemsCategoryBar } from './ItemsCategoryBar';
import { createItemsCatalogViewStyles } from './ItemsCatalogView.styles';

// English: Virtualization tuning constants for 2,000+ row FlatList scrolling at 60fps
// Español: Constantes de ajuste de virtualización para scroll de 2,000+ filas en FlatList a 60fps
const INITIAL_NUM_TO_RENDER = 14;
const MAX_TO_RENDER_PER_BATCH = 16;
const LIST_WINDOW_SIZE = 7;
const UPDATE_CELLS_BATCHING_PERIOD_MS = 50;
const BUTTON_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the pure presentational ItemsCatalogView screen
// Español: Props estrictamente tipadas para la pantalla presentacional pura ItemsCatalogView
export interface ItemsCatalogViewProps {
  items: readonly ItemCatalogEntry[];
  totalCatalogCount: number;
  categoryCounts: ItemCategoryCounts;
  selectedCategory: ItemCategoryFilter;
  searchQuery: string;
  isPartial: boolean;
  isLoading: boolean;
  isRefetching: boolean;
  isError: boolean;
  onChangeSearch: (value: string) => void;
  onClearSearch: () => void;
  onSelectCategory: (category: ItemCategoryFilter) => void;
  onResetFilters: () => void;
  onRefresh: () => void;
  onSelectItem?: (item: ItemCatalogEntry) => void;
  onBack: () => void;
}

// English: O(1) deterministic row layout calculator avoiding dynamic measurement jitter
// Español: Calculador determinista O(1) de layout de filas que evita saltos de medición dinámica
const getItemLayout = (
  _data: ArrayLike<ItemCatalogEntry> | null | undefined,
  index: number
): { length: number; offset: number; index: number } => ({
  length: ITEM_ROW_STRIDE,
  offset: ITEM_ROW_STRIDE * index,
  index,
});

// English: Pure presentational Items & Berries catalog screen with instant search, 8 categories, and O(1) FlatList
// Español: Pantalla presentacional pura del catálogo de Objetos y Bayas con búsqueda instantánea, 8 categorías y FlatList O(1)
const ItemsCatalogViewComponent: React.FC<ItemsCatalogViewProps> = ({
  items, totalCatalogCount, categoryCounts, selectedCategory, searchQuery,
  isPartial, isLoading, isRefetching, isError, onChangeSearch, onClearSearch,
  onSelectCategory, onResetFilters, onRefresh, onSelectItem, onBack,
}) => {
  const { t } = useTranslation();
  const { colors, keyboardAppearance } = useTheme();
  const styles = useThemedStyles(createItemsCatalogViewStyles);
  const listRef = useRef<FlatList<ItemCatalogEntry>>(null);
  const hasActiveFilters = selectedCategory !== 'all' || searchQuery.trim().length > 0;
  const loadedCatalogCount = categoryCounts.all;

  // English: Updates category filter and scrolls smoothly back to the top of the list
  // Español: Actualiza el filtro de categoría y desplaza suavemente al inicio de la lista
  const handleSelectCategory = useCallback((category: ItemCategoryFilter): void => {
    onSelectCategory(category);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [onSelectCategory]);

  // English: Renders an individual memoized item row with zero inline closures
  // Español: Renderiza una fila memoizada individual de objeto sin closures inline
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ItemCatalogEntry>) => <ItemCatalogRow item={item} onPress={onSelectItem} />,
    [onSelectItem]
  );

  // English: Extracts stable unique keys from numeric PokéAPI item IDs
  // Español: Extrae claves únicas estables a partir de los IDs numéricos de PokéAPI
  const keyExtractor = useCallback((item: ItemCatalogEntry): string => String(item.id), []);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title={t('items.title')} onBack={onBack} backAccessibilityLabel={t('common.back')} />

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={metrics.icons.sm} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={onChangeSearch}
          placeholder={t('items.searchPlaceholder')}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          keyboardAppearance={keyboardAppearance}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel={t('items.searchPlaceholder')}
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onClearSearch} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityLabel={t('items.searchClear')}>
            <Ionicons name="close-circle" size={metrics.icons.md} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <ItemsCategoryBar selectedCategory={selectedCategory} categoryCounts={categoryCounts} onSelectCategory={handleSelectCategory} />

      {!isLoading && loadedCatalogCount > 0 ? (
        <View style={styles.metaRow}><Text style={styles.resultsCount}>{t('items.resultsCount', { count: items.length })}</Text></View>
      ) : null}

      {isPartial && loadedCatalogCount > 0 ? (
        <View style={styles.partialBanner}>
          <Text style={styles.partialBannerText}>
            {t('items.partialNotice', { loaded: loadedCatalogCount, total: Math.max(totalCatalogCount, loadedCatalogCount) })}
          </Text>
        </View>
      ) : null}

      {isLoading && loadedCatalogCount === 0 ? (
        <LoadingState color={colors.categories.items} message={t('common.loading')} />
      ) : isError && loadedCatalogCount === 0 ? (
        <EmptyState
          iconName="alert-circle-outline"
          title={t('items.loadError')}
          action={
            <TouchableOpacity style={styles.actionButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onRefresh} accessibilityRole="button" accessibilityLabel={t('common.retry')}>
              <Text style={styles.actionButtonText}>{t('common.retry')}</Text>
            </TouchableOpacity>
          }
        />
      ) : items.length === 0 && hasActiveFilters ? (
        <EmptyState
          iconName="search-outline"
          title={t('items.emptyFiltered')}
          action={
            <TouchableOpacity style={styles.actionButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onResetFilters} accessibilityRole="button" accessibilityLabel={t('items.resetFilters')}>
              <Text style={styles.actionButtonText}>{t('items.resetFilters')}</Text>
            </TouchableOpacity>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState iconName="bag-handle-outline" title={t('items.emptyCatalog')} />
      ) : (
        <FlatList
          ref={listRef} data={items} keyExtractor={keyExtractor} renderItem={renderItem}
          getItemLayout={getItemLayout} initialNumToRender={INITIAL_NUM_TO_RENDER}
          maxToRenderPerBatch={MAX_TO_RENDER_PER_BATCH} windowSize={LIST_WINDOW_SIZE}
          updateCellsBatchingPeriod={UPDATE_CELLS_BATCHING_PERIOD_MS} removeClippedSubviews
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor={colors.categories.items}
              colors={[colors.categories.items]}
              progressBackgroundColor={colors.surface}
            />
          }
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export keeping Items & Berries catalog transitions smooth
// Español: Exportación memoizada que mantiene fluidas las transiciones del catálogo de Objetos y Bayas
export const ItemsCatalogView = React.memo(ItemsCatalogViewComponent);
