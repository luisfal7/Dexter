import { pokeApiClient } from '@/shared/api';
import type { PokemonSummary, PokemonTypeName } from '@/shared/types';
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
import {
    adaptGenerationDetailToPokemonList,
    adaptPokemonListToSearchIndex,
    adaptTypeDetailToPokemonList,
    adaptTypeListToCatalog,
} from './pokedex.adapter';

// English: Limit parameter used to retrieve the full Pokémon search index in a single cached request
// Español: Parámetro límite usado para recuperar el índice completo de búsqueda Pokémon en una sola petición cacheada
const ALL_POKEMON_SEARCH_LIMIT = 10_000;

// English: Fallback Pokémon elemental type used when neither generation nor type filter is specified
// Español: Tipo elemental Pokémon de respaldo usado cuando no se especifica filtro de generación ni de tipo
export const DEFAULT_POKEMON_TYPE: PokemonTypeName = 'grass';

// English: Fetches the global Pokémon list from PokeAPI and adapts it into a compact search index
// Español: Obtiene la lista global de Pokémon desde PokéAPI y la adapta a un índice compacto de búsqueda
export const fetchAllPokemonIndex = async (): Promise<PokemonSearchResult[]> => {
    const response = await pokeApiClient.get<PokemonListResponseDto>(
        `/pokemon?limit=${ALL_POKEMON_SEARCH_LIMIT}`
    );
    return adaptPokemonListToSearchIndex(response.data);
};

// English: Fetches all Pokémon belonging to a specific generation and returns clean ID-sorted summaries
// Español: Obtiene todos los Pokémon pertenecientes a una generación específica y retorna resúmenes ordenados por ID
export const fetchPokemonByGeneration = async (
    generation: number | string
): Promise<PokemonSummary[]> => {
    const response = await pokeApiClient.get<GenerationDetailDto>(
        `/generation/${generation}`
    );
    return adaptGenerationDetailToPokemonList(response.data);
};

// English: Fetches all Pokémon matching a specific elemental type and adapts them into domain summaries
// Español: Obtiene todos los Pokémon que coinciden con un tipo elemental específico y los adapta a resúmenes de dominio
export const fetchPokemonByType = async (
    type: string
): Promise<PokemonSummary[]> => {
    const response = await pokeApiClient.get<TypeDetailDto>(`/type/${type}`);
    return adaptTypeDetailToPokemonList(response.data);
};

// English: Fetches the catalog of canonical elemental Pokémon types from PokeAPI
// Español: Obtiene el catálogo de tipos elementales canónicos de Pokémon desde PokéAPI
export const fetchPokemonTypesCatalog = async (): Promise<PokemonTypeCatalogItem[]> => {
    const response = await pokeApiClient.get<PokemonTypesListResponseDto>('/type');
    return adaptTypeListToCatalog(response.data);
};
