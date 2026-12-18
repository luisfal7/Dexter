import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    TOP_TIER_STALE_TIME_MS,
    fetchTopTierCatalog,
    sortTopTierPokemon,
} from '../services';
import type {
    TopTierCatalogResult,
    TopTierPokemon,
    TopTierSortOrder,
} from '../types';

// English: Default sort direction showing highest total base stats first
// Español: Dirección de ordenamiento predeterminada mostrando las estadísticas base totales más altas primero
const DEFAULT_SORT_ORDER: TopTierSortOrder = 'desc';

// English: Public return contract exposed by the Top Tier full-catalog facade hook
// Español: Contrato de retorno público expuesto por el hook fachada del catálogo completo Top Tier
export interface UseTopTierPokemonReturn {
    pokemonList: TopTierPokemon[];
    totalAvailable: number;
    isPartial: boolean;
    sortOrder: TopTierSortOrder;
    toggleSortOrder: () => void;
    isLoading: boolean;
    isRefetching: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade managing the cached full Top Tier catalog and memoized sorting
// Español: Fachada de TanStack Query que gestiona el catálogo completo cacheado de Top Tier y su ordenamiento memoizado
export const useTopTierPokemon = (): UseTopTierPokemonReturn => {
    const [sortOrder, setSortOrder] = useState<TopTierSortOrder>(DEFAULT_SORT_ORDER);

    const {
        data,
        isLoading,
        isRefetching,
        isError,
        error,
        refetch,
    } = useQuery<TopTierCatalogResult, Error>({
        queryKey: [...queryKeys.topTier, 'catalog'],
        queryFn: fetchTopTierCatalog,
        staleTime: TOP_TIER_STALE_TIME_MS,
    });

    // English: Deduplicates catalog entries by Pokémon ID and applies memoized descending/ascending sort
    // Español: Deduplica las entradas del catálogo por ID de Pokémon y aplica ordenamiento descendente/ascendente memoizado
    const pokemonList = useMemo<TopTierPokemon[]>(() => {
        if (!data?.items || data.items.length === 0) {
            return [];
        }

        const uniqueById = new Map<number, TopTierPokemon>();
        for (const item of data.items) {
            if (!uniqueById.has(item.id)) {
                uniqueById.set(item.id, item);
            }
        }

        return sortTopTierPokemon(Array.from(uniqueById.values()), sortOrder);
    }, [data, sortOrder]);

    const totalAvailable = data?.totalCount ?? 0;
    const isPartial = data?.isPartial ?? false;

    // English: Toggles ranking order between descending and ascending total base stats
    // Español: Alterna el orden del ranking entre estadísticas base totales descendentes y ascendentes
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
        sortOrder,
        toggleSortOrder,
        isLoading,
        isRefetching,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
