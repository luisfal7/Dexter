// English: Internal barrel export for stats-judge pure evaluation engine and presets
// Español: Barrel interno de exportación para el motor puro de evaluación y presets de stats-judge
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
