import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    TOP_TIER_STALE_TIME_MS,
    fetchTopTierCatalog,
    getTopTierStatValue,
    sortTopTierPokemon,
} from '../services';
import type {
    TopTierCatalogResult,
    TopTierPokemon,
    TopTierSortOrder,
    TopTierStatMetric,
} from '../types';

// English: Versioned cache segment invalidating legacy catalog entries lacking individual 6-stat fields
// Español: Segmento de caché versionado que invalida entradas legacy sin los 6 campos de estadísticas individuales
const TOP_TIER_CATALOG_CACHE_SEGMENT = 'catalog-v2';

// English: Default ranking metric and sort direction showing highest total base stats first
// Español: Métrica y dirección de ordenamiento predeterminadas mostrando el mayor total de estadísticas primero
const DEFAULT_STAT_METRIC: TopTierStatMetric = 'total';
const DEFAULT_SORT_ORDER: TopTierSortOrder = 'desc';

// English: Stable empty list fallback preventing new allocations while the catalog loads
// Español: Lista vacía estable de respaldo que evita nuevas asignaciones durante la carga del catálogo
const EMPTY_TOP_TIER_LIST: TopTierPokemon[] = [];

// English: Public return contract exposed by the Top Tier multi-stat full-catalog facade hook
// Español: Contrato de retorno público expuesto por el hook fachada multi-stat del catálogo Top Tier
export interface UseTopTierPokemonReturn {
    pokemonList: TopTierPokemon[];
    totalAvailable: number;
    isPartial: boolean;
    selectedMetric: TopTierStatMetric;
    setSelectedMetric: (metric: TopTierStatMetric) => void;
    getTopTierStatValue: (item: TopTierPokemon, metric: TopTierStatMetric) => number;
    sortOrder: TopTierSortOrder;
    toggleSortOrder: () => void;
    isLoading: boolean;
    isRefetching: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade managing the cached catalog-v2 Top Tier data and memoized multi-stat sorting
// Español: Fachada TanStack Query que gestiona la caché catalog-v2 de Top Tier y ordenamiento multi-stat memoizado
export const useTopTierPokemon = (): UseTopTierPokemonReturn => {
    const [selectedMetric, setSelectedMetricState] =
        useState<TopTierStatMetric>(DEFAULT_STAT_METRIC);
    const [sortOrder, setSortOrder] = useState<TopTierSortOrder>(DEFAULT_SORT_ORDER);

    const {
        data,
        isLoading,
        isRefetching,
        isError,
        error,
        refetch,
    } = useQuery<TopTierCatalogResult, Error>({
        queryKey: [...queryKeys.topTier, TOP_TIER_CATALOG_CACHE_SEGMENT],
        queryFn: fetchTopTierCatalog,
        staleTime: TOP_TIER_STALE_TIME_MS,
    });

    // English: Deduplicates catalog entries once per query payload before multi-stat sorting
    // Español: Deduplica las entradas del catálogo una vez por carga antes del ordenamiento multi-stat
    const uniqueCatalogItems = useMemo<readonly TopTierPokemon[]>(() => {
        if (!data?.items || data.items.length === 0) {
            return EMPTY_TOP_TIER_LIST;
        }

        const uniqueById = new Map<number, TopTierPokemon>();
        for (const item of data.items) {
            if (!uniqueById.has(item.id)) {
                uniqueById.set(item.id, item);
            }
        }

        return Array.from(uniqueById.values());
    }, [data]);

    // English: Applies memoized O(N log N) sorting (< 5 ms) for the active metric and sort direction
    // Español: Aplica ordenamiento memoizado O(N log N) (< 5 ms) para la métrica y dirección activas
    const pokemonList = useMemo<TopTierPokemon[]>(() => {
        if (uniqueCatalogItems.length === 0) {
            return EMPTY_TOP_TIER_LIST;
        }
        return sortTopTierPokemon(uniqueCatalogItems, selectedMetric, sortOrder);
    }, [selectedMetric, sortOrder, uniqueCatalogItems]);

    const totalAvailable = data?.totalCount ?? 0;
    const isPartial = data?.isPartial ?? false;

    // English: Selects the active ranking metric (total, hp, attack, defense, spAtk, spDef, or speed)
    // Español: Selecciona la métrica activa de ranking (total, hp, attack, defense, spAtk, spDef o speed)
    const setSelectedMetric = useCallback((metric: TopTierStatMetric): void => {
        setSelectedMetricState(metric);
    }, []);

    // English: Toggles ranking order between descending (highest first) and ascending (lowest first)
    // Español: Alterna el orden del ranking entre descendente (mayor a menor) y ascendente (menor a mayor)
    const toggleSortOrder = useCallback((): void => {
        setSortOrder((previous) => (previous === 'desc' ? 'asc' : 'desc'));
    }, []);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        pokemonList,
        totalAvailable,
        isPartial,
        selectedMetric,
        setSelectedMetric,
        getTopTierStatValue,
        sortOrder,
        toggleSortOrder,
        isLoading,
        isRefetching,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
