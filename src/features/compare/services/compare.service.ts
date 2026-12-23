import {
    buildCaseTolerantGraphQlLanguages,
    extractPokeApiResourceId,
    getPokeApiLanguageChain,
    pokeApiClient,
    pokeApiGraphQlClient,
} from '@/shared/api';
import type {
    CompareGraphQlResponseDto,
    CompareRestPokemonDto,
    CompareRestSpeciesDto,
} from '../types/compare.dto';
import type { ComparePokemonEntry } from '../types/compare.types';
import {
    adaptGraphQlPokemonToCompareEntry,
    adaptRestPokemonToCompareEntry,
} from './compare.adapter';

// English: Time unit constants composing the 24-hour stale window for cached compare entries
// Español: Constantes de tiempo que componen la ventana de 24 horas para entradas cacheadas de comparativa
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

// English: Long stale window (24 hours) for persisted per-Pokémon compare queries
// Español: Ventana prolongada de vigencia (24 horas) para consultas persistidas por Pokémon en comparativa
export const COMPARE_ENTRY_STALE_TIME_MS =
    HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: PokeAPI ID threshold starting at which entries represent alternate forms without matching species IDs
// Español: Umbral de ID de PokéAPI a partir del cual las entradas representan formas alternas sin ID de especie coincidente
const ALTERNATE_FORM_MIN_ID = 10_000;

// English: Minimal single-Pokémon PokeAPI GraphQL v1beta2 query (~1.5 KB) powering Track 1 and Track 2
// Español: Consulta mínima de un Pokémon en PokéAPI GraphQL v1beta2 (~1.5 KB) que alimenta Track 1 y Track 2
const COMPARE_POKEMON_GRAPHQL_QUERY = `
query ComparePokemonEntry($id: Int!, $languages: [String!]!) {
  pokemon(where: { id: { _eq: $id } }) {
    id
    name
    height
    weight
    pokemontypes(order_by: { slot: asc }) {
      slot
      type {
        name
      }
    }
    pokemonstats {
      base_stat
      stat {
        name
      }
    }
    pokemonabilities(order_by: { is_hidden: asc, slot: asc }) {
      is_hidden
      slot
      ability {
        name
        abilitynames(where: { language: { name: { _in: $languages } } }) {
          name
          language {
            name
          }
        }
      }
    }
    pokemonspecy {
      name
      is_legendary
      is_mythical
      is_baby
      pokemonspeciesnames(where: { language: { name: { _in: $languages } } }) {
        name
        genus
        language {
          name
        }
      }
    }
  }
}
`.trim();

// English: Resolves the canonical species identifier from a REST Pokémon payload (safe for alternate forms >= 10000)
// Español: Resuelve el identificador canónico de especie desde REST (seguro para formas alternas >= 10000)
export const resolveCompareSpeciesIdentifier = (
    detailDto: CompareRestPokemonDto
): number | string | null => {
    const speciesUrl = detailDto.species?.url?.trim();
    if (speciesUrl && speciesUrl.length > 0) {
        const speciesId = extractPokeApiResourceId(speciesUrl);
        if (speciesId !== null) {
            return speciesId;
        }
    }

    const speciesName = detailDto.species?.name?.trim().toLowerCase();
    if (speciesName && speciesName.length > 0) {
        return speciesName;
    }

    if (detailDto.id >= ALTERNATE_FORM_MIN_ID) {
        return null;
    }

    return detailDto.id;
};

// English: Fetches a single ComparePokemonEntry via minimal GraphQL v1beta2 POST (~1.5 KB)
// Español: Obtiene una única entrada ComparePokemonEntry mediante un POST mínimo GraphQL v1beta2 (~1.5 KB)
export const fetchComparePokemonViaGraphQl = async (
    pokemonId: number,
    language: string = 'en'
): Promise<ComparePokemonEntry> => {
    const languageChain = getPokeApiLanguageChain(language);
    const graphQlLanguages = buildCaseTolerantGraphQlLanguages(languageChain);

    const response = await pokeApiGraphQlClient.post<CompareGraphQlResponseDto>('', {
        query: COMPARE_POKEMON_GRAPHQL_QUERY,
        variables: {
            id: pokemonId,
            languages: graphQlLanguages,
        },
    });

    const payload = response.data;
    if (payload?.errors && payload.errors.length > 0) {
        const firstMessage = payload.errors[0]?.message ?? 'Unknown GraphQL error';
        throw new Error(`Compare GraphQL error: ${firstMessage}`);
    }

    const row = payload?.data?.pokemon?.[0];
    if (!row) {
        throw new Error(`Compare GraphQL returned no Pokémon for ID ${pokemonId}`);
    }

    return adaptGraphQlPokemonToCompareEntry(row, languageChain);
};

// English: Fetches a single ComparePokemonEntry via REST fallback safely handling alternate forms (>= 10000)
// Español: Obtiene una entrada ComparePokemonEntry vía respaldo REST manejando con seguridad formas alternas (>= 10000)
export const fetchComparePokemonFallbackViaRest = async (
    pokemonId: number,
    language: string = 'en'
): Promise<ComparePokemonEntry> => {
    const languageChain = getPokeApiLanguageChain(language);
    const detailResponse = await pokeApiClient.get<CompareRestPokemonDto>(
        `/pokemon/${pokemonId}`
    );
    const detailDto = detailResponse.data;
    const speciesIdentifier = resolveCompareSpeciesIdentifier(detailDto);

    const speciesDto =
        speciesIdentifier !== null
            ? await pokeApiClient
                  .get<CompareRestSpeciesDto>(`/pokemon-species/${speciesIdentifier}`)
                  .then((response) => response.data)
                  .catch((): undefined => undefined)
            : undefined;

    return adaptRestPokemonToCompareEntry(detailDto, speciesDto, languageChain);
};

// English: Fetches a single ComparePokemonEntry via GraphQL with transparent REST fallback; propagates error if both fail
// Español: Obtiene una entrada ComparePokemonEntry vía GraphQL con respaldo REST; propaga error si ambos fallan
export const fetchComparePokemonEntry = async (
    pokemonId: number,
    language: string = 'en'
): Promise<ComparePokemonEntry> => {
    const normalizedId = Math.trunc(pokemonId);

    try {
        return await fetchComparePokemonViaGraphQl(normalizedId, language);
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[CompareService] GraphQL compare entry failed for #${normalizedId}, falling back to REST: ${reason}`
            );
        }
        return fetchComparePokemonFallbackViaRest(normalizedId, language);
    }
};
