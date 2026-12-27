// English: Public barrel export for shared API clients, query cache, helpers, and sprite URL builders
// Español: Barrel público de exportación para clientes API compartidos, caché, helpers y constructores de URLs de sprites
export { pokeApiClient } from './pokeApiClient';
export { pokeApiGraphQlClient } from './pokeApiGraphQlClient';
export {
    buildCaseTolerantGraphQlLanguages,
    extractPokeApiResourceId,
    formatPokeApiSlugToTitleCase,
    formatPokemonFormName,
    formatPokemonFormShortLabel,
    getPokeApiLanguageChain,
    normalizePokeApiLanguage,
    normalizeSearchText,
    sanitizePokeApiText,
} from './pokeApiHelpers';
export {
    getContrastRatio,
    getRelativeLuminance,
    resolvePokemonCardPalette,
    resolveTopTierCardPalette,
} from './pokemonCardPalette';
export {
    FALLBACK_POKEMON_COLOR_PAIRS,
    POKEMON_PRIMARY_COLORS,
    getPokemonPrimaryColorPair,
} from './pokemonPrimaryColors';
export {
    ALL_POKEMON_TYPES,
    STATIC_TYPE_DEFENSE_CHART,
    calculateStaticTypeMatchups,
    computeDefensiveSolidityScore,
    createEmptyTypeMatchups,
    getTypeEffectivenessMultiplier,
    isCanonicalPokemonType,
} from './pokemonTypeChart';
export type {
    StaticTypeDefenseRelations,
    TypeMatchupBuckets,
} from './pokemonTypeChart';
export { asyncStoragePersister, queryClient, queryKeys } from './queryClient';
export {
    getItemSpriteUrl,
    getOfficialArtworkUrl,
    getSpriteUrl,
} from './spriteUrls';
