import { getOfficialArtworkUrl, getSpriteUrl } from '@/shared/api';
import type { NamedApiResource, PokemonSummary, PokemonTypeName } from '@/shared/types';
import type {
    GenerationDetailDto,
    PokemonListResponseDto,
    PokemonTypesListResponseDto,
    TypeDetailDto,
} from '../types/pokedex.dto';
import type {
    PokemonSearchResult,
    PokemonTypeCatalogItem,
} from '../types/pokedex.types';
import { CANONICAL_POKEMON_TYPES } from './generations.constants';

// English: Safe regex capturing the trailing numeric resource ID from a PokeAPI URL
// Español: Expresión regular segura que captura el ID numérico final de una URL de PokéAPI
const POKEAPI_RESOURCE_ID_REGEX = /\/(\d+)\/?$/;

// English: Maximum number of search dropdown results returned for smooth UI performance
// Español: Número máximo de resultados de búsqueda devueltos para mantener un rendimiento fluido en la UI
export const MAX_SEARCH_RESULTS = 20;

// English: Lookup set for O(1) validation of canonical elemental Pokémon types
// Español: Conjunto de búsqueda para validación O(1) de tipos elementales canónicos de Pokémon
const CANONICAL_TYPE_SET: ReadonlySet<string> = new Set<string>(CANONICAL_POKEMON_TYPES);

// English: Type guard verifying whether a raw string matches one of the 18 canonical Pokémon types
// Español: Type guard que verifica si una cadena cruda coincide con uno de los 18 tipos canónicos de Pokémon
export const isPokemonTypeName = (value: string): value is PokemonTypeName => {
    return CANONICAL_TYPE_SET.has(value);
};

// English: Safely extracts a numeric Pokémon ID from a PokeAPI resource URL
// Español: Extrae de forma segura un ID numérico de Pokémon a partir de una URL de recurso de PokéAPI
export const extractPokemonIdFromUrl = (url: string): number | null => {
    const match = POKEAPI_RESOURCE_ID_REGEX.exec(url);
    if (!match?.[1]) {
        return null;
    }

    const parsedId = Number.parseInt(match[1], 10);
    return Number.isNaN(parsedId) ? null : parsedId;
};

// English: Maps a raw PokeAPI named resource into a flat PokemonSummary with official artwork URL
// Español: Mapea un recurso crudo con nombre de PokéAPI a un PokemonSummary plano con URL de ilustración oficial
export const adaptNamedResourceToSummary = (
    resource: NamedApiResource
): PokemonSummary | null => {
    const id = extractPokemonIdFromUrl(resource.url);
    if (id === null) {
        return null;
    }

    return {
        id,
        name: resource.name,
        imageUrl: getOfficialArtworkUrl(id),
    };
};

// English: Maps a raw PokeAPI named resource into a compact search result with lightweight sprite URL
// Español: Mapea un recurso crudo con nombre de PokéAPI a un resultado de búsqueda compacto con URL de sprite ligero
export const adaptNamedResourceToSearchResult = (
    resource: NamedApiResource
): PokemonSearchResult | null => {
    const id = extractPokemonIdFromUrl(resource.url);
    if (id === null) {
        return null;
    }

    return {
        id,
        name: resource.name,
        imageUrl: getSpriteUrl(id),
    };
};

// English: Adapts a generation detail DTO into a clean ID-sorted list of PokemonSummary models
// Español: Adapta un DTO de detalle de generación en una lista limpia de modelos PokemonSummary ordenada por ID
export const adaptGenerationDetailToPokemonList = (
    dto: GenerationDetailDto
): PokemonSummary[] => {
    const adapted: PokemonSummary[] = [];

    for (const species of dto.pokemon_species) {
        const summary = adaptNamedResourceToSummary(species);
        if (summary !== null) {
            adapted.push(summary);
        }
    }

    return adapted.sort((first, second) => first.id - second.id);
};

// English: Adapts a type detail DTO into a clean list of PokemonSummary models
// Español: Adapta un DTO de detalle de tipo en una lista limpia de modelos PokemonSummary
export const adaptTypeDetailToPokemonList = (
    dto: TypeDetailDto
): PokemonSummary[] => {
    const adapted: PokemonSummary[] = [];

    for (const slotItem of dto.pokemon) {
        const summary = adaptNamedResourceToSummary(slotItem.pokemon);
        if (summary !== null) {
            adapted.push(summary);
        }
    }

    return adapted;
};

// English: Adapts the full PokeAPI list DTO into a clean searchable index
// Español: Adapta el DTO de lista completa de PokéAPI en un índice limpio para búsqueda
export const adaptPokemonListToSearchIndex = (
    dto: PokemonListResponseDto
): PokemonSearchResult[] => {
    const adapted: PokemonSearchResult[] = [];

    for (const item of dto.results) {
        const result = adaptNamedResourceToSearchResult(item);
        if (result !== null) {
            adapted.push(result);
        }
    }

    return adapted;
};

// English: Adapts the raw PokeAPI types endpoint into the canonical elemental types catalog
// Español: Adapta el endpoint crudo de tipos de PokéAPI en el catálogo canónico de tipos elementales
export const adaptTypeListToCatalog = (
    dto: PokemonTypesListResponseDto
): PokemonTypeCatalogItem[] => {
    const catalog: PokemonTypeCatalogItem[] = [];

    for (const item of dto.results) {
        if (isPokemonTypeName(item.name)) {
            catalog.push({ name: item.name });
        }
    }

    return catalog;
};

// English: Filters Pokémon by name or numeric ID, prioritizes prefix matches, and caps results for performance
// Español: Filtra Pokémon por nombre o ID numérico, prioriza coincidencias de prefijo y limita resultados por rendimiento
export const filterAndRankSearchResults = (
    searchIndex: readonly PokemonSearchResult[],
    rawQuery: string,
    maxResults: number = MAX_SEARCH_RESULTS
): PokemonSearchResult[] => {
    const normalizedQuery = rawQuery.trim().toLowerCase();
    if (normalizedQuery.length === 0) {
        return [];
    }

    const matching = searchIndex.filter((pokemon) => {
        const matchesName = pokemon.name.toLowerCase().includes(normalizedQuery);
        const matchesId = String(pokemon.id).includes(normalizedQuery);
        return matchesName || matchesId;
    });

    const ranked = [...matching].sort((first, second) => {
        const firstStartsWith = first.name.toLowerCase().startsWith(normalizedQuery);
        const secondStartsWith = second.name.toLowerCase().startsWith(normalizedQuery);

        if (firstStartsWith && !secondStartsWith) {
            return -1;
        }
        if (!firstStartsWith && secondStartsWith) {
            return 1;
        }
        return first.id - second.id;
    });

    return ranked.slice(0, maxResults);
};
