import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { normalizePokeApiLanguage, queryKeys } from '@/shared/api';
import {
    ENCOUNTERS_STALE_TIME_MS,
    fetchPokemonEncounters,
} from '../services';
import type {
    PokemonEncountersResult,
    PokemonEncountersSource,
    PokemonVersionEncounterGroup,
} from '../types';

// English: Default locale used when no language is supplied to the encounters hook
// Español: Idioma predeterminado usado cuando no se proporciona locale al hook de encuentros
const DEFAULT_ENCOUNTERS_LANGUAGE = 'en';

// English: Versioned cache segment isolating on-demand encounter queries per Pokémon ID and app language
// Español: Segmento de caché versionado que aísla consultas bajo demanda de encuentros por ID de Pokémon e idioma
const ENCOUNTERS_QUERY_CACHE_SEGMENT = 'encounters-v1';

// English: Stable empty encounter groups array preventing unnecessary allocations while loading or when empty
// Español: Arreglo vacío estable de grupos de encuentro que evita asignaciones innecesarias durante carga o vacío
export const EMPTY_ENCOUNTER_GROUPS: readonly PokemonVersionEncounterGroup[] = [];

// English: Public return contract exposed by the on-demand Pokémon encounters facade hook
// Español: Contrato de retorno público expuesto por el hook fachada bajo demanda de encuentros Pokémon
export interface UsePokemonEncountersReturn {
    groups: readonly PokemonVersionEncounterGroup[];
    totalEditions: number;
    totalLocations: number;
    source: PokemonEncountersSource | null;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: Strictly lazy TanStack Query facade hook loading wild encounters only when the Encounters tab is active
// Español: Hook fachada estrictamente diferido de TanStack Query que carga encuentros solo al abrir la pestaña Captura
export const usePokemonEncounters = (
    pokemonId: number | undefined,
    language: string = DEFAULT_ENCOUNTERS_LANGUAGE,
    enabled: boolean = true
): UsePokemonEncountersReturn => {
    const numericId =
        typeof pokemonId === 'number' && Number.isFinite(pokemonId) && pokemonId > 0
            ? Math.trunc(pokemonId)
            : 0;
    const normalizedLanguage = normalizePokeApiLanguage(language);
    const isEnabled = enabled && numericId > 0;

    // English: On-demand query cached for 24h; never fires during initial Detail or Quick Preview rendering
    // Español: Consulta bajo demanda cacheada 24h; nunca se dispara al abrir Detalle inicial ni Quick Preview
    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonEncountersResult,
        Error
    >({
        queryKey: [
            ...queryKeys.pokemonDetail,
            ENCOUNTERS_QUERY_CACHE_SEGMENT,
            numericId,
            normalizedLanguage,
        ],
        queryFn: (): Promise<PokemonEncountersResult> =>
            fetchPokemonEncounters(numericId, normalizedLanguage),
        enabled: isEnabled,
        staleTime: ENCOUNTERS_STALE_TIME_MS,
    });

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        if (!isEnabled) {
            return;
        }
        await refetch();
    }, [isEnabled, refetch]);

    const resolvedGroups = isEnabled && data && data.groups.length > 0
        ? data.groups
        : EMPTY_ENCOUNTER_GROUPS;

    return {
        groups: resolvedGroups,
        totalEditions: isEnabled ? (data?.totalEditions ?? 0) : 0,
        totalLocations: isEnabled ? (data?.totalLocations ?? 0) : 0,
        source: isEnabled ? (data?.source ?? null) : null,
        isLoading: isEnabled && isLoading,
        isError: isEnabled && isError,
        error: isEnabled ? (error ?? null) : null,
        refetch: handleRefetch,
    };
};
