import { useMemo } from 'react';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { normalizePokeApiLanguage, queryKeys } from '@/shared/api';
import {
    COMPARE_ENTRY_STALE_TIME_MS,
    adaptCachedDetailToCompareEntry,
    buildCompareDefensiveProfiles,
    buildCompareHeadToHeadSummary,
    buildCompareStatRows,
    buildCompareVerdict,
    fetchComparePokemonEntry,
    type CachedPokemonDetailSnapshot,
} from '../services';
import type {
    CompareDefensiveProfile,
    CompareHeadToHeadSummary,
    ComparePokemonEntry,
    ComparePokemonSlotState,
    CompareStatRow,
    CompareVerdict,
} from '../types';
import { MIN_COMPARE_SLOTS, useCompareStore } from './useCompareStore';

// English: Default locale used when no language is supplied to the compare facade hook
// Español: Idioma predeterminado usado cuando no se proporciona locale al hook fachada de comparativa
const DEFAULT_COMPARE_LANGUAGE = 'en';

// English: Versioned cache segment isolating per-Pokémon compare entries per app language
// Español: Segmento de caché versionado que aísla entradas por Pokémon en comparativa por idioma
const COMPARE_ENTRY_QUERY_CACHE_SEGMENT = 'entry-v1';

// English: Existing detail and ability-names cache segments inspected for zero-latency cache reuse
// Español: Segmentos existentes de caché de detalle y nombres de habilidades inspeccionados para reúso a 0 ms
const DETAIL_CACHE_SEGMENT = 'detail-v7';
const ABILITY_NAMES_CACHE_SEGMENT = 'ability-names-v1';

// English: Stable empty fallback arrays preventing unnecessary re-renders across loading and empty states
// Español: Arreglos vacíos estables de respaldo que evitan re-renders innecesarios en carga o vacío
export const EMPTY_COMPARE_SLOTS: readonly ComparePokemonSlotState[] = [];
export const EMPTY_COMPARE_ENTRIES: readonly ComparePokemonEntry[] = [];
export const EMPTY_COMPARE_STAT_ROWS: readonly CompareStatRow[] = [];
export const EMPTY_DEFENSIVE_PROFILES: readonly CompareDefensiveProfile[] = [];

// English: Public return contract exposed by the Compare Pokémon facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de Comparativa de Pokémon
export interface UseComparePokemonReturn {
    slots: readonly ComparePokemonSlotState[];
    readyEntries: readonly ComparePokemonEntry[];
    canCompare: boolean;
    hasLoadingSlots: boolean;
    hasErrorSlots: boolean;
    verdict: CompareVerdict | null;
    statComparisons: readonly CompareStatRow[];
    defensiveProfiles: readonly CompareDefensiveProfile[];
    headToHeadSummary: CompareHeadToHeadSummary | null;
}

// English: Facade hook orchestrating independent per-slot TanStack Query useQueries with detail-v7 cache reuse
// Español: Hook fachada que orquesta consultas useQueries independientes por slot con reúso de caché detail-v7
export const useComparePokemon = (
    language: string = DEFAULT_COMPARE_LANGUAGE
): UseComparePokemonReturn => {
    const queryClient = useQueryClient();
    const normalizedLanguage = normalizePokeApiLanguage(language);
    const selectedPokemon = useCompareStore((state) => state.selectedPokemon);

    // English: Build one isolated query per selected Pokémon ID so adding/replacing never refetches ready slots
    // Español: Construye una consulta aislada por ID elegido para que añadir/reemplazar nunca recargue slots listos
    const queryConfigs = useMemo(() => {
        const cachedAbilityNames = queryClient.getQueryData<
            Readonly<Record<string, string>>
        >([
            ...queryKeys.pokemonDetail,
            ABILITY_NAMES_CACHE_SEGMENT,
            normalizedLanguage,
        ]);

        return selectedPokemon.map((summary) => {
            const detailQueryKey = [
                ...queryKeys.pokemonDetail,
                DETAIL_CACHE_SEGMENT,
                String(summary.id),
                normalizedLanguage,
            ] as const;

            const cachedDetail =
                queryClient.getQueryData<CachedPokemonDetailSnapshot>(detailQueryKey);
            const cachedDetailState = queryClient.getQueryState(detailQueryKey);
            const adaptedCache = adaptCachedDetailToCompareEntry(
                cachedDetail,
                cachedAbilityNames,
                normalizedLanguage
            );

            // English: Use fresh initialData when abilities are localized; use placeholderData if Quick Preview lacked ability names
            // Español: Usa initialData fresca si las habilidades están localizadas; o placeholderData si Quick Preview no las cargó
            const initialData =
                adaptedCache && adaptedCache.hasCompleteLocalizedAbilities
                    ? adaptedCache.entry
                    : undefined;
            const initialDataUpdatedAt =
                initialData !== undefined
                    ? (cachedDetailState?.dataUpdatedAt || Date.now())
                    : undefined;
            const placeholderData =
                adaptedCache && !adaptedCache.hasCompleteLocalizedAbilities
                    ? adaptedCache.entry
                    : undefined;

            return {
                queryKey: [
                    ...queryKeys.compare,
                    COMPARE_ENTRY_QUERY_CACHE_SEGMENT,
                    summary.id,
                    normalizedLanguage,
                ] as const,
                queryFn: (): Promise<ComparePokemonEntry> =>
                    fetchComparePokemonEntry(summary.id, normalizedLanguage),
                staleTime: COMPARE_ENTRY_STALE_TIME_MS,
                initialData,
                initialDataUpdatedAt,
                placeholderData,
            };
        });
    }, [normalizedLanguage, queryClient, selectedPokemon]);

    const queryResults = useQueries({
        queries: queryConfigs,
    });

    // English: Project isolated per-slot loading, error, data, and single-slot retry handlers
    // Español: Proyecta estado aislado de carga, error, datos y reintento individual por cada slot
    const slots = useMemo<readonly ComparePokemonSlotState[]>(() => {
        if (selectedPokemon.length === 0) {
            return EMPTY_COMPARE_SLOTS;
        }

        return selectedPokemon.map((summary, slotIndex) => {
            const result = queryResults[slotIndex];
            const entry = result?.data ?? null;
            const isLoading = Boolean(result?.isLoading && entry === null);
            const isError = Boolean(result?.isError && entry === null);

            return {
                slotIndex,
                summary,
                entry,
                isLoading,
                isError,
                error: isError ? (result?.error ?? null) : null,
                refetchSlot: async (): Promise<void> => {
                    if (result) {
                        await result.refetch();
                    }
                },
            };
        });
    }, [queryResults, selectedPokemon]);

    // English: Collect all loaded entries so 2+ ready slots remain comparable even if another slot failed
    // Español: Reúne todas las entradas listas para comparar 2+ Pokémon incluso si otro slot falló por red
    const readyEntries = useMemo<readonly ComparePokemonEntry[]>(() => {
        const loaded: ComparePokemonEntry[] = [];
        for (const slot of slots) {
            if (slot.entry !== null) {
                loaded.push(slot.entry);
            }
        }
        return loaded.length > 0 ? loaded : EMPTY_COMPARE_ENTRIES;
    }, [slots]);

    const canCompare = readyEntries.length >= MIN_COMPARE_SLOTS;

    const hasLoadingSlots = useMemo<boolean>(() => {
        return slots.some((slot) => slot.isLoading);
    }, [slots]);

    const hasErrorSlots = useMemo<boolean>(() => {
        return slots.some((slot) => slot.isError);
    }, [slots]);

    // English: Memoize objective comparative verdict (BST overall leader + 6 criteria with strict ties)
    // Español: Memoiza el veredicto comparativo objetivo (líder BST + 6 criterios con empates estrictos)
    const verdict = useMemo<CompareVerdict | null>(() => {
        if (!canCompare) {
            return null;
        }
        return buildCompareVerdict(readyEntries);
    }, [canCompare, readyEntries]);

    // English: Memoize the 7 grouped base-stat + Total comparison rows with strict tie highlighting
    // Español: Memoiza las 7 filas agrupadas de estadísticas base + Total con resaltado estricto de empates
    const statComparisons = useMemo<readonly CompareStatRow[]>(() => {
        if (!canCompare) {
            return EMPTY_COMPARE_STAT_ROWS;
        }
        return buildCompareStatRows(readyEntries);
    }, [canCompare, readyEntries]);

    // English: Memoize synchronous defensive type profiles with solidity scores and tie-aware leadership (0 ms)
    // Español: Memoiza perfiles defensivos síncronos por tipo con solidez y liderazgo consciente de empates (0 ms)
    const defensiveProfiles = useMemo<readonly CompareDefensiveProfile[]>(() => {
        if (!canCompare) {
            return EMPTY_DEFENSIVE_PROFILES;
        }
        return buildCompareDefensiveProfiles(readyEntries);
    }, [canCompare, readyEntries]);

    // English: Memoize synchronous 1v1 and 3–5 STAB direct elemental advantage summary (0 ms)
    // Español: Memoiza el resumen síncrono de ventaja elemental directa STAB 1v1 y 3–5 Pokémon (0 ms)
    const headToHeadSummary = useMemo<CompareHeadToHeadSummary | null>(() => {
        if (!canCompare) {
            return null;
        }
        return buildCompareHeadToHeadSummary(readyEntries);
    }, [canCompare, readyEntries]);

    return {
        slots,
        readyEntries,
        canCompare,
        hasLoadingSlots,
        hasErrorSlots,
        verdict,
        statComparisons,
        defensiveProfiles,
        headToHeadSummary,
    };
};
