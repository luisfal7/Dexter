import { pokeApiClient, pokeApiGraphQlClient } from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type {
    AbilityDetailDto,
    AbilityNamesGraphQlResponseDto,
    EvolutionChainResponseDto,
    MoveDetailDto,
    MoveNamesGraphQlResponseDto,
    PokemonDetailDto,
    PokemonSpeciesDto,
    TypeRelationsDetailDto,
} from '../types/pokemonDetail.dto';
import type {
    EvolutionStage,
    PokemonAbilityDetail,
    PokemonDetail,
    PokemonMoveCatalogEntry,
    PokemonMoveDetail,
    TypeMatchupGroups,
} from '../types/pokemonDetail.types';
import {
    adaptGraphQlAbilityNamesToMap,
    adaptGraphQlMoveCatalogToMap,
    apiToEvolutionPaths,
    apiToPokemonAbilityDetail,
    apiToPokemonDetail,
    apiToPokemonMoveDetail,
    buildCaseTolerantGraphQlLanguages,
    calculateTypeMatchups,
    createEmptyTypeMatchups,
    extractResourceIdFromUrl,
    getPokeApiLanguageChain,
} from './pokemonDetail.adapter';

// English: PokeAPI ID threshold starting at which entries represent alternate forms without matching species IDs
// Español: Umbral de ID de PokéAPI a partir del cual las entradas representan formas alternas sin ID de especie coincidente
const ALTERNATE_FORM_MIN_ID = 10_000;

// English: Time unit constants used to compose the 24-hour stale window for localized move catalog data
// Español: Constantes de unidades de tiempo usadas para componer la ventana de 24 horas del catálogo de movimientos
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

// English: Long stale window (24 hours) for the cached global localized move catalog dictionary
// Español: Ventana prolongada de vigencia (24 horas) para el diccionario global cacheado del catálogo de movimientos
export const MOVE_NAMES_STALE_TIME_MS =
    HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: Long stale window (24 hours) for language-agnostic species metadata shared across alternate forms
// Español: Ventana prolongada de vigencia (24 horas) para metadatos de especie agnósticos a idioma compartidos entre formas
export const SPECIES_STALE_TIME_MS = MOVE_NAMES_STALE_TIME_MS;

// English: Optional species resolver callback enabling TanStack Query ensureQueryData caching across form switches
// Español: Callback opcional de resolución de especie que habilita caché ensureQueryData al cambiar entre formas
export type PokemonSpeciesResolver = (
    speciesIdentifier: number | string
) => Promise<PokemonSpeciesDto | undefined>;

// English: Single-request PokeAPI GraphQL v1beta2 query loading stats, type, movedamageclass, and localized names for all ~938 moves
// Español: Consulta única de PokéAPI GraphQL v1beta2 que carga stats, tipo, movedamageclass y nombres localizados de los ~938 movimientos
const LOCALIZED_MOVE_CATALOG_GRAPHQL_QUERY = `
query LocalizedMoveCatalog($languages: [String!]!) {
  move(order_by: { id: asc }) {
    name
    power
    accuracy
    pp
    priority
    type {
      name
    }
    movedamageclass {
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
`.trim();

// English: Single-request PokeAPI GraphQL v1beta2 query loading localized names for all ~367 abilities via abilitynames
// Español: Consulta única de PokéAPI GraphQL v1beta2 que carga nombres localizados de las ~367 habilidades vía abilitynames
const LOCALIZED_ABILITY_NAMES_GRAPHQL_QUERY = `
query LocalizedAbilityNames($languages: [String!]!) {
  ability(order_by: { id: asc }) {
    name
    abilitynames(where: { language: { name: { _in: $languages } } }) {
      name
      language {
        name
      }
    }
  }
}
`.trim();

// English: Resolves the canonical species identifier from a Pokémon detail payload (preferring species.url, then species.name)
// Español: Resuelve el identificador canónico de especie desde el detalle de Pokémon (priorizando species.url y luego species.name)
export const resolveSpeciesIdentifier = (
    detailDto: PokemonDetailDto
): number | string | null => {
    const speciesUrl = detailDto.species?.url?.trim();
    if (speciesUrl && speciesUrl.length > 0) {
        const speciesId = extractResourceIdFromUrl(speciesUrl);
        if (speciesId !== null) {
            return speciesId;
        }
    }

    const speciesName = detailDto.species?.name?.trim().toLowerCase();
    if (speciesName && speciesName.length > 0) {
        return speciesName;
    }

    // English: Avoid guaranteed 404 requests when an alternate form omits species metadata
    // Español: Evita peticiones 404 garantizadas cuando una forma alterna omite metadatos de especie
    if (detailDto.id >= ALTERNATE_FORM_MIN_ID) {
        return null;
    }

    return detailDto.id;
};

// English: Fetches raw Pokémon detail data from PokeAPI
// Español: Obtiene los datos crudos de detalle de Pokémon desde PokéAPI
export const fetchPokemonDetailDto = async (
    idOrName: number | string
): Promise<PokemonDetailDto> => {
    const response = await pokeApiClient.get<PokemonDetailDto>(`/pokemon/${idOrName}`);
    return response.data;
};

// English: Fetches raw Pokémon species metadata (flavor texts, varieties, and evolution chain URL) from PokeAPI
// Español: Obtiene metadatos crudos de especie Pokémon (descripciones, variedades y cadena evolutiva) desde PokéAPI
export const fetchPokemonSpeciesDto = async (
    idOrName: number | string
): Promise<PokemonSpeciesDto> => {
    const response = await pokeApiClient.get<PokemonSpeciesDto>(
        `/pokemon-species/${idOrName}`
    );
    return response.data;
};

// English: Public decoupled species fetcher alias used by queryClient.ensureQueryData under species-v1
// Español: Alias público desacoplado de especie usado por queryClient.ensureQueryData bajo species-v1
export const fetchPokemonSpecies = fetchPokemonSpeciesDto;

// English: Fetches and adapts combined Pokémon detail and species payloads into a flat domain model
// Español: Obtiene y adapta las respuestas combinadas de detalle y especie Pokémon en un modelo de dominio plano
export const fetchPokemonDetail = async (
    idOrName: number | string,
    language: string = 'en',
    resolveSpecies?: PokemonSpeciesResolver
): Promise<PokemonDetail> => {
    const detailDto = await fetchPokemonDetailDto(idOrName);
    const speciesIdentifier = resolveSpeciesIdentifier(detailDto);

    // English: Resolve species via injected cache resolver or direct HTTP with defensive fallback so stats/types/sprites always render
    // Español: Resuelve la especie vía caché inyectado o HTTP directo con respaldo defensivo para que stats/tipos/sprites siempre rendericen
    const speciesFetcher: PokemonSpeciesResolver =
        resolveSpecies ?? fetchPokemonSpeciesDto;
    const speciesDto =
        speciesIdentifier !== null
            ? await speciesFetcher(speciesIdentifier).catch(
                  (): undefined => undefined
              )
            : undefined;

    return apiToPokemonDetail(detailDto, speciesDto, language);
};

// English: Fetches the enriched global move catalog in 1 GraphQL POST per language with silent empty fallback on error
// Español: Obtiene el catálogo global enriquecido de movimientos en 1 POST GraphQL por idioma con respaldo silencioso vacío
export const fetchLocalizedMoveCatalogMap = async (
    language: string
): Promise<Readonly<Record<string, PokemonMoveCatalogEntry>>> => {
    const languageChain = getPokeApiLanguageChain(language);
    const graphQlLanguages = buildCaseTolerantGraphQlLanguages(languageChain);

    try {
        const response = await pokeApiGraphQlClient.post<MoveNamesGraphQlResponseDto>('', {
            query: LOCALIZED_MOVE_CATALOG_GRAPHQL_QUERY,
            variables: { languages: graphQlLanguages },
        });

        const payload = response.data;
        if (payload?.errors && payload.errors.length > 0) {
            if (typeof __DEV__ !== 'undefined' && __DEV__) {
                const firstMessage = payload.errors[0]?.message ?? 'Unknown GraphQL error';
                console.warn(
                    `[PokemonDetailService] Move catalog GraphQL error: ${firstMessage}`
                );
            }
            return {};
        }

        const rows = payload?.data?.move ?? [];
        return adaptGraphQlMoveCatalogToMap(rows, languageChain);
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[PokemonDetailService] Move catalog fetch failed, using fallback labels: ${reason}`
            );
        }
        return {};
    }
};

// English: Backwards-compatible wrapper projecting localized move names from the unified GraphQL move catalog
// Español: Envoltorio retrocompatible que proyecta nombres localizados de movimientos desde el catálogo GraphQL unificado
export const fetchLocalizedMoveNamesMap = async (
    language: string
): Promise<Readonly<Record<string, string>>> => {
    const catalog = await fetchLocalizedMoveCatalogMap(language);
    const namesMap: Record<string, string> = {};

    for (const [slug, entry] of Object.entries(catalog)) {
        namesMap[slug] = entry.name;
    }

    return namesMap;
};

// English: Fetches a PokeAPI evolution chain by URL and adapts it into flat root-to-leaf evolution paths
// Español: Obtiene una cadena evolutiva de PokéAPI por URL y la adapta a rutas evolutivas planas de raíz a hoja
export const fetchPokemonEvolutionPaths = async (
    evolutionChainUrl: string
): Promise<EvolutionStage[][]> => {
    const response = await pokeApiClient.get<EvolutionChainResponseDto>(evolutionChainUrl);
    return apiToEvolutionPaths(response.data);
};

// English: Fetches defensive damage relations for a Pokémon's types and computes combined effectiveness buckets
// Español: Obtiene las relaciones de daño defensivo para los tipos de un Pokémon y calcula los grupos combinados de efectividad
export const fetchPokemonTypeMatchups = async (
    types: readonly PokemonTypeName[]
): Promise<TypeMatchupGroups> => {
    if (types.length === 0) {
        return createEmptyTypeMatchups();
    }

    const responses = await Promise.all(
        types.map((typeName) =>
            pokeApiClient.get<TypeRelationsDetailDto>(`/type/${typeName}`)
        )
    );

    const typeRelationsList = responses.map((response) => response.data);
    return calculateTypeMatchups(typeRelationsList);
};

// English: Fetches raw move detail payload from PokeAPI by canonical move slug
// Español: Obtiene la respuesta cruda de detalle de movimiento desde PokéAPI por slug canónico
export const fetchMoveDetailDto = async (slug: string): Promise<MoveDetailDto> => {
    const normalizedSlug = slug.trim().toLowerCase();
    const response = await pokeApiClient.get<MoveDetailDto>(
        `/move/${encodeURIComponent(normalizedSlug)}`
    );
    return response.data;
};

// English: Fetches and adapts a single Pokémon move detail on demand into a localized flat domain model
// Español: Obtiene y adapta bajo demanda el detalle de un movimiento Pokémon en un modelo de dominio plano localizado
export const fetchMoveDetail = async (
    slug: string,
    language: string = 'en'
): Promise<PokemonMoveDetail> => {
    const moveDto = await fetchMoveDetailDto(slug);
    return apiToPokemonMoveDetail(moveDto, language);
};

// English: Fetches localized ability names in 1 GraphQL POST per language with silent empty fallback on error
// Español: Obtiene los nombres localizados de habilidades en 1 POST GraphQL por idioma con respaldo silencioso vacío
export const fetchLocalizedAbilityNamesMap = async (
    language: string
): Promise<Readonly<Record<string, string>>> => {
    const languageChain = getPokeApiLanguageChain(language);
    const graphQlLanguages = buildCaseTolerantGraphQlLanguages(languageChain);

    try {
        const response = await pokeApiGraphQlClient.post<AbilityNamesGraphQlResponseDto>('', {
            query: LOCALIZED_ABILITY_NAMES_GRAPHQL_QUERY,
            variables: { languages: graphQlLanguages },
        });

        const payload = response.data;
        if (payload?.errors && payload.errors.length > 0) {
            if (typeof __DEV__ !== 'undefined' && __DEV__) {
                const firstMessage = payload.errors[0]?.message ?? 'Unknown GraphQL error';
                console.warn(
                    `[PokemonDetailService] Ability names GraphQL error: ${firstMessage}`
                );
            }
            return {};
        }

        const rows = payload?.data?.ability ?? [];
        return adaptGraphQlAbilityNamesToMap(rows, languageChain);
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[PokemonDetailService] Ability names fetch failed, using fallback labels: ${reason}`
            );
        }
        return {};
    }
};

// English: Fetches raw ability detail payload from PokeAPI by canonical ability slug
// Español: Obtiene la respuesta cruda de detalle de habilidad desde PokéAPI por slug canónico
export const fetchAbilityDetailDto = async (slug: string): Promise<AbilityDetailDto> => {
    const normalizedSlug = slug.trim().toLowerCase();
    const response = await pokeApiClient.get<AbilityDetailDto>(
        `/ability/${encodeURIComponent(normalizedSlug)}`
    );
    return response.data;
};

// English: Fetches and adapts a single Pokémon ability detail on demand into a localized flat domain model
// Español: Obtiene y adapta bajo demanda el detalle de una habilidad Pokémon en un modelo de dominio plano localizado
export const fetchAbilityDetail = async (
    slug: string,
    language: string = 'en'
): Promise<PokemonAbilityDetail> => {
    const abilityDto = await fetchAbilityDetailDto(slug);
    return apiToPokemonAbilityDetail(abilityDto, language);
};
