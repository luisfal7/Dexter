import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import type { PokemonSummary } from '@/shared/types';
import {
    DEFAULT_POKEMON_TYPE,
    adaptSearchIndexToNationalPokedex,
    fetchAllPokemonIndex,
    fetchPokemonByGeneration,
    fetchPokemonByType,
} from '../services';
import type { UsePokemonListParams } from '../types';

// English: Shared cache segment matching usePokemonSearch so National Pokédex reuses the global index with 0 extra HTTP
// Español: Segmento compartido de caché igual a usePokemonSearch para que National Pokédex reutilice el índice sin HTTP extra
const SEARCH_INDEX_CACHE_SEGMENT = 'search-index';

// English: Stable empty list fallback preventing fresh array allocations while loading
// Español: Lista vacía estable de respaldo que evita nuevas asignaciones de arreglo durante la carga
const EMPTY_POKEMON_LIST: PokemonSummary[] = [];

// English: Public return contract exposed by the Pokémon list facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de lista de Pokémon
export interface UsePokemonListReturn {
    pokemons: PokemonSummary[];
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook serving either National Pokédex (#001..last) or generation/type filtered lists
// Español: Hook fachada de TanStack Query que sirve National Pokédex (#001..último) o listas filtradas por generación/tipo
export const usePokemonList = ({
    mode = 'filtered',
    type,
    generation,
}: UsePokemonListParams): UsePokemonListReturn => {
    const isNationalMode = mode === 'national';
    const resolvedGeneration =
        generation !== undefined && String(generation).trim().length > 0
            ? generation
            : undefined;
    const resolvedType =
        type !== undefined && type.trim().length > 0
            ? type.trim().toLowerCase()
            : DEFAULT_POKEMON_TYPE;

    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonSummary[],
        Error
    >({
        queryKey: isNationalMode
            ? [...queryKeys.pokedex, SEARCH_INDEX_CACHE_SEGMENT]
            : [
                  ...queryKeys.pokedex,
                  'list',
                  {
                      generation: resolvedGeneration ?? null,
                      type: resolvedGeneration ? null : resolvedType,
                  },
              ],
        queryFn: async (): Promise<PokemonSummary[]> => {
            if (isNationalMode) {
                return fetchAllPokemonIndex();
            }
            if (resolvedGeneration !== undefined) {
                return fetchPokemonByGeneration(resolvedGeneration);
            }
            return fetchPokemonByType(resolvedType);
        },
        staleTime: isNationalMode ? Infinity : undefined,
    });

    // English: Memoizes National Pokédex projection from the shared global search index without mutating cached data
    // Español: Memoiza la proyección del National Pokédex desde el índice global compartido sin mutar los datos en caché
    const pokemons = useMemo<PokemonSummary[]>(() => {
        if (!data || data.length === 0) {
            return EMPTY_POKEMON_LIST;
        }
        if (isNationalMode) {
            return adaptSearchIndexToNationalPokedex(data);
        }
        return data;
    }, [data, isNationalMode]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        pokemons,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
