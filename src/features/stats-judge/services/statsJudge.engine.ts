import {
    ORDERED_JUDGE_STAT_KEYS,
    type EvaluatedStatRange,
    type JudgeBottleCapPlan,
    type JudgeCompetitiveProfile,
    type JudgePotentialTier,
    type JudgeRatingRangeInfo,
    type JudgeStatInput,
    type JudgeStatKey,
    type JudgeStatRating,
    type JudgeStatsInputMap,
    type StatsJudgeVerdict,
} from '../types/statsJudge.types';

// English: Official IV bounds and maximum combined IV total across all 6 Pokémon stats
// Español: Límites oficiales de IV y suma máxima combinada de IVs en las 6 estadísticas Pokémon
export const MIN_SINGLE_IV = 0;
export const MAX_SINGLE_IV = 31;
export const MAX_TOTAL_IV = MAX_SINGLE_IV * ORDERED_JUDGE_STAT_KEYS.length;

// English: Official Bulbapedia overall potential total thresholds (0..90, 91..120, 121..150, 151..186)
// Español: Umbrales oficiales de Bulbapedia para potencial global (0..90, 91..120, 121..150, 151..186)
const GOOD_POTENTIAL_MIN_TOTAL = 91;
const GREAT_POTENTIAL_MIN_TOTAL = 121;
const AMAZING_POTENTIAL_MIN_TOTAL = 151;

// English: Minimum IV threshold qualifying another stat as strong when detecting strategic 0 IVs
// Español: Umbral mínimo de IV que califica otra estadística como alta al detectar IVs 0 estratégicos
const STRATEGIC_ZERO_SUPPORT_MIN_IV = 26;
const STRATEGIC_ZERO_SPEED_MIN_HIGH_STATS = 3;

// English: Thresholds governing competitive profile diagnosis and Silver vs Gold Bottle Cap recommendations
// Español: Umbrales que rigen el diagnóstico de perfil competitivo y la recomendación de Chapas Plateadas vs Dorada
const MAX_MISSING_STATS_FOR_NEAR_OPTIMAL = 2;
const MIN_PERFECT_STATS_FOR_SOLID_CANDIDATE = 3;
const MAX_OTHER_STATS_FOR_SPECIALIZED_OFFENSE_EXCLUSION = 2;
const MIN_STATS_FOR_GOLD_BOTTLE_CAP = 4;

// English: Official Gen VII-IX Stats Judge rating range table preserving combat vs breeding semantics
// Español: Tabla oficial de rangos del Juez de Estadísticas Gen VII-IX preservando semántica de combate vs crianza
export const JUDGE_RATING_RANGES: Readonly<
    Record<JudgeStatRating, JudgeRatingRangeInfo>
> = {
    noGood: {
        rating: 'noGood',
        naturalMin: 0,
        naturalMax: 0,
        combatMin: 0,
        combatMax: 0,
        isBreedingInheritableMax: false,
        isHyperTrained: false,
    },
    decent: {
        rating: 'decent',
        naturalMin: 1,
        naturalMax: 15,
        combatMin: 1,
        combatMax: 15,
        isBreedingInheritableMax: false,
        isHyperTrained: false,
    },
    prettyGood: {
        rating: 'prettyGood',
        naturalMin: 16,
        naturalMax: 25,
        combatMin: 16,
        combatMax: 25,
        isBreedingInheritableMax: false,
        isHyperTrained: false,
    },
    veryGood: {
        rating: 'veryGood',
        naturalMin: 26,
        naturalMax: 29,
        combatMin: 26,
        combatMax: 29,
        isBreedingInheritableMax: false,
        isHyperTrained: false,
    },
    fantastic: {
        rating: 'fantastic',
        naturalMin: 30,
        naturalMax: 30,
        combatMin: 30,
        combatMax: 30,
        isBreedingInheritableMax: false,
        isHyperTrained: false,
    },
    best: {
        rating: 'best',
        naturalMin: 31,
        naturalMax: 31,
        combatMin: 31,
        combatMax: 31,
        isBreedingInheritableMax: true,
        isHyperTrained: false,
    },
    hyperTrained: {
        rating: 'hyperTrained',
        naturalMin: 0,
        naturalMax: 30,
        combatMin: 31,
        combatMax: 31,
        isBreedingInheritableMax: false,
        isHyperTrained: true,
    },
};

// English: Stat templates defining optimal 5IV Physical, 5IV Special, and 4IV Trick Room cores
// Español: Plantillas de estadísticas que definen núcleos óptimos 5IV Físico, 5IV Especial y 4IV Espacio Raro
const PHYSICAL_CORE_STATS: readonly JudgeStatKey[] = [
    'hp',
    'attack',
    'defense',
    'specialDefense',
    'speed',
] as const;

const SPECIAL_CORE_STATS: readonly JudgeStatKey[] = [
    'hp',
    'defense',
    'specialAttack',
    'specialDefense',
    'speed',
] as const;

const TRICK_ROOM_PHYSICAL_CORE_STATS: readonly JudgeStatKey[] = [
    'hp',
    'attack',
    'defense',
    'specialDefense',
] as const;

const TRICK_ROOM_SPECIAL_CORE_STATS: readonly JudgeStatKey[] = [
    'hp',
    'defense',
    'specialAttack',
    'specialDefense',
] as const;

// English: Clamps any numeric IV input safely into the valid integer range [0..31]
// Español: Acota de forma segura cualquier entrada numérica de IV al rango entero válido [0..31]
export const clampIvValue = (rawValue: number): number => {
    if (!Number.isFinite(rawValue)) {
        return MIN_SINGLE_IV;
    }
    const truncated = Math.trunc(rawValue);
    if (truncated < MIN_SINGLE_IV) {
        return MIN_SINGLE_IV;
    }
    if (truncated > MAX_SINGLE_IV) {
        return MAX_SINGLE_IV;
    }
    return truncated;
};

// English: Maps an exact natural IV integer (0..31) to its official modern Stats Judge rating
// Español: Mapea un entero natural exacto de IV (0..31) a su calificación oficial moderna del Juez
export const resolveRatingFromExactIv = (rawValue: number): JudgeStatRating => {
    const value = clampIvValue(rawValue);
    if (value === 0) {
        return 'noGood';
    }
    if (value <= 15) {
        return 'decent';
    }
    if (value <= 25) {
        return 'prettyGood';
    }
    if (value <= 29) {
        return 'veryGood';
    }
    if (value === 30) {
        return 'fantastic';
    }
    return 'best';
};

// English: Resolves the official Bulbapedia overall potential band from a combined 0..186 IV sum
// Español: Resuelve la banda oficial de Potencial Global de Bulbapedia a partir de una suma combinada 0..186
export const resolvePotentialTier = (totalIv: number): JudgePotentialTier => {
    if (totalIv >= AMAZING_POTENTIAL_MIN_TOTAL) {
        return 'amazing';
    }
    if (totalIv >= GREAT_POTENTIAL_MIN_TOTAL) {
        return 'great';
    }
    if (totalIv >= GOOD_POTENTIAL_MIN_TOTAL) {
        return 'good';
    }
    return 'ok';
};

// English: Converts a raw JudgeStatInput into a normalized EvaluatedStatRange before strategic-zero analysis
// Español: Convierte un JudgeStatInput crudo en un EvaluatedStatRange normalizado previo al análisis de ceros estratégicos
const normalizeSingleStatInput = (
    key: JudgeStatKey,
    input: JudgeStatInput
): EvaluatedStatRange => {
    if (input.mode === 'rating') {
        const rangeInfo = JUDGE_RATING_RANGES[input.rating];
        return {
            key,
            rating: rangeInfo.rating,
            naturalMin: rangeInfo.naturalMin,
            naturalMax: rangeInfo.naturalMax,
            min: rangeInfo.combatMin,
            max: rangeInfo.combatMax,
            combatMin: rangeInfo.combatMin,
            combatMax: rangeInfo.combatMax,
            isExact: rangeInfo.combatMin === rangeInfo.combatMax,
            isMaxCombat:
                rangeInfo.combatMin === MAX_SINGLE_IV &&
                rangeInfo.combatMax === MAX_SINGLE_IV,
            isMaxBreeding: rangeInfo.isBreedingInheritableMax,
            isHyperTrained: rangeInfo.isHyperTrained,
            isZero: rangeInfo.combatMin === 0 && rangeInfo.combatMax === 0,
            isStrategicZero: false,
        };
    }

    if (input.mode === 'exact') {
        const value = clampIvValue(input.value);
        return {
            key,
            rating: resolveRatingFromExactIv(value),
            naturalMin: value,
            naturalMax: value,
            min: value,
            max: value,
            combatMin: value,
            combatMax: value,
            isExact: true,
            isMaxCombat: value === MAX_SINGLE_IV,
            isMaxBreeding: value === MAX_SINGLE_IV,
            isHyperTrained: false,
            isZero: value === 0,
            isStrategicZero: false,
        };
    }

    const first = clampIvValue(input.min);
    const second = clampIvValue(input.max);
    const low = Math.min(first, second);
    const high = Math.max(first, second);
    const isExact = low === high;

    return {
        key,
        rating: isExact ? resolveRatingFromExactIv(low) : null,
        naturalMin: low,
        naturalMax: high,
        min: low,
        max: high,
        combatMin: low,
        combatMax: high,
        isExact,
        isMaxCombat: low === MAX_SINGLE_IV && high === MAX_SINGLE_IV,
        isMaxBreeding: low === MAX_SINGLE_IV && high === MAX_SINGLE_IV,
        isHyperTrained: false,
        isZero: low === 0 && high === 0,
        isStrategicZero: false,
    };
};

// English: Counts how many stats in a core template are not yet at guaranteed 31 combat effectiveness
// Español: Cuenta cuántas estadísticas de un núcleo competitivo aún no alcanzan 31 efectivo garantizado
const countMissingCoreStats = (
    stats: Readonly<Record<JudgeStatKey, EvaluatedStatRange>>,
    coreStats: readonly JudgeStatKey[]
): number => {
    let missing = 0;
    for (const key of coreStats) {
        if (!stats[key].isMaxCombat) {
            missing += 1;
        }
    }
    return missing;
};

// English: Diagnoses the highest-value real Pokémon competitive profile from the evaluated 6-stat map
// Español: Diagnostica el perfil competitivo real de mayor valor a partir del mapa evaluado de 6 estadísticas
const resolveCompetitiveProfile = (
    stats: Readonly<Record<JudgeStatKey, EvaluatedStatRange>>,
    perfectCombatCount: number,
    hyperTrainedCount: number,
    maxTotal: number
): JudgeCompetitiveProfile => {
    if (perfectCombatCount === ORDERED_JUDGE_STAT_KEYS.length) {
        return hyperTrainedCount === 0 ? 'perfect6Iv' : 'perfect6IvBattleOnly';
    }

    const trickRoomPhysicalMissing = countMissingCoreStats(
        stats,
        TRICK_ROOM_PHYSICAL_CORE_STATS
    );
    const trickRoomSpecialMissing = countMissingCoreStats(
        stats,
        TRICK_ROOM_SPECIAL_CORE_STATS
    );

    if (
        stats.speed.isZero &&
        (trickRoomPhysicalMissing === 0 || trickRoomSpecialMissing === 0)
    ) {
        return 'trickRoomOptimal';
    }

    const specialMissing = countMissingCoreStats(stats, SPECIAL_CORE_STATS);
    if (specialMissing === 0 && !stats.attack.isMaxCombat) {
        return stats.attack.isZero
            ? 'competitiveSpecialZeroAtk'
            : 'competitiveSpecial';
    }

    const physicalMissing = countMissingCoreStats(stats, PHYSICAL_CORE_STATS);
    if (physicalMissing === 0 && !stats.specialAttack.isMaxCombat) {
        return 'competitivePhysical';
    }

    const candidateMissingCounts: number[] = [physicalMissing, specialMissing];
    if (stats.speed.isZero) {
        candidateMissingCounts.push(
            trickRoomPhysicalMissing,
            trickRoomSpecialMissing
        );
    }

    const minMissing = Math.min(...candidateMissingCounts);
    if (minMissing >= 1 && minMissing <= MAX_MISSING_STATS_FOR_NEAR_OPTIMAL) {
        return 'nearOptimal';
    }

    if (
        maxTotal >= GREAT_POTENTIAL_MIN_TOTAL ||
        perfectCombatCount >= MIN_PERFECT_STATS_FOR_SOLID_CANDIDATE
    ) {
        return 'solidCandidate';
    }

    return 'needsTraining';
};

// English: Computes prioritized Hyper Training stat order and Bottle Cap plan while protecting strategic 0 IVs
// Español: Calcula el orden prioritario de Entrenamiento Extremo y plan de Chapas protegiendo IVs 0 estratégicos
const resolveBottleCapGuidance = (
    stats: Readonly<Record<JudgeStatKey, EvaluatedStatRange>>,
    hasStrategicZeroSpeed: boolean,
    hasStrategicZeroAttack: boolean
): {
    readonly bottleCapPlan: JudgeBottleCapPlan;
    readonly silverCapsNeeded: number;
    readonly priorityStatsToTrain: readonly JudgeStatKey[];
} => {
    const rawCandidates = ORDERED_JUDGE_STAT_KEYS.filter((key) => {
        const stat = stats[key];
        return !stat.isMaxCombat && !stat.isStrategicZero;
    });

    const isClearPhysicalRole =
        stats.attack.isMaxCombat && !stats.specialAttack.isMaxCombat;
    const isClearSpecialRole =
        stats.specialAttack.isMaxCombat && !stats.attack.isMaxCombat;

    let statsToTrain: JudgeStatKey[] = [...rawCandidates];

    if (isClearPhysicalRole) {
        const remainingWithoutSpA = statsToTrain.filter(
            (key) => key !== 'specialAttack'
        );
        if (
            remainingWithoutSpA.length <=
            MAX_OTHER_STATS_FOR_SPECIALIZED_OFFENSE_EXCLUSION
        ) {
            statsToTrain = remainingWithoutSpA;
        }
    } else if (isClearSpecialRole) {
        const remainingWithoutAtk = statsToTrain.filter((key) => key !== 'attack');
        if (
            remainingWithoutAtk.length <=
            MAX_OTHER_STATS_FOR_SPECIALIZED_OFFENSE_EXCLUSION
        ) {
            statsToTrain = remainingWithoutAtk;
        }
    }

    const preferSpecialOffense =
        hasStrategicZeroAttack ||
        stats.specialAttack.combatMax > stats.attack.combatMax;
    const primaryOffense: JudgeStatKey = preferSpecialOffense
        ? 'specialAttack'
        : 'attack';
    const secondaryOffense: JudgeStatKey = preferSpecialOffense
        ? 'attack'
        : 'specialAttack';

    const trainingPriorityOrder: readonly JudgeStatKey[] = [
        'speed',
        primaryOffense,
        'hp',
        'defense',
        'specialDefense',
        secondaryOffense,
    ];

    const statsToTrainSet = new Set<JudgeStatKey>(statsToTrain);
    const priorityStatsToTrain = trainingPriorityOrder.filter((key) =>
        statsToTrainSet.has(key)
    );

    const silverCapsNeeded = priorityStatsToTrain.length;
    const hasAnyStrategicZero = hasStrategicZeroSpeed || hasStrategicZeroAttack;

    let bottleCapPlan: JudgeBottleCapPlan;
    if (silverCapsNeeded === 0) {
        bottleCapPlan = 'none';
    } else if (silverCapsNeeded < MIN_STATS_FOR_GOLD_BOTTLE_CAP) {
        bottleCapPlan = 'silver';
    } else if (hasAnyStrategicZero) {
        bottleCapPlan = 'silverPreserveZero';
    } else {
        bottleCapPlan = 'gold';
    }

    return {
        bottleCapPlan,
        silverCapsNeeded,
        priorityStatsToTrain,
    };
};

// English: Pure deterministic Stats Judge evaluator synthesizing totals, honest tier ranges, profiles, and Bottle Caps
// Español: Evaluador puro y determinista del Juez de Estadísticas que sintetiza totales, rangos honestos, perfiles y Chapas
export const evaluateStatsJudge = (
    inputs: JudgeStatsInputMap
): StatsJudgeVerdict => {
    const baseStats: Record<JudgeStatKey, EvaluatedStatRange> = {
        hp: normalizeSingleStatInput('hp', inputs.hp),
        attack: normalizeSingleStatInput('attack', inputs.attack),
        defense: normalizeSingleStatInput('defense', inputs.defense),
        specialAttack: normalizeSingleStatInput(
            'specialAttack',
            inputs.specialAttack
        ),
        specialDefense: normalizeSingleStatInput(
            'specialDefense',
            inputs.specialDefense
        ),
        speed: normalizeSingleStatInput('speed', inputs.speed),
    };

    let nonSpeedHighCount = 0;
    for (const key of ORDERED_JUDGE_STAT_KEYS) {
        if (
            key !== 'speed' &&
            baseStats[key].combatMin >= STRATEGIC_ZERO_SUPPORT_MIN_IV
        ) {
            nonSpeedHighCount += 1;
        }
    }

    const hasStrategicZeroSpeed =
        baseStats.speed.isZero &&
        nonSpeedHighCount >= STRATEGIC_ZERO_SPEED_MIN_HIGH_STATS;
    const hasStrategicZeroAttack =
        baseStats.attack.isZero &&
        baseStats.specialAttack.combatMin >= STRATEGIC_ZERO_SUPPORT_MIN_IV;

    const evaluatedStats: Readonly<Record<JudgeStatKey, EvaluatedStatRange>> = {
        hp: baseStats.hp,
        attack: hasStrategicZeroAttack
            ? { ...baseStats.attack, isStrategicZero: true }
            : baseStats.attack,
        defense: baseStats.defense,
        specialAttack: baseStats.specialAttack,
        specialDefense: baseStats.specialDefense,
        speed: hasStrategicZeroSpeed
            ? { ...baseStats.speed, isStrategicZero: true }
            : baseStats.speed,
    };

    let minTotal = 0;
    let maxTotal = 0;
    let perfectCombatCount = 0;
    let perfectBreedingCount = 0;
    let hyperTrainedCount = 0;
    let zeroCount = 0;

    for (const key of ORDERED_JUDGE_STAT_KEYS) {
        const stat = evaluatedStats[key];
        minTotal += stat.combatMin;
        maxTotal += stat.combatMax;
        if (stat.isMaxCombat) {
            perfectCombatCount += 1;
        }
        if (stat.isMaxBreeding) {
            perfectBreedingCount += 1;
        }
        if (stat.isHyperTrained) {
            hyperTrainedCount += 1;
        }
        if (stat.isZero) {
            zeroCount += 1;
        }
    }

    const minTier = resolvePotentialTier(minTotal);
    const maxTier = resolvePotentialTier(maxTotal);
    const minPercent = Math.round((minTotal / MAX_TOTAL_IV) * 100);
    const maxPercent = Math.round((maxTotal / MAX_TOTAL_IV) * 100);

    const profile = resolveCompetitiveProfile(
        evaluatedStats,
        perfectCombatCount,
        hyperTrainedCount,
        maxTotal
    );

    const { bottleCapPlan, silverCapsNeeded, priorityStatsToTrain } =
        resolveBottleCapGuidance(
            evaluatedStats,
            hasStrategicZeroSpeed,
            hasStrategicZeroAttack
        );

    return {
        stats: evaluatedStats,
        minTotal,
        maxTotal,
        isExactTotal: minTotal === maxTotal,
        minPercent,
        maxPercent,
        minTier,
        maxTier,
        isAmbiguousTier: minTier !== maxTier,
        perfectCombatCount,
        perfectBreedingCount,
        hyperTrainedCount,
        zeroCount,
        hasStrategicZeroSpeed,
        hasStrategicZeroAttack,
        hasOptimalZeroAttack: hasStrategicZeroAttack,
        profile,
        bottleCapPlan,
        silverCapsNeeded,
        priorityStatsToTrain,
    };
};
