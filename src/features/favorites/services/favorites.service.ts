import { pokeApiClient, pokeApiGraphQlClient } from '@/shared/api';
import type { FavoritePokemon } from '@/shared/types';
import type {
    FavoriteGraphQlResponseDto,
    FavoriteRestPokemonDetailDto,
} from '../types/favorites.dto';
import {
    adaptGraphQlFavoritesToDomain,
    restDetailToFavoritePokemon,
} from './favorites.adapter';

// English: Maximum concurrent REST detail requests dispatched during automatic GraphQL fallback
// Español: Número máximo de peticiones concurrentes de detalle REST ejecutadas durante el respaldo automático
const MAX_REST_CONCURRENT_REQUESTS = 10;

// English: Parameterized GraphQL v1beta2 query resolving metadata for multiple legacy favorite IDs in 1 POST
// Español: Consulta parametrizada GraphQL v1beta2 que resuelve metadatos de varios favoritos legacy en 1 POST
const FAVORITES_METADATA_GRAPHQL_QUERY = `
query FavoritesMetadataByIds($ids: [Int!]!) {
  pokemon(where: { id: { _in: $ids } }, order_by: { id: asc }) {
    id
    name
    pokemonstats {
      base_stat
    }
    pokemontypes(order_by: { slot: asc }) {
      type {
        name
      }
    }
  }
}
`.trim();

// English: Normalizes and deduplicates requested Pokémon IDs into a sorted positive integer array
// Español: Normaliza y deduplica los IDs de Pokémon solicitados en un arreglo ordenado de enteros positivos
const normalizeUniqueIds = (ids: readonly number[]): number[] => {
    const validIds = new Set<number>();

    for (const id of ids) {
        if (Number.isInteger(id) && id > 0) {
            validIds.add(id);
        }
    }

    return Array.from(validIds).sort((first, second) => first - second);
};

// English: Primary strategy resolving metadata for multiple favorite IDs in a single GraphQL v1beta2 POST
// Español: Estrategia primaria que resuelve metadatos de múltiples IDs favoritos en un solo POST GraphQL v1beta2
export const fetchFavoritesMetadataViaGraphQl = async (
    ids: readonly number[]
): Promise<FavoritePokemon[]> => {
    const response = await pokeApiGraphQlClient.post<FavoriteGraphQlResponseDto>('', {
        query: FAVORITES_METADATA_GRAPHQL_QUERY,
        variables: { ids },
    });

    const payload = response.data;
    if (payload?.errors && payload.errors.length > 0) {
        const firstMessage = payload.errors[0]?.message ?? 'Unknown GraphQL error';
        throw new Error(`PokeAPI GraphQL error: ${firstMessage}`);
    }

    const rows = payload?.data?.pokemon ?? [];
    return adaptGraphQlFavoritesToDomain(rows);
};

// English: Fetches a single Pokémon detail via REST safely, returning null on isolated failure
// Español: Obtiene el detalle de un Pokémon individual vía REST de forma segura, devolviendo null ante fallo aislado
const fetchSingleFavoriteViaRestSafely = async (
    id: number
): Promise<FavoritePokemon | null> => {
    try {
        const response = await pokeApiClient.get<FavoriteRestPokemonDetailDto>(
            `/pokemon/${id}`
        );
        return restDetailToFavoritePokemon(response.data);
    } catch {
        return null;
    }
};

// English: Automatic fallback fetching missing favorite metadata via REST in bounded concurrency chunks
// Español: Respaldo automático que obtiene metadatos faltantes de favoritos vía REST en bloques de concurrencia acotada
export const fetchFavoritesMetadataViaRest = async (
    ids: readonly number[]
): Promise<FavoritePokemon[]> => {
    const results: FavoritePokemon[] = [];

    for (let index = 0; index < ids.length; index += MAX_REST_CONCURRENT_REQUESTS) {
        const chunk = ids.slice(index, index + MAX_REST_CONCURRENT_REQUESTS);
        const chunkResults = await Promise.all(
            chunk.map(fetchSingleFavoriteViaRestSafely)
        );

        for (const item of chunkResults) {
            if (item !== null) {
                results.push(item);
            }
        }
    }

    return results;
};

// English: Orchestrates legacy favorite metadata enrichment: 1 POST GraphQL with automatic bounded REST fallback
// Español: Orquesta el enriquecimiento de metadatos de favoritos legacy: 1 POST GraphQL con respaldo REST acotado
export const fetchFavoritesMetadataByIds = async (
    ids: readonly number[]
): Promise<FavoritePokemon[]> => {
    const uniqueIds = normalizeUniqueIds(ids);
    if (uniqueIds.length === 0) {
        return [];
    }

    try {
        return await fetchFavoritesMetadataViaGraphQl(uniqueIds);
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[FavoritesService] GraphQL enrichment failed, falling back to REST: ${reason}`
            );
        }
        return fetchFavoritesMetadataViaRest(uniqueIds);
    }
};
