// English: Public barrel export for shared global client-state stores and migration utilities
// Español: Barrel público de exportación para los stores globales compartidos y utilidades de migración
export {
    MAX_COMPARE_SLOTS,
    MIN_COMPARE_SLOTS,
    buildComparePositionMap,
    useCompareStore,
} from './useCompareStore';
export type {
    CompareAddResult,
    CompareReplaceResult,
    CompareSelectionSummary,
    CompareStoreState,
    CompareToggleResult,
} from './useCompareStore';
export {
    FAVORITES_STORE_VERSION,
    buildFavoriteIdSet,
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
export {
    DEFAULT_THEME_PREFERENCE,
    THEME_STORE_VERSION,
    migratePersistedTheme,
    useThemeStore,
} from './useThemeStore';
export type { PersistedThemeState, ThemeStore } from './useThemeStore';
