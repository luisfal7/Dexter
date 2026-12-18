import { getOfficialArtworkUrl } from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type {
    TopTierGraphQlPokemonDto,
    TopTierGraphQlStatDto,
    TopTierPokemonDetailDto,
    TopTierStatDto,
} from '../types/topTier.dto';
import type {
    TopTierPokemon,
    TopTierSortOrder,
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

// English: Type guard verifying whether a raw type string is a valid PokemonTypeName
// Español: Type guard que verifica si una cadena de tipo cruda es un PokemonTypeName válido
const isCanonicalPokemonType = (value: string): value is PokemonTypeName => {
    return CANONICAL_TYPE_SET.has(value);
};

// English: Sums all base_stat entries from either GraphQL or REST stat DTOs to produce total base stats
// Español: Suma todas las entradas base_stat de DTOs GraphQL o REST para obtener el total de estadísticas base
export const calculateTotalBaseStats = (
    stats: readonly (TopTierStatDto | TopTierGraphQlStatDto)[]
): number => {
    return stats.reduce((total, statEntry) => total + statEntry.base_stat, 0);
};

// English: Adapts a raw PokeAPI GraphQL v1beta2 Pokémon row into a flat camelCase TopTierPokemon model
// Español: Adapta una fila cruda de PokéAPI GraphQL v1beta2 en un modelo plano TopTierPokemon en camelCase
export const graphQlToTopTierPokemon = (
    dto: TopTierGraphQlPokemonDto
): TopTierPokemon | null => {
    if (!Array.isArray(dto.pokemonstats) || dto.pokemonstats.length === 0) {
        return null;
    }

    const totalStats = calculateTotalBaseStats(dto.pokemonstats);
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
        imageUrl: getOfficialArtworkUrl(dto.id),
        types,
        totalStats,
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

// English: Adapts a raw PokeAPI REST detail DTO into a flat camelCase TopTierPokemon model (used by REST fallback)
// Español: Adapta un DTO crudo de detalle REST de PokéAPI en un modelo plano TopTierPokemon en camelCase (usado en fallback REST)
export const apiToTopTierPokemon = (
    dto: TopTierPokemonDetailDto
): TopTierPokemon => {
    const types: PokemonTypeName[] = [];

    for (const slotItem of dto.types) {
        if (isCanonicalPokemonType(slotItem.type.name)) {
            types.push(slotItem.type.name);
        }
    }

    return {
        id: dto.id,
        name: dto.name,
        imageUrl: getOfficialArtworkUrl(dto.id),
        types,
        totalStats: calculateTotalBaseStats(dto.stats),
    };
};

// English: Returns a new TopTierPokemon list sorted by totalStats with deterministic ID tie-breaking
// Español: Devuelve una nueva lista TopTierPokemon ordenada por totalStats con desempate determinista por ID
export const sortTopTierPokemon = (
    list: readonly TopTierPokemon[],
    sortOrder: TopTierSortOrder
): TopTierPokemon[] => {
    return [...list].sort((first, second) => {
        const statsDelta =
            sortOrder === 'desc'
                ? second.totalStats - first.totalStats
                : first.totalStats - second.totalStats;

        if (statsDelta !== 0) {
            return statsDelta;
        }

        return first.id - second.id;
    });
};
