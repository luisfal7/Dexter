import { useCallback, useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    TOP_TIER_STALE_TIME_MS,
    fetchTopTierPage,
    sortTopTierPokemon,
} from '../services';
import type {
    TopTierPage,
    TopTierPokemon,
    TopTierSortOrder,
} from '../types';

// English: Initial pagination offset for the first Top Tier batch request
// Español: Desplazamiento inicial de paginación para el primer lote de Top Tier
const INITIAL_PAGE_OFFSET = 0;

// English: Default sort direction showing highest total base stats first
// Español: Dirección de ordenamiento predeterminada mostrando las estadísticas base totales más altas primero
const DEFAULT_SORT_ORDER: TopTierSortOrder = 'desc';

// English: Public return contract exposed by the Top Tier ranking facade hook
// Español: Contrato de retorno público expuesto por el hook fachada del ranking Top Tier
export interface UseTopTierPokemonReturn {
    pokemonList: TopTierPokemon[];
    totalAvailable: number;
    sortOrder: TopTierSortOrder;
    toggleSortOrder: () => void;
    isLoading: boolean;
    isFetchingNextPage: boolean;
    hasNextPage: boolean;
    isError: boolean;
    error: Error | null;
    loadMore: () => Promise<void>;
    refetch: () => Promise<void>;
}

// English: TanStack Query infinite-query facade managing paginated Top Tier rankings and memoized sorting
// Español: Fachada de consulta infinita en TanStack Query que gestiona el ranking paginado de Top Tier y su ordenamiento memoizado
export const useTopTierPokemon = (): UseTopTierPokemonReturn => {
    const [sortOrder, setSortOrder] = useState<TopTierSortOrder>(DEFAULT_SORT_ORDER);

    const {
        data,
        isLoading,
        isFetchingNextPage,
        hasNextPage,
        isError,
        error,
        fetchNextPage,
        refetch,
    } = useInfiniteQuery({
        queryKey: [...queryKeys.topTier, 'ranking'],
        queryFn: ({ pageParam }): Promise<TopTierPage> => fetchTopTierPage(pageParam),
        initialPageParam: INITIAL_PAGE_OFFSET,
        getNextPageParam: (lastPage: TopTierPage): number | undefined =>
            lastPage.nextOffset ?? undefined,
        staleTime: TOP_TIER_STALE_TIME_MS,
    });

    // English: Flattens paginated results, deduplicates by Pokémon ID, and applies memoized sorting
    // Español: Aplana los resultados paginados, deduplica por ID de Pokémon y aplica ordenamiento memoizado
    const pokemonList = useMemo<TopTierPokemon[]>(() => {
        if (!data?.pages || data.pages.length === 0) {
            return [];
        }

        const uniqueById = new Map<number, TopTierPokemon>();
        for (const page of data.pages) {
            for (const item of page.items) {
                if (!uniqueById.has(item.id)) {
                    uniqueById.set(item.id, item);
                }
            }
        }

        return sortTopTierPokemon(Array.from(uniqueById.values()), sortOrder);
    }, [data, sortOrder]);

    const totalAvailable = data?.pages[0]?.totalCount ?? 0;

    // English: Toggles ranking order between descending and ascending total base stats
    // Español: Alterna el orden del ranking entre estadísticas base totales descendentes y ascendentes
    const toggleSortOrder = useCallback((): void => {
        setSortOrder((previous) => (previous === 'desc' ? 'asc' : 'desc'));
    }, []);

    // English: Loads the next paginated batch when more Pokémon are available and no fetch is in flight
    // Español: Carga el siguiente lote paginado cuando hay más Pokémon disponibles y no hay una petición en curso
    const loadMore = useCallback(async (): Promise<void> => {
        if (!hasNextPage || isFetchingNextPage) {
            return;
        }
        await fetchNextPage();
    }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        pokemonList,
        totalAvailable,
        sortOrder,
        toggleSortOrder,
        isLoading,
        isFetchingNextPage,
        hasNextPage: Boolean(hasNextPage),
        isError,
        error: error ?? null,
        loadMore,
        refetch: handleRefetch,
    };
};
