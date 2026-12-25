// English: Internal barrel export for stats-judge engines, presets, natures catalog, and reverse IV calculator
// Español: Barrel interno de exportación para los motores, presets, catálogo de naturalezas y calculadora inversa
export {
    BASE_STATS_STALE_TIME_MS,
    DEFAULT_CALCULATOR_LEVEL,
    DEFAULT_REVERSE_BASE_STATS,
    DEFAULT_REVERSE_POKEMON,
    MAX_POKEMON_LEVEL,
    MAX_SINGLE_EV,
    MAX_TOTAL_EV,
    MIN_POKEMON_LEVEL,
    MIN_SINGLE_EV,
    SHEDINJA_FIXED_HP,
    SHEDINJA_POKEMON_ID,
    adaptCachedCompareToBaseStats,
    adaptCachedDetailToBaseStats,
    adaptObservedStatsToConfig,
    buildDefaultObservedStats,
    calculateHpStat,
    calculateOtherStat,
    clampEvValue,
    clampPokemonLevel,
    computeStatBoundsMap,
    createDefaultEvMap,
    createEmptyObservedStatsMap,
    deduceIvRangesFromStats,
    fetchPokemonBaseStats,
    isShedinjaPokemon,
    stepObservedStatValue,
} from './ivReverseCalculator';
export type {
    CachedCompareBaseStatsSnapshot,
    CachedDetailBaseStatsSnapshot,
} from './ivReverseCalculator';
export {
    DEFAULT_POKEMON_NATURE_ID,
    POKEMON_NATURES,
    POKEMON_NATURES_BY_ID,
    getNatureModifierForStat,
} from './pokemonNatures.constants';
export {
    JUDGE_RATING_RANGES,
    MAX_SINGLE_IV,
    MAX_TOTAL_IV,
    MIN_SINGLE_IV,
    clampIvValue,
    evaluateStatsJudge,
    resolvePotentialTier,
    resolveRatingFromExactIv,
} from './statsJudge.engine';
export {
    DEFAULT_JUDGE_STATS_INPUT,
    STATS_JUDGE_PRESETS,
    createDefaultJudgeInputs,
    getPresetJudgeInputs,
} from './statsJudge.presets';
