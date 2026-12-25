import { pokeApiClient, pokeApiGraphQlClient } from '@/shared/api';
import {
    ORDERED_JUDGE_STAT_KEYS,
    type DeducedStatIvRange,
    type JudgeStatInput,
    type JudgeStatKey,
    type JudgeStatsInputMap,
    type NatureStatModifier,
    type PokemonBaseStatsMap,
    type PokemonEvMap,
    type PokemonObservedStatsMap,
    type ReverseStatCalcInput,
    type ReverseStatCalcResult,
} from '../types/statsJudge.types';
import { getNatureModifierForStat } from './pokemonNatures.constants';
import {
    MAX_SINGLE_IV,
    MIN_SINGLE_IV,
    clampIvValue,
    evaluateStatsJudge,
} from './statsJudge.engine';

// English: National Dex ID and fixed HP value for Shedinja's unique 1-HP mechanic
// Español: ID de la Pokédex Nacional y PS fijo para la mecánica única de 1 PS de Shedinja
export const SHEDINJA_POKEMON_ID = 292;
export const SHEDINJA_FIXED_HP = 1;

// English: Official Pokémon level and Effort Value (EV) bounds
// Español: Límites oficiales de Nivel y Puntos de Esfuerzo (EVs) de Pokémon
export const MIN_POKEMON_LEVEL = 1;
export const MAX_POKEMON_LEVEL = 100;
export const DEFAULT_CALCULATOR_LEVEL = 50;
export const MIN_SINGLE_EV = 0;
export const MAX_SINGLE_EV = 252;
export const MAX_TOTAL_EV = 510;

// English: Integer arithmetic factors matching cartridge stat formulas with zero IEEE-754 float drift
// Español: Factores de aritmética entera fieles a las fórmulas de cartucho sin errores de coma flotante
const EV_DIVISOR = 4;
const LEVEL_DIVISOR = 100;
const HP_LEVEL_BONUS = 10;
const OTHER_STAT_BASE_BONUS = 5;
const BOOSTED_NATURE_NUMERATOR = 11;
const HINDERED_NATURE_NUMERATOR = 9;
const NATURE_DENOMINATOR = 10;

// English: Time constants composing the 24-hour stale window for immutable Pokémon Base Stats
// Español: Constantes de tiempo que componen la ventana de 24 horas para Base Stats inmutables
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
export const BASE_STATS_STALE_TIME_MS =
    HOURS_PER_DAY *
    MINUTES_PER_HOUR *
    SECONDS_PER_MINUTE *
    MILLISECONDS_PER_SECOND;

// English: Complete prebuilt list of all 32 legal IV integers [0..31] reused for Shedinja HP
// Español: Lista preconstruida completa de los 32 enteros legales de IV [0..31] reutilizada para PS de Shedinja
const ALL_POSSIBLE_IVS: readonly number[] = Array.from(
    { length: MAX_SINGLE_IV - MIN_SINGLE_IV + 1 },
    (_unused, index) => MIN_SINGLE_IV + index
);

// English: Stable empty array reused for impossible or empty per-stat deduction entries
// Español: Arreglo vacío estable reutilizado para entradas de deducción vacías o imposibles
const EMPTY_VALID_IVS: readonly number[] = [];

// English: Mapping from PokeAPI kebab-case stat slugs to canonical camelCase JudgeStatKey keys
// Español: Mapeo desde slugs de estadísticas en kebab-case de PokéAPI a claves canónicas JudgeStatKey
const STAT_SLUG_TO_KEY: Readonly<Record<string, JudgeStatKey>> = {
    hp: 'hp',
    attack: 'attack',
    defense: 'defense',
    'special-attack': 'specialAttack',
    'special-defense': 'specialDefense',
    speed: 'speed',
};

// English: Private GraphQL response DTO for minimal Base Stats lookup (~160 bytes)
// Español: DTO privado de respuesta GraphQL para consulta mínima de Base Stats (~160 bytes)
interface BaseStatsGraphQlResponseDto {
    data?: {
        pokemon?: Array<{
            id: number;
            pokemonstats?: Array<{
                base_stat: number;
                stat?: { name?: string };
            }>;
        }>;
    };
    errors?: Array<{ message?: string }>;
}

// English: Private REST fallback DTO matching the stats array of GET /pokemon/{id}
// Español: DTO privado de respaldo REST coincidente con el arreglo stats de GET /pokemon/{id}
interface BaseStatsRestPokemonDto {
    id: number;
    stats?: Array<{
        base_stat: number;
        stat?: { name?: string };
    }>;
}

// English: Structural snapshot matching detail-v7 cached payloads for zero-coupling Base Stats hydration
// Español: Instantánea estructural compatible con entradas detail-v7 para hidratación de Base Stats sin acoplamiento
export interface CachedDetailBaseStatsSnapshot {
    readonly id?: number;
    readonly stats?: readonly {
        readonly key: JudgeStatKey;
        readonly value: number;
    }[];
}

// English: Structural snapshot matching compare entry-v1 cached payloads for zero-coupling Base Stats hydration
// Español: Instantánea estructural compatible con entradas compare entry-v1 para hidratación de Base Stats
export interface CachedCompareBaseStatsSnapshot {
    readonly id?: number;
    readonly stats?: Readonly<Record<JudgeStatKey, number>>;
}

// English: Minimal GraphQL v1beta2 query fetching only the 6 Base Stats for a single Pokémon ID
// Español: Consulta mínima GraphQL v1beta2 que obtiene únicamente las 6 Base Stats de un Pokémon por ID
const POKEMON_BASE_STATS_GRAPHQL_QUERY = `
query PokemonBaseStats($id: Int!) {
  pokemon(where: { id: { _eq: $id } }) {
    id
    pokemonstats {
      base_stat
      stat {
        name
      }
    }
  }
}
`.trim();

// English: Returns true when the given National Dex ID belongs to Shedinja (#292)
// Español: Devuelve true cuando el ID de la Pokédex Nacional corresponde a Shedinja (#292)
export const isShedinjaPokemon = (pokemonId: number): boolean => {
    return Math.trunc(pokemonId) === SHEDINJA_POKEMON_ID;
};

// English: Clamps any numeric level input safely into the valid integer range [1..100]
// Español: Acota de forma segura cualquier entrada numérica de nivel al rango entero válido [1..100]
export const clampPokemonLevel = (rawLevel: number): number => {
    if (!Number.isFinite(rawLevel)) {
        return DEFAULT_CALCULATOR_LEVEL;
    }
    const truncated = Math.trunc(rawLevel);
    if (truncated < MIN_POKEMON_LEVEL) {
        return MIN_POKEMON_LEVEL;
    }
    if (truncated > MAX_POKEMON_LEVEL) {
        return MAX_POKEMON_LEVEL;
    }
    return truncated;
};

// English: Clamps a single EV value safely into the valid integer range [0..252]
// Español: Acota de forma segura un valor individual de EV al rango entero válido [0..252]
export const clampEvValue = (rawEv: number): number => {
    if (!Number.isFinite(rawEv)) {
        return MIN_SINGLE_EV;
    }
    const truncated = Math.trunc(rawEv);
    if (truncated < MIN_SINGLE_EV) {
        return MIN_SINGLE_EV;
    }
    if (truncated > MAX_SINGLE_EV) {
        return MAX_SINGLE_EV;
    }
    return truncated;
};

// English: Creates a clean 0-initialized EV map across all 6 stats
// Español: Crea un mapa limpio de EVs inicializado en 0 para las 6 estadísticas
export const createDefaultEvMap = (): PokemonEvMap => ({
    hp: 0,
    attack: 0,
    defense: 0,
    specialAttack: 0,
    specialDefense: 0,
    speed: 0,
});

// English: Creates a clean empty observed-stats map (all null) across all 6 stats
// Español: Crea un mapa limpio y vacío de estadísticas observadas (todas en null) para las 6 estadísticas
export const createEmptyObservedStatsMap = (): PokemonObservedStatsMap => ({
    hp: null,
    attack: null,
    defense: null,
    specialAttack: null,
    specialDefense: null,
    speed: null,
});

// English: Computes exact cartridge HP in pure integer arithmetic (returns fixed 1 for Shedinja)
// Español: Calcula los PS exactos de cartucho en aritmética entera pura (devuelve 1 fijo para Shedinja)
export const calculateHpStat = (
    baseStat: number,
    iv: number,
    ev: number,
    level: number,
    isShedinja: boolean = false
): number => {
    if (isShedinja) {
        return SHEDINJA_FIXED_HP;
    }

    const safeBase = Math.max(1, Math.trunc(baseStat));
    const safeIv = clampIvValue(iv);
    const safeEv = clampEvValue(ev);
    const safeLevel = clampPokemonLevel(level);

    return (
        Math.floor(
            ((2 * safeBase + safeIv + Math.floor(safeEv / EV_DIVISOR)) * safeLevel) /
                LEVEL_DIVISOR
        ) +
        safeLevel +
        HP_LEVEL_BONUS
    );
};

// English: Computes any non-HP stat in exact cartridge integer arithmetic without floating-point rounding drift
// Español: Calcula cualquier estadística distinta de PS en aritmética entera exacta sin errores de redondeo flotante
export const calculateOtherStat = (
    baseStat: number,
    iv: number,
    ev: number,
    level: number,
    natureModifier: NatureStatModifier
): number => {
    const safeBase = Math.max(1, Math.trunc(baseStat));
    const safeIv = clampIvValue(iv);
    const safeEv = clampEvValue(ev);
    const safeLevel = clampPokemonLevel(level);

    const preNature =
        Math.floor(
            ((2 * safeBase + safeIv + Math.floor(safeEv / EV_DIVISOR)) * safeLevel) /
                LEVEL_DIVISOR
        ) + OTHER_STAT_BASE_BONUS;

    if (natureModifier === 'boosted') {
        return Math.floor(
            (preNature * BOOSTED_NATURE_NUMERATOR) / NATURE_DENOMINATOR
        );
    }
    if (natureModifier === 'hindered') {
        return Math.floor(
            (preNature * HINDERED_NATURE_NUMERATOR) / NATURE_DENOMINATOR
        );
    }
    return preNature;
};

// English: Deduces exact possible IVs [0..31] for a single stat by exhaustively testing all 32 integer IVs
// Español: Deduce los IVs posibles [0..31] de una estadística probando exhaustivamente los 32 enteros de IV
const deduceSingleStatIv = (
    key: JudgeStatKey,
    baseStat: number,
    ev: number,
    level: number,
    natureModifier: NatureStatModifier,
    observedValue: number | null,
    isShedinja: boolean
): DeducedStatIvRange => {
    const isShedinjaHp = isShedinja && key === 'hp';
    const minPossibleStat =
        key === 'hp'
            ? calculateHpStat(baseStat, MIN_SINGLE_IV, ev, level, isShedinja)
            : calculateOtherStat(baseStat, MIN_SINGLE_IV, ev, level, natureModifier);
    const maxPossibleStat =
        key === 'hp'
            ? calculateHpStat(baseStat, MAX_SINGLE_IV, ev, level, isShedinja)
            : calculateOtherStat(baseStat, MAX_SINGLE_IV, ev, level, natureModifier);

    if (observedValue === null) {
        return {
            key,
            observedValue: null,
            min: null,
            max: null,
            validIvs: EMPTY_VALID_IVS,
            isExact: false,
            isEmpty: true,
            isImpossible: false,
            isShedinjaHp,
            minPossibleStat,
            maxPossibleStat,
        };
    }

    const isValidPositiveInteger =
        Number.isFinite(observedValue) &&
        Number.isInteger(observedValue) &&
        observedValue >= 1;

    if (!isValidPositiveInteger) {
        return {
            key,
            observedValue,
            min: null,
            max: null,
            validIvs: EMPTY_VALID_IVS,
            isExact: false,
            isEmpty: false,
            isImpossible: true,
            isShedinjaHp,
            minPossibleStat,
            maxPossibleStat,
        };
    }

    if (isShedinjaHp) {
        if (observedValue === SHEDINJA_FIXED_HP) {
            return {
                key,
                observedValue,
                min: MIN_SINGLE_IV,
                max: MAX_SINGLE_IV,
                validIvs: ALL_POSSIBLE_IVS,
                isExact: false,
                isEmpty: false,
                isImpossible: false,
                isShedinjaHp: true,
                minPossibleStat: SHEDINJA_FIXED_HP,
                maxPossibleStat: SHEDINJA_FIXED_HP,
            };
        }

        return {
            key,
            observedValue,
            min: null,
            max: null,
            validIvs: EMPTY_VALID_IVS,
            isExact: false,
            isEmpty: false,
            isImpossible: true,
            isShedinjaHp: true,
            minPossibleStat: SHEDINJA_FIXED_HP,
            maxPossibleStat: SHEDINJA_FIXED_HP,
        };
    }

    const validIvs: number[] = [];
    for (let iv = MIN_SINGLE_IV; iv <= MAX_SINGLE_IV; iv += 1) {
        const computed =
            key === 'hp'
                ? calculateHpStat(baseStat, iv, ev, level, false)
                : calculateOtherStat(baseStat, iv, ev, level, natureModifier);

        if (computed === observedValue) {
            validIvs.push(iv);
        }
    }

    const firstIv = validIvs[0];
    const lastIv = validIvs[validIvs.length - 1];

    if (firstIv === undefined || lastIv === undefined) {
        return {
            key,
            observedValue,
            min: null,
            max: null,
            validIvs: EMPTY_VALID_IVS,
            isExact: false,
            isEmpty: false,
            isImpossible: true,
            isShedinjaHp: false,
            minPossibleStat,
            maxPossibleStat,
        };
    }

    return {
        key,
        observedValue,
        min: firstIv,
        max: lastIv,
        validIvs,
        isExact: firstIv === lastIv,
        isEmpty: false,
        isImpossible: false,
        isShedinjaHp: false,
        minPossibleStat,
        maxPossibleStat,
    };
};

// English: Converts a deduced stat IV range into a Track 1 JudgeStatInput (exact or range)
// Español: Convierte un rango deducido de IV en un JudgeStatInput del Track 1 (exacto o rango)
const toJudgeStatInput = (stat: DeducedStatIvRange): JudgeStatInput => {
    const min = stat.min ?? MIN_SINGLE_IV;
    const max = stat.max ?? MAX_SINGLE_IV;
    if (min === max) {
        return { mode: 'exact', value: min };
    }
    return { mode: 'range', min, max };
};

// English: Deduces exact IV ranges across all 6 stats, validates EV/Shedinja rules, and feeds evaluateStatsJudge
// Español: Deduce rangos exactos de IV en las 6 stats, valida reglas de EV/Shedinja y alimenta evaluateStatsJudge
export const deduceIvRangesFromStats = (
    input: ReverseStatCalcInput
): ReverseStatCalcResult => {
    const isShedinja = isShedinjaPokemon(input.pokemonId);
    const level = clampPokemonLevel(input.level);

    let totalEvs = 0;
    let hasInvalidIndividualEv = false;

    for (const key of ORDERED_JUDGE_STAT_KEYS) {
        const rawEv = input.evs[key];
        if (
            !Number.isFinite(rawEv) ||
            !Number.isInteger(rawEv) ||
            rawEv < MIN_SINGLE_EV ||
            rawEv > MAX_SINGLE_EV
        ) {
            hasInvalidIndividualEv = true;
        }
        totalEvs += Math.max(MIN_SINGLE_EV, Number.isFinite(rawEv) ? Math.trunc(rawEv) : 0);
    }

    const isEvTotalExceeded = totalEvs > MAX_TOTAL_EV;

    const hp = deduceSingleStatIv(
        'hp',
        input.baseStats.hp,
        input.evs.hp,
        level,
        'neutral',
        input.observedStats.hp,
        isShedinja
    );
    const attack = deduceSingleStatIv(
        'attack',
        input.baseStats.attack,
        input.evs.attack,
        level,
        getNatureModifierForStat(input.natureId, 'attack'),
        input.observedStats.attack,
        isShedinja
    );
    const defense = deduceSingleStatIv(
        'defense',
        input.baseStats.defense,
        input.evs.defense,
        level,
        getNatureModifierForStat(input.natureId, 'defense'),
        input.observedStats.defense,
        isShedinja
    );
    const specialAttack = deduceSingleStatIv(
        'specialAttack',
        input.baseStats.specialAttack,
        input.evs.specialAttack,
        level,
        getNatureModifierForStat(input.natureId, 'specialAttack'),
        input.observedStats.specialAttack,
        isShedinja
    );
    const specialDefense = deduceSingleStatIv(
        'specialDefense',
        input.baseStats.specialDefense,
        input.evs.specialDefense,
        level,
        getNatureModifierForStat(input.natureId, 'specialDefense'),
        input.observedStats.specialDefense,
        isShedinja
    );
    const speed = deduceSingleStatIv(
        'speed',
        input.baseStats.speed,
        input.evs.speed,
        level,
        getNatureModifierForStat(input.natureId, 'speed'),
        input.observedStats.speed,
        isShedinja
    );

    const stats: Readonly<Record<JudgeStatKey, DeducedStatIvRange>> = {
        hp,
        attack,
        defense,
        specialAttack,
        specialDefense,
        speed,
    };

    const allDeduced = ORDERED_JUDGE_STAT_KEYS.map((key) => stats[key]);
    const isComplete = allDeduced.every((stat) => !stat.isEmpty);
    const hasImpossibleStats = allDeduced.some((stat) => stat.isImpossible);
    const hasShedinjaHpNotice =
        isShedinja && !hp.isEmpty && !hp.isImpossible && hp.isShedinjaHp;

    const canEvaluateVerdict =
        isComplete &&
        !hasImpossibleStats &&
        !isEvTotalExceeded &&
        !hasInvalidIndividualEv;

    if (!canEvaluateVerdict) {
        return {
            stats,
            totalEvs,
            isEvTotalExceeded,
            hasInvalidIndividualEv,
            isComplete,
            hasImpossibleStats,
            hasShedinjaHpNotice,
            canEvaluateVerdict: false,
            judgeInputs: null,
            verdict: null,
        };
    }

    const judgeInputs: JudgeStatsInputMap = {
        hp: toJudgeStatInput(hp),
        attack: toJudgeStatInput(attack),
        defense: toJudgeStatInput(defense),
        specialAttack: toJudgeStatInput(specialAttack),
        specialDefense: toJudgeStatInput(specialDefense),
        speed: toJudgeStatInput(speed),
    };

    return {
        stats,
        totalEvs,
        isEvTotalExceeded,
        hasInvalidIndividualEv,
        isComplete,
        hasImpossibleStats,
        hasShedinjaHpNotice,
        canEvaluateVerdict: true,
        judgeInputs,
        verdict: evaluateStatsJudge(judgeInputs),
    };
};

// English: Validates that a partial stat record contains positive finite values for all 6 Base Stats
// Español: Valida que un registro parcial de stats contenga valores finitos positivos para las 6 Base Stats
const finalizeBaseStatsMap = (
    partial: Partial<Record<JudgeStatKey, number>>
): PokemonBaseStatsMap | null => {
    const hp = partial.hp;
    const attack = partial.attack;
    const defense = partial.defense;
    const specialAttack = partial.specialAttack;
    const specialDefense = partial.specialDefense;
    const speed = partial.speed;

    if (
        typeof hp !== 'number' ||
        typeof attack !== 'number' ||
        typeof defense !== 'number' ||
        typeof specialAttack !== 'number' ||
        typeof specialDefense !== 'number' ||
        typeof speed !== 'number'
    ) {
        return null;
    }

    const values = [hp, attack, defense, specialAttack, specialDefense, speed];
    if (values.some((val) => !Number.isFinite(val) || val <= 0)) {
        return null;
    }

    return {
        hp: Math.trunc(hp),
        attack: Math.trunc(attack),
        defense: Math.trunc(defense),
        specialAttack: Math.trunc(specialAttack),
        specialDefense: Math.trunc(specialDefense),
        speed: Math.trunc(speed),
    };
};

// English: Extracts a PokemonBaseStatsMap from a cached detail-v7 snapshot at 0 ms
// Español: Extrae un PokemonBaseStatsMap desde una instantánea en caché detail-v7 a 0 ms
export const adaptCachedDetailToBaseStats = (
    cachedDetail: CachedDetailBaseStatsSnapshot | undefined
): PokemonBaseStatsMap | null => {
    if (!cachedDetail?.stats || cachedDetail.stats.length === 0) {
        return null;
    }

    const partial: Partial<Record<JudgeStatKey, number>> = {};
    for (const entry of cachedDetail.stats) {
        partial[entry.key] = entry.value;
    }

    return finalizeBaseStatsMap(partial);
};

// English: Extracts a PokemonBaseStatsMap from a cached compare entry-v1 snapshot at 0 ms
// Español: Extrae un PokemonBaseStatsMap desde una instantánea en caché compare entry-v1 a 0 ms
export const adaptCachedCompareToBaseStats = (
    cachedCompare: CachedCompareBaseStatsSnapshot | undefined
): PokemonBaseStatsMap | null => {
    if (!cachedCompare?.stats) {
        return null;
    }
    return finalizeBaseStatsMap(cachedCompare.stats);
};

// English: Converts raw PokeAPI stat rows (GraphQL or REST) into a validated PokemonBaseStatsMap
// Español: Convierte filas crudas de stats de PokéAPI (GraphQL o REST) en un PokemonBaseStatsMap validado
const adaptRawPokeApiStats = (
    rows: readonly { base_stat: number; stat?: { name?: string } }[] | undefined
): PokemonBaseStatsMap | null => {
    if (!rows || rows.length === 0) {
        return null;
    }

    const partial: Partial<Record<JudgeStatKey, number>> = {};
    for (const row of rows) {
        const slug = row.stat?.name?.trim().toLowerCase() ?? '';
        const key = STAT_SLUG_TO_KEY[slug];
        if (key) {
            partial[key] = row.base_stat;
        }
    }

    return finalizeBaseStatsMap(partial);
};

// English: Fetches a Pokémon's 6 Base Stats via minimal GraphQL v1beta2 with transparent REST fallback
// Español: Obtiene las 6 Base Stats de un Pokémon vía GraphQL v1beta2 mínimo con respaldo REST transparente
export const fetchPokemonBaseStats = async (
    pokemonId: number
): Promise<PokemonBaseStatsMap> => {
    const normalizedId = Math.trunc(pokemonId);

    try {
        const graphQlResponse =
            await pokeApiGraphQlClient.post<BaseStatsGraphQlResponseDto>('', {
                query: POKEMON_BASE_STATS_GRAPHQL_QUERY,
                variables: { id: normalizedId },
            });

        const payload = graphQlResponse.data;
        if (!payload?.errors?.length) {
            const firstRow = payload?.data?.pokemon?.[0];
            const adapted = adaptRawPokeApiStats(firstRow?.pokemonstats);
            if (adapted) {
                return adapted;
            }
        }
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[StatsJudge] GraphQL base stats failed for #${normalizedId}, falling back to REST: ${reason}`
            );
        }
    }

    const restResponse = await pokeApiClient.get<BaseStatsRestPokemonDto>(
        `/pokemon/${normalizedId}`
    );
    const adaptedRest = adaptRawPokeApiStats(restResponse.data.stats);
    if (!adaptedRest) {
        throw new Error(`Invalid Base Stats returned for Pokémon #${normalizedId}`);
    }

    return adaptedRest;
};
