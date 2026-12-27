import { formatPokemonFormName, getOfficialArtworkUrl } from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type {
    TopTierGraphQlPokemonDto,
    TopTierGraphQlStatDto,
    TopTierPokemonDetailDto,
    TopTierStatDto,
} from '../types/topTier.dto';
import type {
    TopTierBaseStats,
    TopTierPokemon,
    TopTierSortOrder,
    TopTierStatMetric,
} from '../types/topTier.types';

// English: Canonical set of 18 elemental Pokémon types used to validate raw type names
// Español: Conjunto canónico de los 18 tipos elementales Pokémon usado para validar nombres de tipos crudos
const CANONICAL_POKEMON_TYPES: readonly PokemonTypeName[] = [
    'normal',
    'fire',
    'water',
    'electric',
    'grass',
    'ice',
    'fighting',
    'poison',
    'ground',
    'flying',
    'psychic',
    'bug',
    'rock',
    'ghost',
    'dragon',
    'steel',
    'dark',
    'fairy',
] as const;

// English: Lookup set for O(1) type guard checks without unsafe casts
// Español: Conjunto de búsqueda para validaciones O(1) de type guard sin casts inseguros
const CANONICAL_TYPE_SET: ReadonlySet<string> = new Set<string>(CANONICAL_POKEMON_TYPES);

// English: Canonical PokeAPI numeric stat_id mapping (1..6) for GraphQL v1beta2 rows
// Español: Mapeo canónico de stat_id numérico de PokéAPI (1..6) para filas GraphQL v1beta2
const GRAPHQL_STAT_ID_TO_KEY: Readonly<Record<number, keyof TopTierBaseStats>> = {
    1: 'hp',
    2: 'attack',
    3: 'defense',
    4: 'spAtk',
    5: 'spDef',
    6: 'speed',
};

// English: Canonical PokeAPI kebab-case stat slug mapping for REST fallback payloads
// Español: Mapeo canónico de slugs kebab-case de estadísticas de PokéAPI para respaldo REST
const REST_STAT_SLUG_TO_KEY: Readonly<Record<string, keyof TopTierBaseStats>> = {
    hp: 'hp',
    attack: 'attack',
    defense: 'defense',
    'special-attack': 'spAtk',
    'special-defense': 'spDef',
    speed: 'speed',
};

// English: Type guard verifying whether a raw type string is a valid PokemonTypeName
// Español: Type guard que verifica si una cadena de tipo cruda es un PokemonTypeName válido
const isCanonicalPokemonType = (value: string): value is PokemonTypeName => {
    return CANONICAL_TYPE_SET.has(value);
};

// English: Sanitizes a raw base_stat integer into a non-negative finite integer
// Español: Sanea un entero base_stat crudo en un entero finito no negativo
const sanitizeBaseStatValue = (rawValue: number): number => {
    if (!Number.isFinite(rawValue) || rawValue <= 0) {
        return 0;
    }
    return Math.trunc(rawValue);
};

// English: Computes the combined 6-stat total from a structured TopTierBaseStats object
// Español: Calcula la suma total de 6 estadísticas a partir de un objeto TopTierBaseStats
const sumBaseStats = (stats: TopTierBaseStats): number => {
    return (
        stats.hp +
        stats.attack +
        stats.defense +
        stats.spAtk +
        stats.spDef +
        stats.speed
    );
};

// English: Sums all base_stat entries from either GraphQL or REST stat DTOs to produce total base stats
// Español: Suma todas las entradas base_stat de DTOs GraphQL o REST para obtener el total de estadísticas base
export const calculateTotalBaseStats = (
    stats: readonly (TopTierStatDto | TopTierGraphQlStatDto)[]
): number => {
    return stats.reduce(
        (total, statEntry) => total + sanitizeBaseStatValue(statEntry.base_stat),
        0
    );
};

// English: Extracts structured 6-stat TopTierBaseStats from GraphQL pokemonstats rows (stat_id 1..6)
// Español: Extrae TopTierBaseStats estructurado de 6 stats desde filas GraphQL pokemonstats (stat_id 1..6)
const extractGraphQlBaseStats = (
    rows: readonly TopTierGraphQlStatDto[]
): TopTierBaseStats => {
    const mapped: Record<keyof TopTierBaseStats, number> = {
        hp: 0,
        attack: 0,
        defense: 0,
        spAtk: 0,
        spDef: 0,
        speed: 0,
    };

    for (const row of rows) {
        const key = GRAPHQL_STAT_ID_TO_KEY[row.stat_id];
        if (key) {
            mapped[key] = sanitizeBaseStatValue(row.base_stat);
        }
    }

    return mapped;
};

// English: Extracts structured 6-stat TopTierBaseStats from REST /pokemon/{name} stat entries
// Español: Extrae TopTierBaseStats estructurado de 6 stats desde entradas REST /pokemon/{name}
const extractRestBaseStats = (
    rows: readonly TopTierStatDto[]
): TopTierBaseStats => {
    const mapped: Record<keyof TopTierBaseStats, number> = {
        hp: 0,
        attack: 0,
        defense: 0,
        spAtk: 0,
        spDef: 0,
        speed: 0,
    };

    for (const row of rows) {
        const slug = row.stat?.name?.trim().toLowerCase() ?? '';
        const key = REST_STAT_SLUG_TO_KEY[slug];
        if (key) {
            mapped[key] = sanitizeBaseStatValue(row.base_stat);
        }
    }

    return mapped;
};

// English: Adapts a raw PokeAPI GraphQL v1beta2 Pokémon row into a flat multi-stat TopTierPokemon model
// Español: Adapta una fila cruda de PokéAPI GraphQL v1beta2 en un modelo plano multi-stat TopTierPokemon
export const graphQlToTopTierPokemon = (
    dto: TopTierGraphQlPokemonDto
): TopTierPokemon | null => {
    if (!Array.isArray(dto.pokemonstats) || dto.pokemonstats.length === 0) {
        return null;
    }

    const stats = extractGraphQlBaseStats(dto.pokemonstats);
    const totalStats = sumBaseStats(stats);
    if (totalStats <= 0) {
        return null;
    }

    const types: PokemonTypeName[] = [];
    if (Array.isArray(dto.pokemontypes)) {
        for (const slotItem of dto.pokemontypes) {
            const typeName = slotItem.type?.name;
            if (typeName && isCanonicalPokemonType(typeName)) {
                types.push(typeName);
            }
        }
    }

    return {
        id: dto.id,
        name: dto.name,
        displayName: formatPokemonFormName(dto.name),
        imageUrl: getOfficialArtworkUrl(dto.id),
        types,
        totalStats,
        stats,
    };
};

// English: Adapts a full GraphQL catalog list into deduplicated, validated TopTierPokemon domain entries
// Español: Adapta una lista completa del catálogo GraphQL en entradas de dominio TopTierPokemon deduplicadas y validadas
export const adaptGraphQlCatalogToTopTier = (
    rows: readonly TopTierGraphQlPokemonDto[]
): TopTierPokemon[] => {
    const uniqueById = new Map<number, TopTierPokemon>();

    for (const row of rows) {
        if (uniqueById.has(row.id)) {
            continue;
        }

        const adapted = graphQlToTopTierPokemon(row);
        if (adapted !== null) {
            uniqueById.set(adapted.id, adapted);
        }
    }

    return Array.from(uniqueById.values());
};

// English: Adapts a raw PokeAPI REST detail DTO into a multi-stat TopTierPokemon model (used by REST fallback)
// Español: Adapta un DTO crudo de detalle REST en un modelo multi-stat TopTierPokemon (usado en fallback REST)
export const apiToTopTierPokemon = (
    dto: TopTierPokemonDetailDto
): TopTierPokemon => {
    const types: PokemonTypeName[] = [];

    for (const slotItem of dto.types) {
        if (isCanonicalPokemonType(slotItem.type.name)) {
            types.push(slotItem.type.name);
        }
    }

    const stats = extractRestBaseStats(dto.stats);
    const totalStats = sumBaseStats(stats);

    return {
        id: dto.id,
        name: dto.name,
        displayName: formatPokemonFormName(dto.name),
        imageUrl: getOfficialArtworkUrl(dto.id),
        types,
        totalStats,
        stats,
    };
};

// English: Returns the numeric stat value of a TopTierPokemon for any of the 7 supported ranking metrics
// Español: Devuelve el valor numérico de estadística de un TopTierPokemon para cualquiera de las 7 métricas
export const getTopTierStatValue = (
    item: TopTierPokemon,
    metric: TopTierStatMetric
): number => {
    if (metric === 'total') {
        return item.totalStats;
    }
    return item.stats[metric];
};

// English: Returns a new TopTierPokemon list sorted by metric (desc/asc) with tie-breakers totalStats DESC then id ASC
// Español: Devuelve una nueva lista TopTierPokemon ordenada por métrica (desc/asc) desempatando por totalStats DESC e id ASC
export const sortTopTierPokemon = (
    list: readonly TopTierPokemon[],
    metric: TopTierStatMetric,
    sortOrder: TopTierSortOrder
): TopTierPokemon[] => {
    return [...list].sort((first, second) => {
        const firstValue = getTopTierStatValue(first, metric);
        const secondValue = getTopTierStatValue(second, metric);
        const metricDelta =
            sortOrder === 'desc'
                ? secondValue - firstValue
                : firstValue - secondValue;

        if (metricDelta !== 0) {
            return metricDelta;
        }

        const totalDelta = second.totalStats - first.totalStats;
        if (totalDelta !== 0) {
            return totalDelta;
        }

        return first.id - second.id;
    });
};
