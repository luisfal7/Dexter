// English: Internal barrel export for favorites services and adapters
// Español: Barrel interno de exportación para los servicios y adaptadores de favorites
export {
    CANONICAL_POKEMON_TYPES,
    UNKNOWN_FAVORITE_GROUP_KEY,
    adaptGraphQlFavoritesToDomain,
    graphQlToFavoritePokemon,
    groupAndSortFavorites,
    needsFavoriteEnrichment,
    restDetailToFavoritePokemon,
} from './favorites.adapter';
export {
    fetchFavoritesMetadataByIds,
    fetchFavoritesMetadataViaGraphQl,
    fetchFavoritesMetadataViaRest,
} from './favorites.service';
