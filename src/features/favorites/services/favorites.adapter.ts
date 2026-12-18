import { getOfficialArtworkUrl } from '@/shared/api';
import type { FavoritePokemon, PokemonTypeName } from '@/shared/types';
import type {
    FavoriteGraphQlPokemonDto,
    FavoriteGraphQlStatDto,
    FavoriteRestPokemonDetailDto,
    FavoriteRestStatDto,
} from '../types/favorites.dto';
import type {
    FavoriteGroupKey,
    FavoriteTypeGroup,
} from '../types/favorites.types';

// English: Fallback group key assigned to legacy favorites whose primary type is not yet known
// Español: Clave de grupo de respaldo asignada a favoritos legacy cuyo tipo primario aún no se conoce
export const UNKNOWN_FAVORITE_GROUP_KEY: FavoriteGroupKey = 'unknown';

// English: Canonical ordered list of the 18 elemental Pokémon types determining stable section order
// Español: Lista canónica ordenada de los 18 tipos elementales Pokémon que determina el orden estable de secciones
export const CANONICAL_POKEMON_TYPES: readonly PokemonTypeName[] = [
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

// English: Lookup set for O(1) validation of canonical elemental type names
// Español: Conjunto de búsqueda para validación O(1) de nombres canónicos de tipos elementales
const CANONICAL_TYPE_SET: ReadonlySet<string> = new Set<string>(CANONICAL_POKEMON_TYPES);

// English: Type guard verifying whether a raw string matches one of the 18 canonical Pokémon types
// Español: Type guard que verifica si una cadena cruda coincide con uno de los 18 tipos canónicos de Pokémon
const isCanonicalPokemonType = (value: string): value is PokemonTypeName => {
    return CANONICAL_TYPE_SET.has(value);
};

// English: Computes the total base stats sum from raw GraphQL or REST stat entries, returning null if empty
// Español: Calcula la suma total de estadísticas base desde entradas crudas GraphQL o REST, devolviendo null si está vacía
const computeTotalStats = (
    stats: readonly (FavoriteGraphQlStatDto | FavoriteRestStatDto)[]
): number | null => {
    if (stats.length === 0) {
        return null;
    }

    const total = stats.reduce((sum, entry) => sum + entry.base_stat, 0);
    return Number.isFinite(total) && total > 0 ? total : null;
};

// English: Returns true when a persisted favorite is missing elemental types or totalStats metadata
// Español: Retorna true cuando a un favorito persistido le faltan metadatos de tipos elementales o totalStats
export const needsFavoriteEnrichment = (pokemon: FavoritePokemon): boolean => {
    return pokemon.types.length === 0 || pokemon.totalStats === null;
};

// English: Adapts a raw PokeAPI GraphQL v1beta2 Pokémon row into a complete FavoritePokemon model
// Español: Adapta una fila cruda de PokéAPI GraphQL v1beta2 en un modelo completo FavoritePokemon
export const graphQlToFavoritePokemon = (
    dto: FavoriteGraphQlPokemonDto
): FavoritePokemon => {
    const types: PokemonTypeName[] = [];
    const seen = new Set<PokemonTypeName>();

    if (Array.isArray(dto.pokemontypes)) {
        for (const slotItem of dto.pokemontypes) {
            const rawName = slotItem.type?.name?.trim().toLowerCase();
            if (rawName && isCanonicalPokemonType(rawName) && !seen.has(rawName)) {
                seen.add(rawName);
                types.push(rawName);
            }
        }
    }

    const statsList = Array.isArray(dto.pokemonstats) ? dto.pokemonstats : [];

    return {
        id: dto.id,
        name: dto.name,
        imageUrl: getOfficialArtworkUrl(dto.id),
        types,
        totalStats: computeTotalStats(statsList),
    };
};

// English: Adapts a list of GraphQL Pokémon rows into deduplicated FavoritePokemon entries
// Español: Adapta una lista de filas GraphQL de Pokémon en entradas deduplicadas de FavoritePokemon
export const adaptGraphQlFavoritesToDomain = (
    rows: readonly FavoriteGraphQlPokemonDto[]
): FavoritePokemon[] => {
    const uniqueById = new Map<number, FavoritePokemon>();

    for (const row of rows) {
        if (!uniqueById.has(row.id)) {
            uniqueById.set(row.id, graphQlToFavoritePokemon(row));
        }
    }

    return Array.from(uniqueById.values());
};

// English: Adapts a raw PokeAPI REST detail DTO into a complete FavoritePokemon model (used in REST fallback)
// Español: Adapta un DTO crudo de detalle REST de PokéAPI en un modelo completo FavoritePokemon (usado en respaldo REST)
export const restDetailToFavoritePokemon = (
    dto: FavoriteRestPokemonDetailDto
): FavoritePokemon => {
    const sortedSlots = Array.isArray(dto.types)
        ? [...dto.types].sort((first, second) => first.slot - second.slot)
        : [];

    const types: PokemonTypeName[] = [];
    const seen = new Set<PokemonTypeName>();

    for (const slotItem of sortedSlots) {
        const rawName = slotItem.type?.name?.trim().toLowerCase();
        if (rawName && isCanonicalPokemonType(rawName) && !seen.has(rawName)) {
            seen.add(rawName);
            types.push(rawName);
        }
    }

    const statsList = Array.isArray(dto.stats) ? dto.stats : [];

    return {
        id: dto.id,
        name: dto.name,
        imageUrl: getOfficialArtworkUrl(dto.id),
        types,
        totalStats: computeTotalStats(statsList),
    };
};

// English: Deterministic comparator sorting favorites by totalStats DESC (null last), tie-breaking by id ASC
// Español: Comparador determinista que ordena favoritos por totalStats DESC (null al final), desempatando por id ASC
const compareFavoritesByPower = (
    first: FavoritePokemon,
    second: FavoritePokemon
): number => {
    if (first.totalStats !== null && second.totalStats !== null) {
        const statsDelta = second.totalStats - first.totalStats;
        if (statsDelta !== 0) {
            return statsDelta;
        }
    } else if (first.totalStats !== null && second.totalStats === null) {
        return -1;
    } else if (first.totalStats === null && second.totalStats !== null) {
        return 1;
    }

    return first.id - second.id;
};

// English: Pure, non-mutating grouper ordering sections canonically ('unknown' last) and items by totalStats DESC
// Español: Agrupador puro sin mutación que ordena secciones canónicamente ('unknown' al final) e ítems por totalStats DESC
export const groupAndSortFavorites = (
    favorites: readonly FavoritePokemon[]
): FavoriteTypeGroup[] => {
    if (favorites.length === 0) {
        return [];
    }

    const buckets = new Map<FavoriteGroupKey, FavoritePokemon[]>();

    for (const pokemon of favorites) {
        const primaryType = pokemon.types[0];
        const groupKey: FavoriteGroupKey =
            primaryType && isCanonicalPokemonType(primaryType)
                ? primaryType
                : UNKNOWN_FAVORITE_GROUP_KEY;

        const existingBucket = buckets.get(groupKey);
        if (existingBucket) {
            existingBucket.push(pokemon);
        } else {
            buckets.set(groupKey, [pokemon]);
        }
    }

    const orderedKeys: FavoriteGroupKey[] = [
        ...CANONICAL_POKEMON_TYPES,
        UNKNOWN_FAVORITE_GROUP_KEY,
    ];

    const groups: FavoriteTypeGroup[] = [];

    for (const key of orderedKeys) {
        const bucketItems = buckets.get(key);
        if (!bucketItems || bucketItems.length === 0) {
            continue;
        }

        groups.push({
            type: key,
            items: [...bucketItems].sort(compareFavoritesByPower),
        });
    }

    return groups;
};
