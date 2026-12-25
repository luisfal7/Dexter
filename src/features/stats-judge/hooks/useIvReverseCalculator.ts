import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    BASE_STATS_STALE_TIME_MS,
    DEFAULT_CALCULATOR_LEVEL,
    DEFAULT_POKEMON_NATURE_ID,
    DEFAULT_REVERSE_BASE_STATS,
    DEFAULT_REVERSE_POKEMON,
    MAX_POKEMON_LEVEL,
    MAX_SINGLE_EV,
    MAX_TOTAL_EV,
    MIN_POKEMON_LEVEL,
    POKEMON_NATURES,
    POKEMON_NATURES_BY_ID,
    SHEDINJA_POKEMON_ID,
    adaptCachedCompareToBaseStats,
    adaptCachedDetailToBaseStats,
    adaptObservedStatsToConfig,
    buildDefaultObservedStats,
    clampEvValue,
    clampPokemonLevel,
    computeStatBoundsMap,
    createDefaultEvMap,
    createEmptyObservedStatsMap,
    deduceIvRangesFromStats,
    fetchPokemonBaseStats,
    stepObservedStatValue,
    type CachedCompareBaseStatsSnapshot,
    type CachedDetailBaseStatsSnapshot,
} from '../services';
import {
    ORDERED_JUDGE_STAT_KEYS,
    type JudgeStatKey,
    type PokemonBaseStatsMap,
    type PokemonEvMap,
    type PokemonNatureId,
    type PokemonObservedStatsMap,
    type PokemonStatBoundsMap,
    type ReverseStatCalcResult,
    type SelectedJudgePokemon,
} from '../types';

// English: Re-exported static catalogs, defaults, and bounds shielding UI from direct service imports
// Español: Re-exportación de catálogos, valores por defecto y límites aislando la UI de importar services
export {
    DEFAULT_REVERSE_BASE_STATS,
    DEFAULT_REVERSE_POKEMON,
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

// English: Module-load timestamp marking static default Pikachu Base Stats fresh within the 24h stale window
// Español: Marca temporal de carga que señala las Base Stats estáticas de Pikachu como vigentes en la ventana de 24h
const INSTANT_BASE_STATS_TIMESTAMP = Date.now();

// English: Public return contract exposed by the "From Stats" reverse IV calculator facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de la calculadora inversa "Desde Stats"
export interface UseIvReverseCalculatorReturn {
    selectedPokemon: SelectedJudgePokemon | null;
    baseStats: PokemonBaseStatsMap | null;
    statBounds: PokemonStatBoundsMap | null;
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
    stepObservedStat: (stat: JudgeStatKey, delta: number) => void;
    commitObservedStat: (stat: JudgeStatKey, value: number | null) => void;
    resetEvs: () => void;
    resetCalculator: () => void;
    refetchBaseStats: () => Promise<void>;
}

// English: Resolves the initial Pokémon defaulting to #25 Pikachu when entering IV Check from Home
// Español: Resuelve el Pokémon inicial usando #25 Pikachu por defecto al abrir IV Check desde Home
const resolveInitialPokemon = (
    initialPokemon?: SelectedJudgePokemon | null
): SelectedJudgePokemon => {
    if (initialPokemon && Number.isFinite(initialPokemon.id) && initialPokemon.id > 0) {
        return {
            id: Math.trunc(initialPokemon.id),
            name: initialPokemon.name.trim() || DEFAULT_REVERSE_POKEMON.name,
            imageUrl: initialPokemon.imageUrl,
        };
    }
    return DEFAULT_REVERSE_POKEMON;
};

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

// English: Resolves instant 0 ms Base Stats from TanStack Query caches or static default Pikachu stats
// Español: Resuelve Base Stats a 0 ms desde cachés de TanStack Query o las stats estáticas de Pikachu por defecto
const resolveInstantBaseStats = (
    queryClient: QueryClient,
    pokemonId: number
): PokemonBaseStatsMap | null => {
    const cached = readCachedBaseStats(queryClient, pokemonId);
    if (cached) {
        return cached;
    }
    if (Math.trunc(pokemonId) === DEFAULT_REVERSE_POKEMON.id) {
        return DEFAULT_REVERSE_BASE_STATS;
    }
    return null;
};

// English: Facade hook orchestrating 0 ms default startup, auto-adapting stats, bounded steppers, and IV deduction
// Español: Hook fachada que orquesta arranque a 0 ms, adaptación automática de stats, steppers acotados y deducción IV
export const useIvReverseCalculator = (
    initialPokemon?: SelectedJudgePokemon | null
): UseIvReverseCalculatorReturn => {
    const queryClient = useQueryClient();

    const initialResolvedPokemon = resolveInitialPokemon(initialPokemon);
    const initialInstantBaseStats = resolveInstantBaseStats(
        queryClient,
        initialResolvedPokemon.id
    );

    const [selectedPokemon, setSelectedPokemon] =
        useState<SelectedJudgePokemon>(() => initialResolvedPokemon);
    const [level, setLevelState] = useState<number>(DEFAULT_CALCULATOR_LEVEL);
    const [natureId, setNatureId] = useState<PokemonNatureId>(
        DEFAULT_POKEMON_NATURE_ID
    );
    const [evs, setEvs] = useState<PokemonEvMap>(createDefaultEvMap);
    const [observedStats, setObservedStats] = useState<PokemonObservedStatsMap>(() => {
        if (initialInstantBaseStats) {
            return buildDefaultObservedStats(
                initialResolvedPokemon.id,
                initialInstantBaseStats,
                DEFAULT_CALCULATOR_LEVEL,
                DEFAULT_POKEMON_NATURE_ID,
                createDefaultEvMap()
            );
        }
        return createEmptyObservedStatsMap();
    });

    // English: Tracks which Pokémon ID already received default prefilled stats and remembers last valid manual values
    // Español: Registra qué ID de Pokémon ya recibió prellenado por defecto y recuerda últimos valores válidos
    const hydratedPokemonIdRef = useRef<number | null>(
        initialInstantBaseStats ? initialResolvedPokemon.id : null
    );
    const lastValidObservedRef = useRef<PokemonObservedStatsMap>(observedStats);

    // English: Syncs localized route name updates for the active Pokémon without ever wiping user inputs
    // Español: Sincroniza cambios de nombre localizado desde ruta sin borrar jamás los datos ingresados
    useEffect(() => {
        if (!initialPokemon || !Number.isFinite(initialPokemon.id) || initialPokemon.id <= 0) {
            return;
        }

        const normalizedInitialId = Math.trunc(initialPokemon.id);
        const trimmedName = initialPokemon.name.trim();

        setSelectedPokemon((current) => {
            if (
                current.id === normalizedInitialId &&
                trimmedName.length > 0 &&
                current.name !== trimmedName
            ) {
                return {
                    ...current,
                    name: trimmedName,
                };
            }
            return current;
        });
    }, [initialPokemon]);

    const selectedPokemonId = selectedPokemon.id;

    // English: Checks detail-v7, compare caches, and static Pikachu stats synchronously for 0 ms hydration
    // Español: Inspecciona cachés detail-v7, compare y stats estáticas de Pikachu síncronamente para hidratar a 0 ms
    const instantBaseStats = useMemo<PokemonBaseStatsMap | null>(() => {
        return resolveInstantBaseStats(queryClient, selectedPokemonId);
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
        queryFn: (): Promise<PokemonBaseStatsMap> =>
            fetchPokemonBaseStats(selectedPokemonId),
        enabled: selectedPokemonId > 0,
        staleTime: BASE_STATS_STALE_TIME_MS,
        initialData: instantBaseStats ?? undefined,
        initialDataUpdatedAt: instantBaseStats
            ? INSTANT_BASE_STATS_TIMESTAMP
            : undefined,
    });

    const baseStats = data ?? instantBaseStats ?? null;

    // English: Prefills valid default observed stats as soon as async Base Stats resolve for an uncached species
    // Español: Prellena estadísticas válidas por defecto apenas llegan las Base Stats de una especie sin caché previa
    useEffect(() => {
        if (!baseStats || hydratedPokemonIdRef.current === selectedPokemonId) {
            return;
        }

        const defaults = buildDefaultObservedStats(
            selectedPokemonId,
            baseStats,
            level,
            natureId,
            evs
        );
        hydratedPokemonIdRef.current = selectedPokemonId;
        lastValidObservedRef.current = defaults;
        setObservedStats(defaults);
    }, [baseStats, evs, level, natureId, selectedPokemonId]);

    // English: Computes exact inclusive valid bounds for all 6 stats powering bounded steppers and range hints
    // Español: Calcula límites válidos inclusivos para las 6 stats alimentando steppers acotados e indicadores de rango
    const statBounds = useMemo<PokemonStatBoundsMap | null>(() => {
        if (!baseStats) {
            return null;
        }
        return computeStatBoundsMap(
            selectedPokemonId,
            baseStats,
            level,
            natureId,
            evs
        );
    }, [baseStats, evs, level, natureId, selectedPokemonId]);

    // English: Memoizes exact integer IV deduction and feeds Track 1's verdict engine when all 6 stats are valid
    // Español: Memoiza la deducción entera exacta de IVs y alimenta el veredicto del Track 1 cuando las 6 stats son válidas
    const result = useMemo<ReverseStatCalcResult | null>(() => {
        if (!baseStats) {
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

    // English: Records every confirmed valid stat value so empty manual edits can restore the last valid number
    // Español: Registra cada valor válido confirmado para restaurar el último número válido si se confirma vacío
    useEffect(() => {
        if (!result) {
            return;
        }

        const updatedValid: Record<JudgeStatKey, number | null> = {
            ...lastValidObservedRef.current,
        };
        let didChange = false;

        for (const key of ORDERED_JUDGE_STAT_KEYS) {
            const currentVal = observedStats[key];
            const statResult = result.stats[key];
            if (currentVal !== null && !statResult.isImpossible && updatedValid[key] !== currentVal) {
                updatedValid[key] = currentVal;
                didChange = true;
            }
        }

        if (didChange) {
            lastValidObservedRef.current = updatedValid;
        }
    }, [observedStats, result]);

    // English: Selects a new Pokémon and immediately pre-fills valid defaults when Base Stats are available
    // Español: Selecciona un nuevo Pokémon y prellena valores válidos de inmediato si sus Base Stats están disponibles
    const selectPokemon = useCallback(
        (pokemon: SelectedJudgePokemon): void => {
            const normalizedId = Math.trunc(pokemon.id);
            if (!Number.isFinite(normalizedId) || normalizedId <= 0) {
                return;
            }

            const isSamePokemon = selectedPokemonId === normalizedId;
            setSelectedPokemon((current) => ({
                id: normalizedId,
                name: pokemon.name.trim() || current.name,
                imageUrl: pokemon.imageUrl ?? current.imageUrl,
            }));

            if (isSamePokemon) {
                return;
            }

            const nextInstantBaseStats = resolveInstantBaseStats(
                queryClient,
                normalizedId
            );
            if (nextInstantBaseStats) {
                const defaults = buildDefaultObservedStats(
                    normalizedId,
                    nextInstantBaseStats,
                    level,
                    natureId,
                    evs
                );
                hydratedPokemonIdRef.current = normalizedId;
                lastValidObservedRef.current = defaults;
                setObservedStats(defaults);
                return;
            }

            hydratedPokemonIdRef.current = null;
            setObservedStats(createEmptyObservedStatsMap());
        },
        [evs, level, natureId, queryClient, selectedPokemonId]
    );

    // English: Updates Pokémon level [1..100] and auto-adapts all 6 stats to prevent sudden impossible errors
    // Español: Actualiza el nivel [1..100] y adapta automáticamente las 6 stats evitando errores imposibles súbitos
    const setLevel = useCallback(
        (rawLevel: number): void => {
            const nextLevel = clampPokemonLevel(rawLevel);
            if (nextLevel === level) {
                return;
            }

            setLevelState(nextLevel);
            if (baseStats) {
                const adapted = adaptObservedStatsToConfig(
                    observedStats,
                    result,
                    selectedPokemonId,
                    baseStats,
                    nextLevel,
                    natureId,
                    evs,
                    selectedPokemonId
                );
                lastValidObservedRef.current = adapted;
                setObservedStats(adapted);
            }
        },
        [baseStats, evs, level, natureId, observedStats, result, selectedPokemonId]
    );

    // English: Updates the active Pokémon Nature and auto-adapts all 6 stats smoothly within new valid ranges
    // Español: Actualiza la Naturaleza activa y adapta suavemente las 6 stats dentro de los nuevos rangos válidos
    const setNature = useCallback(
        (nextNatureId: PokemonNatureId): void => {
            if (nextNatureId === natureId) {
                return;
            }

            setNatureId(nextNatureId);
            if (baseStats) {
                const adapted = adaptObservedStatsToConfig(
                    observedStats,
                    result,
                    selectedPokemonId,
                    baseStats,
                    level,
                    nextNatureId,
                    evs,
                    selectedPokemonId
                );
                lastValidObservedRef.current = adapted;
                setObservedStats(adapted);
            }
        },
        [baseStats, evs, level, natureId, observedStats, result, selectedPokemonId]
    );

    // English: Updates a single stat EV [0..252] and auto-adapts all 6 stats to keep valid proportions
    // Español: Actualiza los EVs de una estadística [0..252] y adapta las 6 stats manteniendo proporciones válidas
    const setStatEv = useCallback(
        (stat: JudgeStatKey, rawEv: number): void => {
            const safeEv = clampEvValue(rawEv);
            const nextEvs: PokemonEvMap = {
                ...evs,
                [stat]: safeEv,
            };
            setEvs(nextEvs);

            if (baseStats) {
                const adapted = adaptObservedStatsToConfig(
                    observedStats,
                    result,
                    selectedPokemonId,
                    baseStats,
                    level,
                    natureId,
                    nextEvs,
                    selectedPokemonId
                );
                lastValidObservedRef.current = adapted;
                setObservedStats(adapted);
            }
        },
        [baseStats, evs, level, natureId, observedStats, result, selectedPokemonId]
    );

    // English: Direct setter preserved for backwards compatibility with Track 2 consumers
    // Español: Setter directo conservado para retrocompatibilidad con consumidores del Track 2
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

    // English: Steps a stat by delta (+1/-1) clamped strictly inside [minPossibleStat, maxPossibleStat]
    // Español: Ajusta una stat en delta (+1/-1) acotada estrictamente dentro de [minPossibleStat, maxPossibleStat]
    const stepObservedStat = useCallback(
        (stat: JudgeStatKey, delta: number): void => {
            if (!statBounds) {
                return;
            }
            const bounds = statBounds[stat];
            setObservedStats((current) => {
                const nextValue = stepObservedStatValue(current[stat], delta, bounds);
                if (nextValue === current[stat]) {
                    return current;
                }
                const nextObserved: PokemonObservedStatsMap = {
                    ...current,
                    [stat]: nextValue,
                };
                return nextObserved;
            });
        },
        [statBounds]
    );

    // English: Commits a manual stat edit restoring the previous valid value safely if the field was cleared
    // Español: Confirma una edición manual restaurando de forma segura el valor válido previo si quedó vacío
    const commitObservedStat = useCallback(
        (stat: JudgeStatKey, value: number | null): void => {
            if (value === null || !Number.isFinite(value)) {
                setObservedStats((current) => {
                    const restoredValue =
                        lastValidObservedRef.current[stat] ??
                        statBounds?.[stat].maxPossibleStat ??
                        current[stat];
                    if (restoredValue === current[stat]) {
                        return current;
                    }
                    const nextObserved: PokemonObservedStatsMap = {
                        ...current,
                        [stat]: restoredValue,
                    };
                    return nextObserved;
                });
                return;
            }

            const truncated = Math.trunc(value);
            setObservedStats((current) => {
                if (current[stat] === truncated) {
                    return current;
                }
                const nextObserved: PokemonObservedStatsMap = {
                    ...current,
                    [stat]: truncated,
                };
                return nextObserved;
            });
        },
        [statBounds]
    );

    // English: Resets all 6 EVs back to 0 and adapts observed stats smoothly to the 0-EV ranges
    // Español: Restablece los 6 EVs a 0 y adapta suavemente las stats observadas a los rangos sin EVs
    const resetEvs = useCallback((): void => {
        const nextEvs = createDefaultEvMap();
        setEvs(nextEvs);

        if (baseStats) {
            const adapted = adaptObservedStatsToConfig(
                observedStats,
                result,
                selectedPokemonId,
                baseStats,
                level,
                natureId,
                nextEvs,
                selectedPokemonId
            );
            lastValidObservedRef.current = adapted;
            setObservedStats(adapted);
        }
    }, [baseStats, level, natureId, observedStats, result, selectedPokemonId]);

    // English: Resets level, nature, EVs, and observed stats to valid defaults for the active Pokémon
    // Español: Restablece nivel, naturaleza, EVs y stats observadas a valores válidos por defecto del Pokémon activo
    const resetCalculator = useCallback((): void => {
        const defaultEvs = createDefaultEvMap();
        setLevelState(DEFAULT_CALCULATOR_LEVEL);
        setNatureId(DEFAULT_POKEMON_NATURE_ID);
        setEvs(defaultEvs);

        if (baseStats) {
            const defaults = buildDefaultObservedStats(
                selectedPokemonId,
                baseStats,
                DEFAULT_CALCULATOR_LEVEL,
                DEFAULT_POKEMON_NATURE_ID,
                defaultEvs
            );
            lastValidObservedRef.current = defaults;
            setObservedStats(defaults);
        } else {
            setObservedStats(createEmptyObservedStatsMap());
        }
    }, [baseStats, selectedPokemonId]);

    // English: Stable wrapper shielding UI consumers from TanStack Query refetch return types
    // Español: Envoltorio estable que aísla a los consumidores UI de los tipos internos de refetch de TanStack Query
    const refetchBaseStats = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        selectedPokemon,
        baseStats,
        statBounds,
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
        stepObservedStat,
        commitObservedStat,
        resetEvs,
        resetCalculator,
        refetchBaseStats,
    };
};
