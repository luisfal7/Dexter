import type {
    CompareLeaderSummary,
    ComparePokemonEntry,
    CompareStatRow,
    CompareStatRowKey,
    CompareVerdict,
    CompareVerdictCategory,
} from '../types';

// English: Minimum loaded Pokémon required to compute an objective comparative verdict
// Español: Cantidad mínima de Pokémon cargados requerida para calcular un veredicto comparativo objetivo
const MIN_ENTRIES_FOR_VERDICT = 2;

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
