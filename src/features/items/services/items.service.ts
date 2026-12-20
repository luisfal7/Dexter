import {
    buildCaseTolerantGraphQlLanguages,
    getPokeApiLanguageChain,
    pokeApiClient,
    pokeApiGraphQlClient,
} from '@/shared/api';
import type {
    BerryDetailDto,
    ItemDetailDto,
    ItemMachineRefDto,
    ItemsCatalogGraphQlResponseDto,
    MachineDetailDto,
    MoveDetailSummaryDto,
    RestNamedResourceListResponseDto,
} from '../types/items.dto';
import type {
    ItemDetail,
    ItemMachineInfo,
    ItemsCatalogResult,
} from '../types/items.types';
import {
    adaptGraphQlItemsCatalog,
    adaptMoveSummaryToMachineInfo,
    adaptRestFallbackItemsCatalog,
    apiToBerryProfile,
    apiToItemDetail,
    selectLatestMachineUrl,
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

// English: Single-request PokeAPI GraphQL v1beta2 query loading all items, names, prices, categories, sprites, berries, and latest TM/HM moves
// Español: Consulta única PokéAPI GraphQL v1beta2 cargando objetos, nombres, precios, categorías, sprites, bayas y último movimiento de MTs/MOs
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
    machines(order_by: { version_group_id: desc }, limit: 1) {
      version_group_id
      move {
        name
        type {
          name
        }
        movenames(where: { language: { name: { _in: $languages } } }) {
          name
          language {
            name
          }
        }
      }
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

// English: Fetches raw item detail payload from PokeAPI by canonical item slug
// Español: Obtiene la respuesta cruda de detalle de objeto desde PokéAPI por slug canónico
export const fetchItemDetailDto = async (slug: string): Promise<ItemDetailDto> => {
    const normalizedSlug = slug.trim().toLowerCase();
    const response = await pokeApiClient.get<ItemDetailDto>(
        `/item/${encodeURIComponent(normalizedSlug)}`
    );
    return response.data;
};

// English: Resolves the latest version-group TM/HM move metadata defensively (returns null on failure)
// Español: Resuelve defensivamente los metadatos del movimiento de una MT/MO en su último version_group (devuelve null si falla)
export const fetchLatestMachineMoveInfo = async (
    machines: readonly ItemMachineRefDto[],
    language: string = 'en'
): Promise<ItemMachineInfo | null> => {
    const latestMachineUrl = selectLatestMachineUrl(machines);
    if (latestMachineUrl === null) {
        return null;
    }

    try {
        const machineResponse = await pokeApiClient.get<MachineDetailDto>(latestMachineUrl);
        const moveSlug = machineResponse.data?.move?.name?.trim().toLowerCase() ?? '';
        if (moveSlug.length === 0) {
            return null;
        }

        const moveResponse = await pokeApiClient.get<MoveDetailSummaryDto>(
            `/move/${encodeURIComponent(moveSlug)}`
        );
        const languageChain = getPokeApiLanguageChain(language);
        return adaptMoveSummaryToMachineInfo(moveResponse.data, languageChain);
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[ItemsService] Machine move resolution failed, continuing without TM info: ${reason}`
            );
        }
        return null;
    }
};

// English: Fetches raw berry cultivation and flavor payload from PokeAPI by canonical berry ID
// Español: Obtiene la respuesta cruda de cultivo y sabores de baya desde PokéAPI por ID canónico de baya
export const fetchBerryDetailDto = async (berryId: number): Promise<BerryDetailDto> => {
    const response = await pokeApiClient.get<BerryDetailDto>(`/berry/${berryId}`);
    return response.data;
};

// English: Fetches and adapts an item detail on demand, resolving berry profile in parallel and TM/HM move defensively
// Español: Obtiene y adapta bajo demanda el detalle de un objeto, resolviendo baya en paralelo y MT/MO defensivamente
export const fetchItemDetail = async (
    slug: string,
    language: string = 'en',
    berryId?: number | null
): Promise<ItemDetail> => {
    const validBerryId =
        typeof berryId === 'number' && Number.isFinite(berryId) && berryId > 0
            ? berryId
            : null;

    const [itemDto, berryDto] = await Promise.all([
        fetchItemDetailDto(slug),
        validBerryId !== null
            ? fetchBerryDetailDto(validBerryId).catch((): undefined => undefined)
            : Promise.resolve(undefined),
    ]);

    const machineInfo =
        itemDto.machines && itemDto.machines.length > 0
            ? await fetchLatestMachineMoveInfo(itemDto.machines, language).catch(
                  (): null => null
              )
            : null;

    const berryProfile = berryDto ? apiToBerryProfile(berryDto) : null;

    return apiToItemDetail(itemDto, language, machineInfo, berryProfile);
};
