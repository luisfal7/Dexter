// English: Public barrel export for shared domain types and language constants
// Español: Barrel público de exportación para los tipos de dominio compartidos y constantes de idioma
export {
    LANGUAGE_PREFERENCES,
    SUPPORTED_APP_LANGUAGES,
    isSupportedAppLanguage,
    normalizeAppLanguage,
} from './language.types';
export type {
    LanguagePreference,
    SupportedAppLanguage,
} from './language.types';
export type {
    FavoritePokemon,
    NamedApiResource,
    PokemonCardPalette,
    PokemonColorPair,
    PokemonSummary,
    PokemonTypeName,
    TopTierCardPalette,
} from './pokemon.types';
export {
    DEFAULT_THEME_PREFERENCE,
    THEME_PREFERENCES,
    isThemePreference,
    normalizeThemePreference,
    resolveEffectiveTheme,
} from './theme.types';
export type { ResolvedTheme, ThemePreference } from './theme.types';
