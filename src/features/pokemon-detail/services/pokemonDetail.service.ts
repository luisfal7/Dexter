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
} from './pokemonDetail.adapter';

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

    // English: Gracefully tolerate alternate forms whose numeric ID does not have a matching species endpoint
    // Español: Tolera de forma segura formas alternas cuyo ID numérico no tenga endpoint de especie equivalente
    const speciesDto = await fetchPokemonSpeciesDto(detailDto.id).catch(
        (): undefined => undefined
    );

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
