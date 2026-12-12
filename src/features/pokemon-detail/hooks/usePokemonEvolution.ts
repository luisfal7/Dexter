import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { fetchPokemonEvolutionPaths } from '../services';
import type { EvolutionStage } from '../types';

// English: Minimum stage count required for an evolution path to represent an actual evolution
// Español: Cantidad mínima de etapas requerida para que una ruta represente una evolución real
const MIN_EVOLUTION_CHAIN_STAGES = 2;

// English: Stable empty array fallback preventing unnecessary re-renders while loading
// Español: Arreglo vacío estable de respaldo que evita re-renderizados innecesarios durante la carga
const EMPTY_EVOLUTION_CHAINS: EvolutionStage[][] = [];

// English: Public return contract exposed by the Pokémon evolution facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de evolución Pokémon
export interface UsePokemonEvolutionReturn {
    chains: EvolutionStage[][];
    hasEvolutions: boolean;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook fetching and caching adapted evolution paths for a Pokémon species
// Español: Hook fachada de TanStack Query que obtiene y cachea las rutas evolutivas adaptadas de una especie Pokémon
export const usePokemonEvolution = (
    evolutionChainUrl: string | null | undefined
): UsePokemonEvolutionReturn => {
    const normalizedUrl = evolutionChainUrl?.trim() ?? '';

    const { data, isLoading, isError, error, refetch } = useQuery<
        EvolutionStage[][],
        Error
    >({
        queryKey: [...queryKeys.pokemonDetail, 'evolution', normalizedUrl],
        queryFn: async (): Promise<EvolutionStage[][]> => {
            if (normalizedUrl.length === 0) {
                return EMPTY_EVOLUTION_CHAINS;
            }
            return fetchPokemonEvolutionPaths(normalizedUrl);
        },
        enabled: normalizedUrl.length > 0,
    });

    const chains = data ?? EMPTY_EVOLUTION_CHAINS;

    // English: Determines whether at least one evolution path contains two or more stages
    // Español: Determina si al menos una ruta evolutiva contiene dos o más etapas
    const hasEvolutions = useMemo<boolean>(() => {
        return chains.some((chain) => chain.length >= MIN_EVOLUTION_CHAIN_STAGES);
    }, [chains]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        chains,
        hasEvolutions,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
