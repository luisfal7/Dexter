import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    CANONICAL_POKEMON_TYPES,
    fetchPokemonTypesCatalog,
} from '../services';
import type { PokemonTypeCatalogItem } from '../types';

// English: Precomputed fallback catalog ensuring canonical types are immediately available while hydrating or offline
// Español: Catálogo de respaldo precalculado que asegura disponibilidad inmediata de los tipos canónicos al hidratar o sin conexión
const FALLBACK_POKEMON_TYPES: PokemonTypeCatalogItem[] = CANONICAL_POKEMON_TYPES.map(
    (name) => ({ name })
);

// English: Public return contract exposed by the Pokémon types catalog facade hook
// Español: Contrato de retorno público expuesto por el hook fachada del catálogo de tipos Pokémon
export interface UsePokemonTypesReturn {
    types: PokemonTypeCatalogItem[];
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook returning the canonical catalog of Pokémon elemental types
// Español: Hook fachada de TanStack Query que devuelve el catálogo canónico de tipos elementales Pokémon
export const usePokemonTypes = (): UsePokemonTypesReturn => {
    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonTypeCatalogItem[],
        Error
    >({
        queryKey: [...queryKeys.pokedex, 'types'],
        queryFn: fetchPokemonTypesCatalog,
        staleTime: Infinity,
        placeholderData: FALLBACK_POKEMON_TYPES,
    });

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        types: data && data.length > 0 ? data : FALLBACK_POKEMON_TYPES,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
