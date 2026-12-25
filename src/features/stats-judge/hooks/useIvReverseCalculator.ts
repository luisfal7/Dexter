import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    BASE_STATS_STALE_TIME_MS,
    DEFAULT_CALCULATOR_LEVEL,
    DEFAULT_POKEMON_NATURE_ID,
    MAX_POKEMON_LEVEL,
    MAX_SINGLE_EV,
    MAX_TOTAL_EV,
    MIN_POKEMON_LEVEL,
    POKEMON_NATURES,
    POKEMON_NATURES_BY_ID,
    SHEDINJA_POKEMON_ID,
    adaptCachedCompareToBaseStats,
    adaptCachedDetailToBaseStats,
    clampEvValue,
    clampPokemonLevel,
    createDefaultEvMap,
    createEmptyObservedStatsMap,
    deduceIvRangesFromStats,
    fetchPokemonBaseStats,
    type CachedCompareBaseStatsSnapshot,
    type CachedDetailBaseStatsSnapshot,
} from '../services';
import type {
    JudgeStatKey,
    PokemonBaseStatsMap,
    PokemonEvMap,
    PokemonNatureId,
    PokemonObservedStatsMap,
    ReverseStatCalcResult,
    SelectedJudgePokemon,
} from '../types';

// English: Re-exported static catalogs and bounds shielding UI components from direct service imports
// Español: Re-exportación de catálogos estáticos y límites aislando los componentes UI de importar services
export {
    MAX_POKEMON_LEVEL,
    MAX_SINGLE_EV,
    MAX_TOTAL_EV,
    MIN_POKEMON_LEVEL,
    POKEMON_NATURES,
    POKEMON_NATURES_BY_ID,
    SHEDINJA_POKEMON_ID,
};

// English: Existing detail and compare cache segments checked for 0 ms Base Stats hydration
// Español: Segmentos existentes de caché de detalle y comparativa inspeccionados para hidratación a 0 ms
const DETAIL_CACHE_SEGMENT = 'detail-v7';
const COMPARE_ENTRY_CACHE_SEGMENT = 'entry-v1';
const BASE_STATS_CACHE_SEGMENT = 'base-stats-v1';

// English: Public return contract exposed by the "From Stats" reverse IV calculator facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de la calculadora inversa "Desde Stats"
export interface UseIvReverseCalculatorReturn {
    selectedPokemon: SelectedJudgePokemon | null;
    baseStats: PokemonBaseStatsMap | null;
    isLoadingBaseStats: boolean;
    isErrorBaseStats: boolean;
    errorBaseStats: Error | null;
    level: number;
    natureId: PokemonNatureId;
    evs: PokemonEvMap;
    observedStats: PokemonObservedStatsMap;
    result: ReverseStatCalcResult | null;
    selectPokemon: (pokemon: SelectedJudgePokemon) => void;
    setLevel: (level: number) => void;
    setNature: (natureId: PokemonNatureId) => void;
    setStatEv: (stat: JudgeStatKey, ev: number) => void;
    setObservedStat: (stat: JudgeStatKey, value: number | null) => void;
    resetEvs: () => void;
    resetCalculator: () => void;
    refetchBaseStats: () => Promise<void>;
}

// English: Searches existing detail-v7 and compare entry-v1 caches across any locale for 0 ms Base Stats reuse
// Español: Busca en las cachés detail-v7 y compare entry-v1 de cualquier idioma para reutilizar Base Stats a 0 ms
const readCachedBaseStats = (
    queryClient: QueryClient,
    pokemonId: number
): PokemonBaseStatsMap | null => {
    const detailMatches = queryClient.getQueriesData<CachedDetailBaseStatsSnapshot>({
        queryKey: [...queryKeys.pokemonDetail, DETAIL_CACHE_SEGMENT, String(pokemonId)],
    });

    for (const [, cachedDetail] of detailMatches) {
        const adapted = adaptCachedDetailToBaseStats(cachedDetail);
        if (adapted) {
            return adapted;
        }
    }

    const compareMatches =
        queryClient.getQueriesData<CachedCompareBaseStatsSnapshot>({
            queryKey: [...queryKeys.compare, COMPARE_ENTRY_CACHE_SEGMENT, pokemonId],
        });

    for (const [, cachedCompare] of compareMatches) {
        const adapted = adaptCachedCompareToBaseStats(cachedCompare);
        if (adapted) {
            return adapted;
        }
    }

    return null;
};

// English: Facade hook orchestrating 0 ms Base Stats cache reuse, language-stable state, and exact IV deduction
// Español: Hook fachada que orquesta reúso de caché de Base Stats a 0 ms, estado estable ante idioma y deducción exacta
export const useIvReverseCalculator = (
    initialPokemon?: SelectedJudgePokemon | null
): UseIvReverseCalculatorReturn => {
    const queryClient = useQueryClient();

    const [selectedPokemon, setSelectedPokemon] =
        useState<SelectedJudgePokemon | null>(() =>
            initialPokemon && initialPokemon.id > 0 ? initialPokemon : null
        );
    const [level, setLevelState] = useState<number>(DEFAULT_CALCULATOR_LEVEL);
    const [natureId, setNatureId] = useState<PokemonNatureId>(
        DEFAULT_POKEMON_NATURE_ID
    );
    const [evs, setEvs] = useState<PokemonEvMap>(createDefaultEvMap);
    const [observedStats, setObservedStats] = useState<PokemonObservedStatsMap>(
        createEmptyObservedStatsMap
    );

    // English: Syncs initial route Pokémon or localized name updates without ever wiping user-entered values
    // Español: Sincroniza el Pokémon inicial de ruta o cambio de nombre localizado sin borrar jamás los datos ingresados
    useEffect(() => {
        if (!initialPokemon || initialPokemon.id <= 0) {
            return;
        }

        setSelectedPokemon((current) => {
            if (!current) {
                return initialPokemon;
            }
            if (
                current.id === initialPokemon.id &&
                current.name !== initialPokemon.name
            ) {
                return {
                    ...current,
                    name: initialPokemon.name,
                };
            }
            return current;
        });
    }, [initialPokemon]);

    const selectedPokemonId = selectedPokemon?.id ?? null;

    // English: Checks detail-v7 and compare caches synchronously so navigating from a detail screen loads in 0 ms
    // Español: Inspecciona cachés detail-v7 y compare síncronamente para cargar a 0 ms al venir desde la ficha
    const cachedBaseStats = useMemo<PokemonBaseStatsMap | null>(() => {
        if (selectedPokemonId === null || selectedPokemonId <= 0) {
            return null;
        }
        return readCachedBaseStats(queryClient, selectedPokemonId);
    }, [queryClient, selectedPokemonId]);

    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonBaseStatsMap,
        Error
    >({
        queryKey: [
            ...queryKeys.pokemonDetail,
            BASE_STATS_CACHE_SEGMENT,
            selectedPokemonId,
        ],
        queryFn: (): Promise<PokemonBaseStatsMap> => {
            if (selectedPokemonId === null || selectedPokemonId <= 0) {
                return Promise.reject(new Error('No Pokémon selected'));
            }
            return fetchPokemonBaseStats(selectedPokemonId);
        },
        enabled: selectedPokemonId !== null && selectedPokemonId > 0,
        staleTime: BASE_STATS_STALE_TIME_MS,
        initialData: cachedBaseStats ?? undefined,
    });

    const baseStats = data ?? cachedBaseStats ?? null;

    // English: Memoizes exact integer IV deduction and feeds Track 1's verdict engine when all 6 stats are valid
    // Español: Memoiza la deducción entera exacta de IVs y alimenta el veredicto del Track 1 cuando las 6 stats son válidas
    const result = useMemo<ReverseStatCalcResult | null>(() => {
        if (selectedPokemonId === null || !baseStats) {
            return null;
        }

        return deduceIvRangesFromStats({
            pokemonId: selectedPokemonId,
            baseStats,
            level,
            natureId,
            evs,
            observedStats,
        });
    }, [baseStats, evs, level, natureId, observedStats, selectedPokemonId]);

    // English: Selects a new Pokémon and clears stale observed stats from any previous species
    // Español: Selecciona un nuevo Pokémon y limpia las estadísticas observadas previas de otra especie
    const selectPokemon = useCallback(
        (pokemon: SelectedJudgePokemon): void => {
            const normalizedId = Math.trunc(pokemon.id);
            if (normalizedId <= 0) {
                return;
            }

            const isSamePokemon = selectedPokemonId === normalizedId;
            setSelectedPokemon((current) => ({
                id: normalizedId,
                name: pokemon.name.trim() || current?.name || '',
                imageUrl: pokemon.imageUrl ?? current?.imageUrl,
            }));

            if (!isSamePokemon) {
                setObservedStats(createEmptyObservedStatsMap());
            }
        },
        [selectedPokemonId]
    );

    // English: Updates Pokémon level clamped strictly to [1..100]
    // Español: Actualiza el nivel del Pokémon acotado estrictamente a [1..100]
    const setLevel = useCallback((rawLevel: number): void => {
        setLevelState(clampPokemonLevel(rawLevel));
    }, []);

    // English: Updates the active Pokémon Nature without disturbing entered stats or EVs
    // Español: Actualiza la Naturaleza activa del Pokémon sin alterar estadísticas ni EVs ingresados
    const setNature = useCallback((nextNatureId: PokemonNatureId): void => {
        setNatureId(nextNatureId);
    }, []);

    // English: Updates a single stat's EV clamped safely to [0..252]
    // Español: Actualiza los EVs de una estadística acotados de forma segura a [0..252]
    const setStatEv = useCallback((stat: JudgeStatKey, rawEv: number): void => {
        const safeEv = clampEvValue(rawEv);
        setEvs((current) => {
            const nextEvs: PokemonEvMap = {
                ...current,
                [stat]: safeEv,
            };
            return nextEvs;
        });
    }, []);

    // English: Updates a single user-entered observed stat value (or null when cleared)
    // Español: Actualiza un valor individual de estadística observada ingresada (o null al limpiarlo)
    const setObservedStat = useCallback(
        (stat: JudgeStatKey, value: number | null): void => {
            const normalizedValue =
                value === null || !Number.isFinite(value)
                    ? null
                    : Math.trunc(value);
            setObservedStats((current) => {
                const nextObserved: PokemonObservedStatsMap = {
                    ...current,
                    [stat]: normalizedValue,
                };
                return nextObserved;
            });
        },
        []
    );

    // English: Resets all 6 EV inputs back to 0 without clearing entered visible stats
    // Español: Restablece los 6 EVs a 0 sin borrar las estadísticas visibles ingresadas
    const resetEvs = useCallback((): void => {
        setEvs(createDefaultEvMap());
    }, []);

    // English: Resets level, nature, EVs, and observed stats while keeping the currently selected Pokémon
    // Español: Restablece nivel, naturaleza, EVs y estadísticas observadas manteniendo el Pokémon seleccionado
    const resetCalculator = useCallback((): void => {
        setLevelState(DEFAULT_CALCULATOR_LEVEL);
        setNatureId(DEFAULT_POKEMON_NATURE_ID);
        setEvs(createDefaultEvMap());
        setObservedStats(createEmptyObservedStatsMap());
    }, []);

    // English: Stable wrapper shielding UI consumers from TanStack Query refetch return types
    // Español: Envoltorio estable que aísla a los consumidores UI de los tipos internos de refetch de TanStack Query
    const refetchBaseStats = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        selectedPokemon,
        baseStats,
        isLoadingBaseStats: Boolean(isLoading && baseStats === null),
        isErrorBaseStats: Boolean(isError && baseStats === null),
        errorBaseStats: isError && baseStats === null ? (error ?? null) : null,
        level,
        natureId,
        evs,
        observedStats,
        result,
        selectPokemon,
        setLevel,
        setNature,
        setStatEv,
        setObservedStat,
        resetEvs,
        resetCalculator,
        refetchBaseStats,
    };
};
