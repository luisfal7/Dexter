import { pokeApiClient } from '@/shared/api';
import type { NamedApiResource } from '@/shared/types';
import type {
    TopTierPokemonDetailDto,
    TopTierPokemonListResponseDto,
} from '../types/topTier.dto';
import type { TopTierPage, TopTierPokemon } from '../types/topTier.types';
import { apiToTopTierPokemon } from './topTier.adapter';

// English: Number of Pokémon fetched per paginated batch to avoid triggering massive uncontrolled requests
// Español: Número de Pokémon obtenidos por lote paginado para evitar disparar peticiones masivas sin control
export const TOP_TIER_PAGE_SIZE = 30;

// English: Maximum number of concurrent detail requests dispatched inside a single page fetch
// Español: Número máximo de peticiones concurrentes de detalle ejecutadas dentro de una sola página
const MAX_CONCURRENT_REQUESTS = 10;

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

// English: Fetches a single Pokémon detail entry and adapts it, returning null on isolated failures
// Español: Obtiene un detalle individual de Pokémon y lo adapta, retornando null ante fallos aislados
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

// English: Processes a slice of Pokémon resources in bounded concurrency chunks
// Español: Procesa una porción de recursos Pokémon en bloques de concurrencia acotada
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

// English: Fetches one paginated batch of Top Tier Pokémon with bounded concurrency
// Español: Obtiene un lote paginado de Pokémon Top Tier con concurrencia acotada
export const fetchTopTierPage = async (
    offset: number = 0,
    limit: number = TOP_TIER_PAGE_SIZE
): Promise<TopTierPage> => {
    const listResponse = await pokeApiClient.get<TopTierPokemonListResponseDto>(
        `/pokemon?limit=${limit}&offset=${offset}`
    );

    const { count, next, results } = listResponse.data;
    const items = await fetchDetailsInControlledChunks(results);
    const nextOffset = next !== null ? offset + limit : null;

    return {
        items,
        nextOffset,
        totalCount: count,
    };
};
