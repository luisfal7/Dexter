// English: Internal barrel export for pokemon-detail services and adapters
// Español: Barrel interno de exportación para los servicios y adaptadores de pokemon-detail
export {
    apiToEvolutionPaths,
    apiToPokemonDetail,
    calculateTypeMatchups,
    cleanFlavorText,
    createEmptyTypeMatchups,
    extractResourceIdFromUrl,
    formatSlugToLabel,
    resolveClassicSpriteUrl,
    resolvePokemonCryUrl,
} from './pokemonDetail.adapter';
export {
    fetchPokemonDetail,
    fetchPokemonDetailDto,
    fetchPokemonEvolutionPaths,
    fetchPokemonSpeciesDto,
    fetchPokemonTypeMatchups,
    resolveSpeciesIdentifier,
} from './pokemonDetail.service';
