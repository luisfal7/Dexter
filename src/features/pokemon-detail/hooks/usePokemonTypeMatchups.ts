import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import {
    createEmptyTypeMatchups,
    fetchPokemonTypeMatchups,
} from '../services';
import type { TypeMatchupGroups } from '../types';

// English: Stable empty matchups fallback preventing new object allocations during loading states
// Español: Respaldo estable de enfrentamientos vacíos que evita nuevas asignaciones de objetos durante la carga
const EMPTY_TYPE_MATCHUPS: TypeMatchupGroups = createEmptyTypeMatchups();

// English: Public return contract exposed by the Pokémon defensive type matchups facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de enfrentamientos defensivos de tipos
export interface UsePokemonTypeMatchupsReturn {
    matchups: TypeMatchupGroups;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook computing and caching defensive type effectiveness buckets
// Español: Hook fachada de TanStack Query que calcula y cachea los grupos de efectividad defensiva de tipos
export const usePokemonTypeMatchups = (
    types: readonly PokemonTypeName[] | undefined
): UsePokemonTypeMatchupsReturn => {
    // English: Deduplicate and sort types to share identical cache keys across dual-type combinations
    // Español: Deduplica y ordena los tipos para compartir claves de caché idénticas en combinaciones de doble tipo
    const normalizedTypes = useMemo<PokemonTypeName[]>(() => {
        if (!types || types.length === 0) {
            return [];
        }
        return Array.from(new Set<PokemonTypeName>(types)).sort();
    }, [types]);

    const { data, isLoading, isError, error, refetch } = useQuery<
        TypeMatchupGroups,
        Error
    >({
        queryKey: [...queryKeys.pokemonDetail, 'matchups', ...normalizedTypes],
        queryFn: (): Promise<TypeMatchupGroups> =>
            fetchPokemonTypeMatchups(normalizedTypes),
        enabled: normalizedTypes.length > 0,
        staleTime: Infinity,
    });

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        matchups: data ?? EMPTY_TYPE_MATCHUPS,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
