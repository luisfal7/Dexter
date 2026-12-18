// English: Internal barrel export for pokemon-detail services and adapters
// Español: Barrel interno de exportación para los servicios y adaptadores de pokemon-detail
export {
    adaptGraphQlMoveNamesToMap,
    apiToEvolutionPaths,
    apiToPokemonDetail,
    buildCaseTolerantGraphQlLanguages,
    calculateTypeMatchups,
    cleanFlavorText,
    createEmptyTypeMatchups,
    extractPokemonSprites,
    extractResourceIdFromUrl,
    formatMoveFallbackLabel,
    formatSlugToLabel,
    getPokeApiLanguageChain,
    isShinySpriteVariant,
    normalizeDetailLanguage,
    resolveClassicSpriteUrl,
    resolveLocalizedMoveNames,
    resolveLocalizedPokemonName,
    resolvePokemonCryUrl,
    selectDetailHeroSprites,
} from './pokemonDetail.adapter';
export {
    MOVE_NAMES_STALE_TIME_MS,
    fetchLocalizedMoveNamesMap,
    fetchPokemonDetail,
    fetchPokemonDetailDto,
    fetchPokemonEvolutionPaths,
    fetchPokemonSpeciesDto,
    fetchPokemonTypeMatchups,
    resolveSpeciesIdentifier,
} from './pokemonDetail.service';
