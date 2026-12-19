import {
    buildCaseTolerantGraphQlLanguages,
    getPokeApiLanguageChain,
    pokeApiClient,
    pokeApiGraphQlClient,
} from '@/shared/api';
import type {
    ItemsCatalogGraphQlResponseDto,
    RestNamedResourceListResponseDto,
} from '../types/items.dto';
import type { ItemsCatalogResult } from '../types/items.types';
import {
    adaptGraphQlItemsCatalog,
    adaptRestFallbackItemsCatalog,
} from './items.adapter';

// English: Time unit constants composing the 24-hour stale window for the cached Items & Berries catalog
// Español: Constantes de tiempo que componen la ventana de 24 horas para el catálogo cacheado de Objetos y Bayas
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

// English: Long stale window (24 hours) for persisted Items & Berries catalog queries per app language
// Español: Ventana prolongada de vigencia (24 horas) para consultas persistidas del catálogo de Objetos por idioma
export const ITEMS_CATALOG_STALE_TIME_MS =
    HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: Bounded REST fallback pagination limits ensuring all berries plus first 200 items load rapidly
// Español: Límites de paginación del respaldo REST garantizando todas las bayas más los primeros 200 objetos
const REST_FALLBACK_BERRIES_LIMIT = 100;
const REST_FALLBACK_ITEMS_LIMIT = 200;
const REST_FALLBACK_ITEMS_OFFSET = 0;

// English: Single-request PokeAPI GraphQL v1beta2 query loading all items, localized names, prices, categories, sprites, and berry links
// Español: Consulta única PokéAPI GraphQL v1beta2 cargando todos los objetos, nombres, precios, categorías, sprites y bayas
const ITEMS_CATALOG_GRAPHQL_QUERY = `
query ItemsCatalog($languages: [String!]!) {
  item(order_by: { id: asc }) {
    id
    name
    itemprices(
      where: { purchase_price: { _gt: 0 } }
      order_by: { version_group_id: desc }
      limit: 1
    ) {
      purchase_price
    }
    itemcategory {
      name
      itempocket {
        name
      }
    }
    itemnames(where: { language: { name: { _in: $languages } } }) {
      name
      language {
        name
      }
    }
    itemsprites {
      sprites
    }
    berries {
      id
      name
    }
  }
}
`.trim();

// English: Fetches the complete localized Items & Berries catalog in 1 GraphQL POST per language
// Español: Obtiene el catálogo localizado completo de Objetos y Bayas en 1 sola petición POST GraphQL por idioma
export const fetchItemsCatalogViaGraphQl = async (
    language: string = 'en'
): Promise<ItemsCatalogResult> => {
    const languageChain = getPokeApiLanguageChain(language);
    const graphQlLanguages = buildCaseTolerantGraphQlLanguages(languageChain);

    const response = await pokeApiGraphQlClient.post<ItemsCatalogGraphQlResponseDto>('', {
        query: ITEMS_CATALOG_GRAPHQL_QUERY,
        variables: { languages: graphQlLanguages },
    });

    const payload = response.data;
    if (payload?.errors && payload.errors.length > 0) {
        const firstMessage = payload.errors[0]?.message ?? 'Unknown GraphQL error';
        throw new Error(`Items catalog GraphQL error: ${firstMessage}`);
    }

    const rows = payload?.data?.item ?? [];
    if (rows.length === 0) {
        throw new Error('Items catalog GraphQL returned an empty item list');
    }

    return adaptGraphQlItemsCatalog(rows, languageChain);
};

// English: Fetches a bounded partial Items & Berries catalog via REST when GraphQL is unavailable
// Español: Obtiene un catálogo parcial acotado de Objetos y Bayas vía REST cuando GraphQL no está disponible
export const fetchItemsCatalogFallbackViaRest = async (): Promise<ItemsCatalogResult> => {
    const [berriesResponse, itemsResponse] = await Promise.all([
        pokeApiClient.get<RestNamedResourceListResponseDto>(
            `/berry?limit=${REST_FALLBACK_BERRIES_LIMIT}`
        ),
        pokeApiClient.get<RestNamedResourceListResponseDto>(
            `/item?limit=${REST_FALLBACK_ITEMS_LIMIT}&offset=${REST_FALLBACK_ITEMS_OFFSET}`
        ),
    ]);

    return adaptRestFallbackItemsCatalog(berriesResponse.data, itemsResponse.data);
};

// English: Fetches the Items & Berries catalog via GraphQL with automatic resilient fallback to bounded REST
// Español: Obtiene el catálogo de Objetos y Bayas vía GraphQL con respaldo automático resiliente a REST acotado
export const fetchItemsCatalog = async (
    language: string = 'en'
): Promise<ItemsCatalogResult> => {
    try {
        return await fetchItemsCatalogViaGraphQl(language);
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[ItemsService] GraphQL items catalog failed, falling back to bounded REST: ${reason}`
            );
        }
        return fetchItemsCatalogFallbackViaRest();
    }
};
