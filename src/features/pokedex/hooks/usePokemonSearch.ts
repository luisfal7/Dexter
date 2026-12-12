import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    MAX_SEARCH_RESULTS,
    fetchAllPokemonIndex,
    filterAndRankSearchResults,
} from '../services';
import type { PokemonSearchOutput, PokemonSearchResult } from '../types';

// English: Stable empty search output fallback preventing unnecessary re-renders
// Español: Salida de búsqueda vacía estable de respaldo que evita re-renderizados innecesarios
const EMPTY_SEARCH_OUTPUT: PokemonSearchOutput = {
    items: [],
    totalMatches: 0,
    hasMore: false,
};

// English: Public return contract exposed by the Pokémon search facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de búsqueda de Pokémon
export interface UsePokemonSearchReturn {
    results: PokemonSearchResult[];
    totalMatches: number;
    hasMore: boolean;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook providing cached global Pokémon search with memoized relevance ranking and match metadata
// Español: Hook fachada de TanStack Query que provee búsqueda global cacheada de Pokémon con ordenamiento memoizado y metadatos
export const usePokemonSearch = (
    query: string,
    maxResults: number = MAX_SEARCH_RESULTS
): UsePokemonSearchReturn => {
    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonSearchResult[],
        Error
    >({
        queryKey: [...queryKeys.pokedex, 'search-index'],
        queryFn: fetchAllPokemonIndex,
        staleTime: Infinity,
    });

    // English: Memoize client-side filtering, relevance sorting, and total match metadata
    // Español: Memoiza el filtrado en cliente, ordenamiento por relevancia y metadatos de coincidencias totales
    const searchOutput = useMemo<PokemonSearchOutput>(() => {
        if (!data || data.length === 0) {
            return EMPTY_SEARCH_OUTPUT;
        }
        return filterAndRankSearchResults(data, query, maxResults);
    }, [data, query, maxResults]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        results: searchOutput.items,
        totalMatches: searchOutput.totalMatches,
        hasMore: searchOutput.hasMore,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
