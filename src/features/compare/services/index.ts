// English: Internal barrel export for compare feature services, adapters, and comparison engine
// Español: Barrel interno de exportación para los servicios, adaptadores y motor del feature compare
export {
    adaptCachedDetailToCompareEntry,
    adaptGraphQlPokemonToCompareEntry,
    adaptRestPokemonToCompareEntry,
} from './compare.adapter';
export type {
    CachedDetailAdaptationResult,
    CachedPokemonDetailSnapshot,
} from './compare.adapter';
export {
    buildCompareDefensiveProfiles,
    buildCompareHeadToHeadSummary,
    buildCompareStatRows,
    buildCompareVerdict,
    computeBestStabMatchup,
} from './compare.engine';
export {
    COMPARE_ENTRY_STALE_TIME_MS,
    fetchComparePokemonEntry,
    fetchComparePokemonFallbackViaRest,
    fetchComparePokemonViaGraphQl,
    resolveCompareSpeciesIdentifier,
} from './compare.service';
