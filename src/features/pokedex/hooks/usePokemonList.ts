import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import type { PokemonSummary } from '@/shared/types';
import {
    DEFAULT_POKEMON_TYPE,
    fetchPokemonByGeneration,
    fetchPokemonByType,
} from '../services';
import type { UsePokemonListParams } from '../types';

// English: Public return contract exposed by the Pokémon list facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de lista de Pokémon
export interface UsePokemonListReturn {
    pokemons: PokemonSummary[];
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook that fetches and caches Pokémon filtered by generation or type
// Español: Hook fachada de TanStack Query que obtiene y cachea Pokémon filtrados por generación o tipo
export const usePokemonList = ({
    type,
    generation,
}: UsePokemonListParams): UsePokemonListReturn => {
    const resolvedGeneration =
        generation !== undefined && String(generation).trim().length > 0
            ? generation
            : undefined;
    const resolvedType =
        type !== undefined && type.trim().length > 0 ? type.trim().toLowerCase() : DEFAULT_POKEMON_TYPE;

    const { data, isLoading, isError, error, refetch } = useQuery<PokemonSummary[], Error>({
        queryKey: [
            ...queryKeys.pokedex,
            'list',
            {
                generation: resolvedGeneration ?? null,
                type: resolvedGeneration ? null : resolvedType,
            },
        ],
        queryFn: async (): Promise<PokemonSummary[]> => {
            if (resolvedGeneration !== undefined) {
                return fetchPokemonByGeneration(resolvedGeneration);
            }
            return fetchPokemonByType(resolvedType);
        },
    });

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        pokemons: data ?? [],
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
