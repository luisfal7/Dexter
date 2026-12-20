import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { normalizePokeApiLanguage, queryKeys } from '@/shared/api';
import {
    ITEMS_CATALOG_STALE_TIME_MS,
    countItemsByCategory,
    fetchItemsCatalog,
    filterAndSearchItems,
} from '../services';
import type {
    ItemCatalogEntry,
    ItemCategoryCounts,
    ItemCategoryFilter,
    ItemsCatalogResult,
} from '../types';

// English: Default locale used when no language is supplied to the items catalog hook
// Español: Idioma predeterminado usado cuando no se proporciona locale al hook del catálogo de objetos
const DEFAULT_ITEMS_LANGUAGE = 'en';

// English: Default category filter selecting all curated encyclopedia entries
// Español: Filtro de categoría predeterminado que selecciona todas las entradas curadas de la enciclopedia
const DEFAULT_CATEGORY_FILTER: ItemCategoryFilter = 'all';

// English: Versioned cache segment isolating v2 items catalog entries (with TM/HM move name, type, and colored disk sprite)
// Español: Segmento de caché versionado que aísla entradas v2 del catálogo de objetos (con movimiento, tipo y disco de MT/MO)
const ITEMS_CATALOG_QUERY_CACHE_SEGMENT = 'items-catalog-v2';

// English: Stable empty items array preventing unnecessary allocations while the catalog is loading
// Español: Arreglo vacío estable de objetos que evita asignaciones innecesarias mientras carga el catálogo
const EMPTY_ITEMS_LIST: readonly ItemCatalogEntry[] = [];

// English: Stable zero-filled category counts fallback used while the catalog is loading
// Español: Respaldo estable de conteos en cero usado mientras el catálogo está cargando
const EMPTY_CATEGORY_COUNTS: ItemCategoryCounts = {
    all: 0,
    berries: 0,
    pokeballs: 0,
    heldBattle: 0,
    evolution: 0,
    medicine: 0,
    machines: 0,
    other: 0,
};

// English: Public return contract exposed by the Items & Berries catalog facade hook
// Español: Contrato de retorno público expuesto por el hook fachada del catálogo de Objetos y Bayas
export interface UseItemsCatalogReturn {
    items: readonly ItemCatalogEntry[];
    totalCatalogCount: number;
    categoryCounts: ItemCategoryCounts;
    isPartial: boolean;
    isLoading: boolean;
    isRefetching: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook fetching, caching (24h), and filtering the Items & Berries catalog on /items mount
// Español: Hook fachada de TanStack Query que obtiene, cachea (24h) y filtra el catálogo de Objetos al montar /items
export const useItemsCatalog = (
    language: string = DEFAULT_ITEMS_LANGUAGE,
    selectedCategory: ItemCategoryFilter = DEFAULT_CATEGORY_FILTER,
    searchQuery: string = ''
): UseItemsCatalogReturn => {
    const normalizedLanguage = normalizePokeApiLanguage(language);

    const { data, isLoading, isRefetching, isError, error, refetch } = useQuery<
        ItemsCatalogResult,
        Error
    >({
        queryKey: [
            ...queryKeys.items,
            ITEMS_CATALOG_QUERY_CACHE_SEGMENT,
            normalizedLanguage,
        ],
        queryFn: (): Promise<ItemsCatalogResult> =>
            fetchItemsCatalog(normalizedLanguage),
        staleTime: ITEMS_CATALOG_STALE_TIME_MS,
    });

    const catalogItems = data?.items ?? EMPTY_ITEMS_LIST;

    // English: Precompute category counts once per hydrated catalog without re-running on search input
    // Español: Precalcula los conteos por categoría una vez por catálogo hidratado sin recalcular al escribir
    const categoryCounts = useMemo<ItemCategoryCounts>(() => {
        if (catalogItems.length === 0) {
            return EMPTY_CATEGORY_COUNTS;
        }
        return countItemsByCategory(catalogItems);
    }, [catalogItems]);

    // English: Memoize instant accent- and case-insensitive filtered items list (< 1 ms)
    // Español: Memoiza la lista filtrada instantánea sin distinción de acentos ni mayúsculas (< 1 ms)
    const filteredItems = useMemo<readonly ItemCatalogEntry[]>(() => {
        if (catalogItems.length === 0) {
            return EMPTY_ITEMS_LIST;
        }
        return filterAndSearchItems(catalogItems, selectedCategory, searchQuery);
    }, [catalogItems, selectedCategory, searchQuery]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        items: filteredItems,
        totalCatalogCount: data?.totalCount ?? 0,
        categoryCounts,
        isPartial: data?.isPartial ?? false,
        isLoading,
        isRefetching,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
