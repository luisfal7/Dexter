// English: Supported application UI language codes in canonical order matching all 10 official PokeAPI languages
// Español: Códigos de idioma de interfaz soportados en orden canónico cubriendo los 10 idiomas oficiales de PokéAPI
export const SUPPORTED_APP_LANGUAGES = [
    'en',
    'es',
    'pt',
    'fr',
    'de',
    'it',
    'ja',
    'ko',
    'zh-Hans',
    'zh-Hant',
] as const;

// English: Union type of all supported application language codes
// Español: Tipo unión de todos los códigos de idioma soportados por la aplicación
export type SupportedAppLanguage = (typeof SUPPORTED_APP_LANGUAGES)[number];

// English: Supported persisted language preference values (automatic OS detection or manual override)
// Español: Valores soportados de preferencia de idioma persistida (detección automática del SO o selección manual)
export const LANGUAGE_PREFERENCES = ['system', ...SUPPORTED_APP_LANGUAGES] as const;

// English: Union type representing the user's persisted language preference
// Español: Tipo unión que representa la preferencia de idioma persistida por el usuario
export type LanguagePreference = (typeof LANGUAGE_PREFERENCES)[number];

// English: Lookup set for O(1) exact validation of canonical supported application language codes
// Español: Conjunto de búsqueda para validación exacta O(1) de códigos canónicos de idioma soportados
const SUPPORTED_APP_LANGUAGE_SET: ReadonlySet<string> = new Set<string>(
    SUPPORTED_APP_LANGUAGES
);

// English: Lookup set of single-subtag supported languages normalized directly from their primary BCP-47 subtag
// Español: Conjunto de búsqueda de idiomas soportados de subtag simple normalizados desde su subtag primario BCP-47
const SIMPLE_SUPPORTED_LANGUAGES: ReadonlySet<string> = new Set<string>([
    'en',
    'es',
    'pt',
    'fr',
    'de',
    'it',
    'ja',
    'ko',
]);

// English: Subtag and region markers identifying Traditional Chinese (zh-Hant)
// Español: Marcadores de subtag y región que identifican Chino Tradicional (zh-Hant)
const TRADITIONAL_CHINESE_MARKERS: ReadonlySet<string> = new Set<string>([
    'hant',
    'tw',
    'hk',
    'mo',
]);

// English: Subtag and region markers identifying Simplified Chinese (zh-Hans)
// Español: Marcadores de subtag y región que identifican Chino Simplificado (zh-Hans)
const SIMPLIFIED_CHINESE_MARKERS: ReadonlySet<string> = new Set<string>([
    'hans',
    'cn',
    'sg',
]);

// English: Primary BCP-47 language subtag for Chinese locales requiring script/region disambiguation
// Español: Subtag primario BCP-47 para locales chinos que requieren desambiguación por script o región
const CHINESE_PRIMARY_SUBTAG = 'zh';

// English: Type guard verifying exact canonical membership in SUPPORTED_APP_LANGUAGES (including zh-Hans and zh-Hant)
// Español: Type guard que verifica pertenencia canónica exacta en SUPPORTED_APP_LANGUAGES (incluyendo zh-Hans y zh-Hant)
export const isSupportedAppLanguage = (
    value: string | null | undefined
): value is SupportedAppLanguage => {
    if (!value) {
        return false;
    }

    return SUPPORTED_APP_LANGUAGE_SET.has(value.trim());
};

// English: Deterministic BCP-47 normalizer mapping OS tags/scripts/regions to a SupportedAppLanguage or null
// Español: Normalizador determinista BCP-47 que mapea etiquetas/scripts/regiones del SO a SupportedAppLanguage o null
export const normalizeAppLanguage = (
    rawTag: string | null | undefined,
    regionCode?: string | null
): SupportedAppLanguage | null => {
    if (!rawTag) {
        return null;
    }

    const parts = rawTag
        .trim()
        .replace(/_/g, '-')
        .toLowerCase()
        .split('-')
        .filter((part) => part.length > 0);

    if (parts.length === 0) {
        return null;
    }

    const primary = parts[0];

    if (primary === CHINESE_PRIMARY_SUBTAG) {
        const subtags = parts.slice(1);
        const normalizedRegion = regionCode?.trim().toLowerCase() ?? '';

        const hasTraditionalMarker =
            subtags.some((tag) => TRADITIONAL_CHINESE_MARKERS.has(tag)) ||
            TRADITIONAL_CHINESE_MARKERS.has(normalizedRegion);

        if (hasTraditionalMarker) {
            return 'zh-Hant';
        }

        const hasSimplifiedMarker =
            subtags.some((tag) => SIMPLIFIED_CHINESE_MARKERS.has(tag)) ||
            SIMPLIFIED_CHINESE_MARKERS.has(normalizedRegion);

        if (hasSimplifiedMarker) {
            return 'zh-Hans';
        }

        return 'zh-Hans';
    }

    if (SIMPLE_SUPPORTED_LANGUAGES.has(primary) && isSupportedAppLanguage(primary)) {
        return primary;
    }

    return null;
};
