// English: Internal barrel export for pokedex services, adapters, and constants
// Español: Barrel interno de exportación para los servicios, adaptadores y constantes de pokedex
export {
    CANONICAL_POKEMON_TYPES,
    GENERATIONS,
} from './generations.constants';
export {
    MAX_SEARCH_RESULTS,
    NATIONAL_DEX_MAX_SPECIES_ID,
    adaptGenerationDetailToPokemonList,
    adaptNamedResourceToSearchResult,
    adaptNamedResourceToSummary,
    adaptPokemonListToSearchIndex,
    adaptSearchIndexToNationalPokedex,
    adaptTypeDetailToPokemonList,
    adaptTypeListToCatalog,
    extractPokemonIdFromUrl,
    filterAndRankSearchResults,
    isPokemonTypeName,
} from './pokedex.adapter';
export {
    getContrastRatio,
    getRelativeLuminance,
    resolvePokemonCardPalette,
} from './pokemonCardPalette';
export {
    FALLBACK_POKEMON_COLOR_PAIRS,
    POKEMON_PRIMARY_COLORS,
    getPokemonPrimaryColorPair,
} from './pokemonPrimaryColors';
export {
    DEFAULT_POKEMON_TYPE,
    fetchAllPokemonIndex,
    fetchPokemonByGeneration,
    fetchPokemonByType,
    fetchPokemonTypesCatalog,
} from './pokedex.service';
