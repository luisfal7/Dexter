import { pokeApiClient } from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type {
    EvolutionChainResponseDto,
    PokemonDetailDto,
    PokemonSpeciesDto,
    TypeRelationsDetailDto,
} from '../types/pokemonDetail.dto';
import type {
    EvolutionStage,
    PokemonDetail,
    TypeMatchupGroups,
} from '../types/pokemonDetail.types';
import {
    apiToEvolutionPaths,
    apiToPokemonDetail,
    calculateTypeMatchups,
    createEmptyTypeMatchups,
    extractResourceIdFromUrl,
} from './pokemonDetail.adapter';

// English: PokeAPI ID threshold starting at which entries represent alternate forms without matching species IDs
// Español: Umbral de ID de PokéAPI a partir del cual las entradas representan formas alternas sin ID de especie coincidente
const ALTERNATE_FORM_MIN_ID = 10_000;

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

// English: Fetches raw Pokémon species metadata (flavor texts and evolution chain URL) from PokeAPI
// Español: Obtiene metadatos crudos de especie Pokémon (descripciones y URL de cadena evolutiva) desde PokéAPI
export const fetchPokemonSpeciesDto = async (
    idOrName: number | string
): Promise<PokemonSpeciesDto> => {
    const response = await pokeApiClient.get<PokemonSpeciesDto>(
        `/pokemon-species/${idOrName}`
    );
    return response.data;
};

// English: Fetches and adapts combined Pokémon detail and species payloads into a flat domain model
// Español: Obtiene y adapta las respuestas combinadas de detalle y especie Pokémon en un modelo de dominio plano
export const fetchPokemonDetail = async (
    idOrName: number | string,
    language: string = 'en'
): Promise<PokemonDetail> => {
    const detailDto = await fetchPokemonDetailDto(idOrName);
    const speciesIdentifier = resolveSpeciesIdentifier(detailDto);

    // English: Resolve species using the canonical species reference with defensive fallback so stats/types/sprites always render
    // Español: Resuelve la especie usando la referencia canónica con respaldo defensivo para que stats/tipos/sprites siempre rendericen
    const speciesDto =
        speciesIdentifier !== null
            ? await fetchPokemonSpeciesDto(speciesIdentifier).catch(
                  (): undefined => undefined
              )
            : undefined;

    return apiToPokemonDetail(detailDto, speciesDto, language);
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
