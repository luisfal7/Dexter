import {
    calculateStaticTypeMatchups,
    computeDefensiveSolidityScore,
    getTypeEffectivenessMultiplier,
} from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type {
    CompareDefensiveProfile,
    CompareDirectMatchupEdge,
    CompareHeadToHeadSummary,
    CompareLeaderSummary,
    ComparePairAdvantageSide,
    ComparePairHeadToHead,
    ComparePokemonAdvantages,
    ComparePokemonEntry,
    CompareStatRow,
    CompareStatRowKey,
    CompareVerdict,
    CompareVerdictCategory,
} from '../types';

// English: Minimum loaded Pokémon required to compute an objective comparative verdict
// Español: Cantidad mínima de Pokémon cargados requerida para calcular un veredicto comparativo objetivo
const MIN_ENTRIES_FOR_VERDICT = 2;

// English: Exact Pokémon count activating the bidirectional 1v1 STAB head-to-head summary
// Español: Cantidad exacta de Pokémon que activa el resumen bidireccional 1v1 de ventaja STAB
const PAIR_COMPARISON_COUNT = 2;

// English: Minimum STAB multiplier threshold considered a super-effective tactical advantage (2x or 4x)
// Español: Umbral mínimo de multiplicador STAB considerado ventaja táctica supereficaz (2x o 4x)
const SUPER_EFFECTIVE_MULTIPLIER_THRESHOLD = 2;

// English: Default neutral multiplier returned when an attacker has no valid elemental types
// Español: Multiplicador neutral predeterminado devuelto cuando un atacante no tiene tipos elementales válidos
const NEUTRAL_MULTIPLIER = 1;

// English: Canonical ordered list of the 7 rows rendered in the Base Stats & BST comparison section
// Español: Lista canónica ordenada de las 7 filas mostradas en la comparativa de Estadísticas Base y BST
const ORDERED_STAT_ROW_KEYS: readonly CompareStatRowKey[] = [
    'hp',
    'attack',
    'defense',
    'specialAttack',
    'specialDefense',
    'speed',
    'total',
];

// English: Ordered leadership descriptors mapping each verdict criterion to its objective numeric metric
// Español: Descriptores ordenados de liderazgo mapeando cada criterio de veredicto a su métrica numérica objetiva
const VERDICT_CRITERIA: readonly {
    readonly category: CompareVerdictCategory;
    readonly selectMetric: (entry: ComparePokemonEntry) => number;
}[] = [
    {
        category: 'bst',
        selectMetric: (entry): number => entry.totalStats,
    },
    {
        category: 'physicalAttack',
        selectMetric: (entry): number => entry.stats.attack,
    },
    {
        category: 'specialAttack',
        selectMetric: (entry): number => entry.stats.specialAttack,
    },
    {
        category: 'bulk',
        selectMetric: (entry): number => entry.bulkScore,
    },
    {
        category: 'speed',
        selectMetric: (entry): number => entry.stats.speed,
    },
    {
        category: 'typeDefense',
        selectMetric: (entry): number => entry.defensiveSolidityScore,
    },
];

// English: Evaluates a single leadership criterion preserving every tied winner without arbitrary tie-breaking
// Español: Evalúa un criterio de liderazgo preservando a todos los empatados sin desempate arbitrario
const computeLeaderSummary = (
    entries: readonly ComparePokemonEntry[],
    category: CompareVerdictCategory,
    selectMetric: (entry: ComparePokemonEntry) => number
): CompareLeaderSummary => {
    let maxMetric = Number.NEGATIVE_INFINITY;
    let winnerIds: number[] = [];

    for (const entry of entries) {
        const metric = selectMetric(entry);
        if (metric > maxMetric) {
            maxMetric = metric;
            winnerIds = [entry.id];
        } else if (metric === maxMetric) {
            winnerIds.push(entry.id);
        }
    }

    return {
        category,
        value: Number.isFinite(maxMetric) ? maxMetric : 0,
        winnerIds,
        isTie: winnerIds.length > 1,
    };
};

// English: Selects the numeric value for a given base stat key or combined Total (BST)
// Español: Selecciona el valor numérico para una clave de estadística base o el Total (BST) combinado
const selectStatRowValue = (
    entry: ComparePokemonEntry,
    rowKey: CompareStatRowKey
): number => {
    if (rowKey === 'total') {
        return entry.totalStats;
    }
    return entry.stats[rowKey];
};

// English: Computes the objective CompareVerdict (overall BST winner + 6 criteria) with strict multi-way tie support
// Español: Calcula el CompareVerdict objetivo (líder BST + 6 criterios) con soporte estricto de empates múltiples
export const buildCompareVerdict = (
    entries: readonly ComparePokemonEntry[]
): CompareVerdict | null => {
    if (entries.length < MIN_ENTRIES_FOR_VERDICT) {
        return null;
    }

    const leaders: CompareLeaderSummary[] = VERDICT_CRITERIA.map((criterion) =>
        computeLeaderSummary(entries, criterion.category, criterion.selectMetric)
    );

    return {
        overallWinner: leaders[0],
        leaders,
    };
};

// English: Generates all 7 base-stat comparison rows (hp through speed + total) with strict tie highlighting
// Español: Genera las 7 filas comparativas de estadísticas (hp hasta speed + total) con resaltado estricto de empates
export const buildCompareStatRows = (
    entries: readonly ComparePokemonEntry[]
): CompareStatRow[] => {
    if (entries.length === 0) {
        return [];
    }

    return ORDERED_STAT_ROW_KEYS.map((rowKey) => {
        let maxValue = Number.NEGATIVE_INFINITY;
        let winnerIds: number[] = [];

        for (const entry of entries) {
            const value = selectStatRowValue(entry, rowKey);
            if (value > maxValue) {
                maxValue = value;
                winnerIds = [entry.id];
            } else if (value === maxValue) {
                winnerIds.push(entry.id);
            }
        }

        const safeMaxValue = Number.isFinite(maxValue) ? maxValue : 0;

        return {
            key: rowKey,
            maxValue: safeMaxValue,
            winnerIds,
            isTie: winnerIds.length > 1,
            values: entries.map((entry) => {
                const value = selectStatRowValue(entry, rowKey);
                return {
                    pokemonId: entry.id,
                    value,
                    isWinner: value === safeMaxValue,
                };
            }),
        };
    });
};

// English: Builds synchronous defensive type profiles with counts, solidity scores, and tie-aware top defender flags
// Español: Construye perfiles defensivos síncronos con conteos, solidez y banderas de líder defensivo con empates
export const buildCompareDefensiveProfiles = (
    entries: readonly ComparePokemonEntry[]
): CompareDefensiveProfile[] => {
    if (entries.length === 0) {
        return [];
    }

    const rawProfiles = entries.map((entry) => {
        const matchups = calculateStaticTypeMatchups(entry.types);
        const solidityScore = computeDefensiveSolidityScore(matchups);

        return {
            pokemonId: entry.id,
            types: entry.types,
            superWeak: matchups.superWeak,
            weak: matchups.weak,
            resistant: matchups.resistant,
            superResistant: matchups.superResistant,
            immune: matchups.immune,
            superWeakCount: matchups.superWeak.length,
            weakCount: matchups.weak.length,
            totalWeaknessesCount: matchups.superWeak.length + matchups.weak.length,
            resistantCount: matchups.resistant.length,
            superResistantCount: matchups.superResistant.length,
            totalResistancesCount:
                matchups.resistant.length + matchups.superResistant.length,
            immuneCount: matchups.immune.length,
            solidityScore,
        };
    });

    let maxSolidity = Number.NEGATIVE_INFINITY;
    for (const profile of rawProfiles) {
        if (profile.solidityScore > maxSolidity) {
            maxSolidity = profile.solidityScore;
        }
    }

    const topDefenderCount = rawProfiles.filter(
        (profile) => profile.solidityScore === maxSolidity
    ).length;
    const isTopDefenderTie = topDefenderCount > 1;

    return rawProfiles.map((profile) => {
        const isTopDefender = profile.solidityScore === maxSolidity;
        return {
            ...profile,
            isTopDefender,
            isTopDefenderTie: isTopDefender && isTopDefenderTie,
        };
    });
};

// English: Computes the strongest STAB type effectiveness multiplier from one attacker against a defender
// Español: Calcula el multiplicador STAB más fuerte de un Pokémon atacante frente a las defensas de un rival
export const computeBestStabMatchup = (
    attacker: ComparePokemonEntry,
    defender: ComparePokemonEntry
): CompareDirectMatchupEdge => {
    if (attacker.types.length === 0) {
        return {
            attackerId: attacker.id,
            defenderId: defender.id,
            bestAttackingType: null,
            bestMultiplier: NEUTRAL_MULTIPLIER,
        };
    }

    let bestAttackingType: PokemonTypeName = attacker.types[0];
    let bestMultiplier = -1;

    for (const attackingType of attacker.types) {
        const multiplier = getTypeEffectivenessMultiplier(
            attackingType,
            defender.types
        );
        if (multiplier > bestMultiplier) {
            bestMultiplier = multiplier;
            bestAttackingType = attackingType;
        }
    }

    return {
        attackerId: attacker.id,
        defenderId: defender.id,
        bestAttackingType,
        bestMultiplier: bestMultiplier >= 0 ? bestMultiplier : NEUTRAL_MULTIPLIER,
    };
};

// English: Builds bidirectional 1v1 STAB matchup summary and 2–5 super-effective advantage lists at 0 ms
// Español: Construye el resumen bidireccional 1v1 STAB y las listas de ventajas supereficaces para 2–5 Pokémon a 0 ms
export const buildCompareHeadToHeadSummary = (
    entries: readonly ComparePokemonEntry[]
): CompareHeadToHeadSummary | null => {
    if (entries.length < MIN_ENTRIES_FOR_VERDICT) {
        return null;
    }

    let pair: ComparePairHeadToHead | null = null;
    if (entries.length === PAIR_COMPARISON_COUNT) {
        const first = entries[0];
        const second = entries[1];
        const firstToSecond = computeBestStabMatchup(first, second);
        const secondToFirst = computeBestStabMatchup(second, first);

        let advantageSide: ComparePairAdvantageSide = 'even';
        let advantagedPokemonId: number | null = null;

        if (firstToSecond.bestMultiplier > secondToFirst.bestMultiplier) {
            advantageSide = 'first';
            advantagedPokemonId = first.id;
        } else if (secondToFirst.bestMultiplier > firstToSecond.bestMultiplier) {
            advantageSide = 'second';
            advantagedPokemonId = second.id;
        }

        pair = {
            firstId: first.id,
            secondId: second.id,
            firstToSecond,
            secondToFirst,
            advantageSide,
            advantagedPokemonId,
        };
    }

    let hasAnySuperEffectiveAdvantage = false;
    const advantagesByPokemon: ComparePokemonAdvantages[] = entries.map((attacker) => {
        const strongAgainst: CompareDirectMatchupEdge[] = [];

        for (const defender of entries) {
            if (defender.id === attacker.id) {
                continue;
            }

            const edge = computeBestStabMatchup(attacker, defender);
            if (edge.bestMultiplier >= SUPER_EFFECTIVE_MULTIPLIER_THRESHOLD) {
                strongAgainst.push(edge);
            }
        }

        strongAgainst.sort((firstEdge, secondEdge) => {
            if (firstEdge.bestMultiplier !== secondEdge.bestMultiplier) {
                return secondEdge.bestMultiplier - firstEdge.bestMultiplier;
            }
            return firstEdge.defenderId - secondEdge.defenderId;
        });

        if (strongAgainst.length > 0) {
            hasAnySuperEffectiveAdvantage = true;
        }

        return {
            attackerId: attacker.id,
            strongAgainst,
        };
    });

    return {
        pair,
        advantagesByPokemon,
        hasAnySuperEffectiveAdvantage,
    };
};
