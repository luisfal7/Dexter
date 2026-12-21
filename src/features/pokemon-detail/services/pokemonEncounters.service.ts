import {
    buildCaseTolerantGraphQlLanguages,
    getPokeApiLanguageChain,
    pokeApiClient,
    pokeApiGraphQlClient,
} from '@/shared/api';
import type {
    PokemonEncountersGraphQlResponseDto,
    PokemonRestEncounterDto,
} from '../types/pokemonDetail.dto';
import type { PokemonEncountersResult } from '../types/pokemonDetail.types';
import {
    adaptGraphQlEncounters,
    adaptRestEncounters,
    createEmptyEncountersResult,
} from './pokemonEncounters.adapter';

// English: Time unit constants composing the 24-hour stale window for cached Pokémon encounters
// Español: Constantes de tiempo que componen la ventana de 24 horas para encuentros cacheados de Pokémon
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

// English: Long stale window (24 hours) for persisted on-demand encounter queries per Pokémon and language
// Español: Ventana prolongada de vigencia (24 horas) para consultas bajo demanda de encuentros por Pokémon e idioma
export const ENCOUNTERS_STALE_TIME_MS =
    HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: Single-request PokeAPI GraphQL v1beta2 query loading all localized wild encounters for a Pokémon ID
// Español: Consulta única PokéAPI GraphQL v1beta2 cargando todos los encuentros salvajes localizados de un Pokémon
const POKEMON_ENCOUNTERS_GRAPHQL_QUERY = `
query PokemonEncounters($pokemonId: Int!, $languages: [String!]!) {
  encounter(where: { pokemon_id: { _eq: $pokemonId } }) {
    min_level
    max_level
    version {
      id
      name
      versiongroup {
        generation_id
      }
      versionnames(where: { language: { name: { _in: $languages } } }) {
        name
        language {
          name
        }
      }
    }
    locationarea {
      name
      locationareanames(where: { language: { name: { _in: $languages } } }) {
        name
        language {
          name
        }
      }
      location {
        name
        locationnames(where: { language: { name: { _in: $languages } } }) {
          name
          language {
            name
          }
        }
      }
    }
    encounterslot {
      rarity
      encountermethod {
        name
        encountermethodnames(where: { language: { name: { _in: $languages } } }) {
          name
          language {
            name
          }
        }
      }
    }
    encounterconditionvaluemaps {
      encounterconditionvalue {
        name
        is_default
        encounterconditionvaluenames(where: { language: { name: { _in: $languages } } }) {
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

// English: Fetches and consolidates localized Pokémon encounters in 1 GraphQL POST per Pokémon and language
// Español: Obtiene y consolida encuentros localizados de Pokémon en 1 solo POST GraphQL por Pokémon e idioma
export const fetchPokemonEncountersViaGraphQl = async (
    pokemonId: number,
    language: string = 'en'
): Promise<PokemonEncountersResult> => {
    const languageChain = getPokeApiLanguageChain(language);
    const graphQlLanguages = buildCaseTolerantGraphQlLanguages(languageChain);

    const response =
        await pokeApiGraphQlClient.post<PokemonEncountersGraphQlResponseDto>('', {
            query: POKEMON_ENCOUNTERS_GRAPHQL_QUERY,
            variables: {
                pokemonId,
                languages: graphQlLanguages,
            },
        });

    const payload = response.data;
    if (payload?.errors && payload.errors.length > 0) {
        const firstMessage = payload.errors[0]?.message ?? 'Unknown GraphQL error';
        throw new Error(`Pokemon encounters GraphQL error: ${firstMessage}`);
    }

    if (!payload?.data || !Array.isArray(payload.data.encounter)) {
        throw new Error('Pokemon encounters GraphQL returned an invalid payload');
    }

    // English: Valid empty array means the species has no wild encounters (evolutions, mythicals, events)
    // Español: Un arreglo vacío válido indica que la especie no aparece en estado salvaje (evoluciones, singulares, eventos)
    if (payload.data.encounter.length === 0) {
        return createEmptyEncountersResult('graphql');
    }

    return adaptGraphQlEncounters(payload.data.encounter, languageChain);
};

// English: Fetches and consolidates Pokémon encounters via single REST GET when GraphQL is unavailable
// Español: Obtiene y consolida encuentros Pokémon vía 1 GET REST cuando GraphQL no está disponible
export const fetchPokemonEncountersFallbackViaRest = async (
    pokemonId: number
): Promise<PokemonEncountersResult> => {
    const response = await pokeApiClient.get<PokemonRestEncounterDto[]>(
        `/pokemon/${pokemonId}/encounters`
    );
    const rows = Array.isArray(response.data) ? response.data : [];
    return adaptRestEncounters(rows);
};

// English: Fetches Pokémon encounters via GraphQL with transparent REST fallback; propagates error if both fail
// Español: Obtiene encuentros Pokémon vía GraphQL con respaldo REST transparente; propaga error si ambos fallan
export const fetchPokemonEncounters = async (
    pokemonId: number,
    language: string = 'en'
): Promise<PokemonEncountersResult> => {
    if (!Number.isFinite(pokemonId) || pokemonId <= 0) {
        return createEmptyEncountersResult('graphql');
    }

    const normalizedId = Math.trunc(pokemonId);

    try {
        return await fetchPokemonEncountersViaGraphQl(normalizedId, language);
    } catch (error) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
            const reason = error instanceof Error ? error.message : String(error);
            console.warn(
                `[PokemonEncountersService] GraphQL encounters failed for #${normalizedId}, falling back to REST: ${reason}`
            );
        }
        return fetchPokemonEncountersFallbackViaRest(normalizedId);
    }
};
