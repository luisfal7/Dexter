import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n';
import { useItemsCatalog } from '../hooks';
import type {
  ItemCatalogEntry,
  ItemCategoryFilter,
  ItemHeldByPokemon,
} from '../types';
import { ItemDetailModal } from './ItemDetailModal';
import { ItemsCatalogView } from './ItemsCatalogView';

// English: Public props for the ItemsCatalogContainer screen component
// Español: Props públicas para el componente pantalla ItemsCatalogContainer
export interface ItemsCatalogContainerProps {
  initialCategory?: ItemCategoryFilter;
}

// English: Public container connecting useItemsCatalog, ItemsCatalogView, and on-demand ItemDetailModal
// Español: Contenedor público que conecta useItemsCatalog, ItemsCatalogView y el modal bajo demanda ItemDetailModal
export const ItemsCatalogContainer: React.FC<ItemsCatalogContainerProps> = ({
  initialCategory = 'all',
}) => {
  const router = useRouter();
  const { i18n } = useTranslation();
  const [selectedCategory, setSelectedCategory] =
    useState<ItemCategoryFilter>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<ItemCatalogEntry | null>(null);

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

  // English: Opens the on-demand ItemDetailModal preserving active search, category, and scroll position
  // Español: Abre ItemDetailModal bajo demanda preservando búsqueda, categoría y posición de scroll
  const handleSelectItem = useCallback((item: ItemCatalogEntry): void => {
    setSelectedItem(item);
  }, []);

  // English: Closes ItemDetailModal without altering catalog list state
  // Español: Cierra ItemDetailModal sin alterar el estado de la lista del catálogo
  const handleCloseDetail = useCallback((): void => {
    setSelectedItem(null);
  }, []);

  // English: Closes the modal and navigates directly to a wild held-by Pokémon detail screen
  // Español: Cierra el modal y navega directamente a la pantalla de detalle de un Pokémon portador salvaje
  const handleSelectHeldByPokemon = useCallback(
    (pokemon: ItemHeldByPokemon): void => {
      setSelectedItem(null);
      router.push({
        pathname: '/pokemon/[id]',
        params: {
          id: String(pokemon.pokemonId),
          name: pokemon.name,
        },
      });
    },
    [router]
  );

  // English: Navigates back to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  return (
    <>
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
        onSelectItem={handleSelectItem}
        onBack={handleBack}
      />

      <ItemDetailModal
        item={selectedItem}
        onClose={handleCloseDetail}
        onSelectPokemon={handleSelectHeldByPokemon}
      />
    </>
  );
};
