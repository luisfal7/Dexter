// English: Public barrel export for stats-judge feature facade hooks and read-only Judge catalogs
// Español: Barrel público de exportación para los hooks fachada y catálogos de solo lectura de stats-judge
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
    useIvReverseCalculator,
} from './useIvReverseCalculator';
export type { UseIvReverseCalculatorReturn } from './useIvReverseCalculator';
export {
    JUDGE_RATING_RANGES,
    STATS_JUDGE_PRESETS,
    useStatsJudge,
} from './useStatsJudge';
export type { UseStatsJudgeReturn } from './useStatsJudge';
