import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n';
import { useItemsCatalog } from '../hooks';
import type { ItemCategoryFilter } from '../types';
import { ItemsCatalogView } from './ItemsCatalogView';

// English: Public props for the ItemsCatalogContainer screen component
// Español: Props públicas para el componente pantalla ItemsCatalogContainer
export interface ItemsCatalogContainerProps {
  initialCategory?: ItemCategoryFilter;
}

// English: Public container connecting the cached useItemsCatalog hook with ItemsCatalogView
// Español: Contenedor público que conecta el hook cacheado useItemsCatalog con ItemsCatalogView
export const ItemsCatalogContainer: React.FC<ItemsCatalogContainerProps> = ({
  initialCategory = 'all',
}) => {
  const router = useRouter();
  const { i18n } = useTranslation();
  const [selectedCategory, setSelectedCategory] =
    useState<ItemCategoryFilter>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    items,
    totalCatalogCount,
    categoryCounts,
    isPartial,
    isLoading,
    isRefetching,
    isError,
    refetch,
  } = useItemsCatalog(
    i18n.resolvedLanguage ?? i18n.language,
    selectedCategory,
    searchQuery
  );

  // English: Clears only the active search query while preserving the selected category
  // Español: Limpia únicamente la búsqueda activa manteniendo la categoría seleccionada
  const handleClearSearch = useCallback((): void => {
    setSearchQuery('');
  }, []);

  // English: Resets both search query and category filter back to the full catalog
  // Español: Restablece tanto la búsqueda como el filtro de categoría al catálogo completo
  const handleResetFilters = useCallback((): void => {
    setSelectedCategory('all');
    setSearchQuery('');
  }, []);

  // English: Triggers pull-to-refresh or retry refetching of the items catalog
  // Español: Dispara pull-to-refresh o reintento de recarga del catálogo de objetos
  const handleRefresh = useCallback((): void => {
    void refetch();
  }, [refetch]);

  // English: Navigates back to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  return (
    <ItemsCatalogView
      items={items}
      totalCatalogCount={totalCatalogCount}
      categoryCounts={categoryCounts}
      selectedCategory={selectedCategory}
      searchQuery={searchQuery}
      isPartial={isPartial}
      isLoading={isLoading}
      isRefetching={isRefetching}
      isError={isError}
      onChangeSearch={setSearchQuery}
      onClearSearch={handleClearSearch}
      onSelectCategory={setSelectedCategory}
      onResetFilters={handleResetFilters}
      onRefresh={handleRefresh}
      onBack={handleBack}
    />
  );
};
