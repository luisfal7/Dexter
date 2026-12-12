// English: Internal barrel export for pokedex services, adapters, and constants
// Español: Barrel interno de exportación para los servicios, adaptadores y constantes de pokedex
export {
    CANONICAL_POKEMON_TYPES,
    GENERATIONS,
} from './generations.constants';
export {
    MAX_SEARCH_RESULTS,
    adaptGenerationDetailToPokemonList,
    adaptNamedResourceToSearchResult,
    adaptNamedResourceToSummary,
    adaptPokemonListToSearchIndex,
    adaptTypeDetailToPokemonList,
    adaptTypeListToCatalog,
    extractPokemonIdFromUrl,
    filterAndRankSearchResults,
    isPokemonTypeName,
} from './pokedex.adapter';
export {
    DEFAULT_POKEMON_TYPE,
    fetchAllPokemonIndex,
    fetchPokemonByGeneration,
    fetchPokemonByType,
    fetchPokemonTypesCatalog,
} from './pokedex.service';
