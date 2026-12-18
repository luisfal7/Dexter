// English: Public barrel export for shared global client-state stores and migration utilities
// Español: Barrel público de exportación para los stores globales compartidos y utilidades de migración
export {
    FAVORITES_STORE_VERSION,
    migratePersistedFavorites,
    useFavoritesStore,
} from './useFavoritesStore';
export type {
    FavoritePokemonInput,
    FavoritesStore,
    PersistedFavoritesState,
} from './useFavoritesStore';
export {
    DEFAULT_LANGUAGE_PREFERENCE,
    LANGUAGE_STORE_VERSION,
    migratePersistedLanguage,
    useLanguageStore,
} from './useLanguageStore';
export type {
    LanguageStore,
    PersistedLanguageState,
} from './useLanguageStore';
