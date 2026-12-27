import { pokeApiClient, pokeApiGraphQlClient } from '@/shared/api';
import type { NamedApiResource } from '@/shared/types';
import type {
    TopTierGraphQlResponseDto,
    TopTierPokemonDetailDto,
    TopTierPokemonListResponseDto,
} from '../types/topTier.dto';
import type {
    TopTierCatalogResult,
    TopTierPokemon,
} from '../types/topTier.types';
import {
    adaptGraphQlCatalogToTopTier,
    apiToTopTierPokemon,
} from './topTier.adapter';

// English: Bounded number of Pokémon loaded when falling back to the REST API
// Español: Cantidad acotada de Pokémon cargados cuando se activa el respaldo vía API REST
export const FALLBACK_REST_LIMIT = 150;

// English: Maximum concurrent detail requests dispatched during the bounded REST fallback
// Español: Número máximo de peticiones concurrentes de detalle ejecutadas durante el respaldo REST acotado
const MAX_CONCURRENT_REQUESTS = 15;

// English: Time constants used to configure a 24-hour stale window for static base-stat rankings
// Español: Constantes de tiempo usadas para configurar una ventana de vigencia de 24 horas para rankings estáticos
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

// English: Long stale window (24 hours) because Pokémon base stats rarely change
// Español: Ventana prolongada de vigencia (24 horas) porque las estadísticas base de Pokémon rara vez cambian
export const TOP_TIER_STALE_TIME_MS =
    HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: Minimal GraphQL v1beta2 projection fetching all 6 base stats and types in 1 HTTP request
// Español: Proyección mínima GraphQL v1beta2 que obtiene las 6 estadísticas base y tipos en 1 petición HTTP
const TOP_TIER_CATALOG_GRAPHQL_QUERY = `
query TopTierCatalog {
  pokemon(order_by: { id: asc }) {
    id
    name
    pokemonstats(order_by: { stat_id: asc }) {
      stat_id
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

// English: Fetches a single Pokémon detail entry via REST and adapts it, returning null on isolated failures
// Español: Obtiene un detalle individual de Pokémon vía REST y lo adapta, retornando null ante fallos aislados
const fetchAdaptedDetailSafely = async (
    resource: NamedApiResource
): Promise<TopTierPokemon | null> => {
    try {
        const response = await pokeApiClient.get<TopTierPokemonDetailDto>(
            `/pokemon/${resource.name}`
        );
        const detail = response.data;

        if (!detail || !Array.isArray(detail.stats) || detail.stats.length === 0) {
            return null;
        }

        return apiToTopTierPokemon(detail);
    } catch {
        return null;
    }
};

// English: Processes a slice of Pokémon resources in bounded concurrency chunks for the REST fallback
// Español: Procesa una porción de recursos Pokémon en bloques de concurrencia acotada para el respaldo REST
const fetchDetailsInControlledChunks = async (
    resources: readonly NamedApiResource[]
): Promise<TopTierPokemon[]> => {
    const adaptedItems: TopTierPokemon[] = [];

    for (let index = 0; index < resources.length; index += MAX_CONCURRENT_REQUESTS) {
        const chunk = resources.slice(index, index + MAX_CONCURRENT_REQUESTS);
        const chunkResults = await Promise.all(chunk.map(fetchAdaptedDetailSafely));

        for (const item of chunkResults) {
            if (item !== null) {
                adaptedItems.push(item);
            }
        }
    }

    return adaptedItems;
};

// English: Primary strategy loading the entire Top Tier catalog in a single PokeAPI GraphQL v1beta2 POST request
// Español: Estrategia primaria que carga todo el catálogo Top Tier en una sola petición POST de PokéAPI GraphQL v1beta2
export const fetchTopTierCatalogViaGraphQl = async (): Promise<TopTierCatalogResult> => {
    const response = await pokeApiGraphQlClient.post<TopTierGraphQlResponseDto>('', {
        query: TOP_TIER_CATALOG_GRAPHQL_QUERY,
    });

    const payload = response.data;
    if (payload?.errors && payload.errors.length > 0) {
        const firstMessage = payload.errors[0]?.message ?? 'Unknown GraphQL error';
        throw new Error(`PokeAPI GraphQL error: ${firstMessage}`);
    }

    const rawPokemonRows = payload?.data?.pokemon ?? [];
    const items = adaptGraphQlCatalogToTopTier(rawPokemonRows);

    if (items.length === 0) {
        throw new Error('PokeAPI GraphQL returned an empty Top Tier catalog');
    }

    return {
        items,
        totalCount: items.length,
        isPartial: false,
        source: 'graphql',
    };
};

// English: Automatic resilience fallback loading a bounded REST subset if the GraphQL endpoint fails
// Español: Respaldo automático de resiliencia que carga un subconjunto acotado por REST si falla el endpoint GraphQL
export const fetchTopTierFallbackViaRest = async (): Promise<TopTierCatalogResult> => {
    const listResponse = await pokeApiClient.get<TopTierPokemonListResponseDto>(
        `/pokemon?limit=${FALLBACK_REST_LIMIT}&offset=0`
    );

    const { count, results } = listResponse.data;
    const items = await fetchDetailsInControlledChunks(results);

    if (items.length === 0) {
        throw new Error('REST fallback returned an empty Top Tier catalog');
    }

    const totalCount = Math.max(count, items.length);

    return {
        items,
        totalCount,
        isPartial: items.length < totalCount,
        source: 'rest-fallback',
    };
};

// English: Orchestrates Top Tier catalog loading with Level 1 GraphQL primary and Level 2 bounded REST fallback
// Español: Orquesta la carga del catálogo Top Tier con Nivel 1 GraphQL primario y Nivel 2 respaldo REST acotado
export const fetchTopTierCatalog = async (): Promise<TopTierCatalogResult> => {
    try {
        return await fetchTopTierCatalogViaGraphQl();
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[TopTierService] GraphQL catalog failed, activating REST fallback: ${reason}`
            );
        }
        return fetchTopTierFallbackViaRest();
    }
};
