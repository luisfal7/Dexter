import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    MAX_SEARCH_RESULTS,
    fetchAllPokemonIndex,
    filterAndRankSearchResults,
} from '../services';
import type { PokemonSearchResult } from '../types';

// English: Public return contract exposed by the Pokémon search facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de búsqueda de Pokémon
export interface UsePokemonSearchReturn {
    results: PokemonSearchResult[];
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook providing cached global Pokémon search with memoized relevance ranking
// Español: Hook fachada de TanStack Query que provee búsqueda global cacheada de Pokémon con ordenamiento memoizado por relevancia
export const usePokemonSearch = (query: string): UsePokemonSearchReturn => {
    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonSearchResult[],
        Error
    >({
        queryKey: [...queryKeys.pokedex, 'search-index'],
        queryFn: fetchAllPokemonIndex,
        staleTime: Infinity,
    });

    // English: Memoize client-side filtering and relevance sorting capped at MAX_SEARCH_RESULTS
    // Español: Memoiza el filtrado en cliente y el ordenamiento por relevancia limitado a MAX_SEARCH_RESULTS
    const results = useMemo<PokemonSearchResult[]>(() => {
        if (!data || data.length === 0) {
            return [];
        }
        return filterAndRankSearchResults(data, query, MAX_SEARCH_RESULTS);
    }, [data, query]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        results,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
