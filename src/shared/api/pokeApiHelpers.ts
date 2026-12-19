import {
    normalizeAppLanguage,
    type SupportedAppLanguage,
} from '@/shared/types';

// English: Default fallback language code used across PokeAPI localization helpers
// Español: Código de idioma de respaldo predeterminado usado en los helpers de localización de PokéAPI
const DEFAULT_POKEAPI_LANGUAGE: SupportedAppLanguage = 'en';

// English: Ordered PokeAPI language fallback chains covering all 10 supported application languages
// Español: Cadenas ordenadas de respaldo de idiomas en PokéAPI cubriendo los 10 idiomas soportados de la app
const POKEAPI_LANGUAGE_CHAINS: Readonly<Record<SupportedAppLanguage, readonly string[]>> = {
    en: ['en'],
    es: ['es', 'en'],
    pt: ['pt-br', 'pt', 'en'],
    fr: ['fr', 'en'],
    de: ['de', 'en'],
    it: ['it', 'en'],
    ja: ['ja', 'ja-Hrkt', 'en'],
    ko: ['ko', 'en'],
    'zh-Hans': ['zh-Hans', 'en'],
    'zh-Hant': ['zh-Hant', 'en'],
};

// English: Strict regex extracting the trailing numeric ID segment from a PokeAPI resource URL
// Español: Expresión regular estricta que extrae el segmento numérico final de una URL de recurso de PokéAPI
const POKEAPI_RESOURCE_ID_REGEX = /\/(\d+)\/?$/;

// English: Unicode combining diacritical mark range removed after NFD normalization for accent-insensitive search
// Español: Rango Unicode de marcas diacríticas combinadas eliminadas tras normalización NFD para búsqueda sin acentos
const COMBINING_DIACRITICS_REGEX = /[\u0300-\u036f]/g;

// English: Normalizes any raw locale tag into a canonical SupportedAppLanguage with English fallback
// Español: Normaliza cualquier etiqueta de locale cruda a un SupportedAppLanguage canónico con respaldo inglés
export const normalizePokeApiLanguage = (language?: string): SupportedAppLanguage => {
    return normalizeAppLanguage(language) ?? DEFAULT_POKEAPI_LANGUAGE;
};

// English: Returns the ordered PokeAPI language priority chain for localized names and descriptions
// Español: Devuelve la cadena ordenada de prioridad de idiomas en PokéAPI para nombres y descripciones localizados
export const getPokeApiLanguageChain = (language?: string): readonly string[] => {
    return POKEAPI_LANGUAGE_CHAINS[normalizePokeApiLanguage(language)];
};

// English: Expands a PokeAPI language chain with lowercase variants for case-sensitive GraphQL _in filters
// Español: Expande una cadena de idiomas PokéAPI con variantes en minúsculas para filtros _in case-sensitive en GraphQL
export const buildCaseTolerantGraphQlLanguages = (
    languageChain: readonly string[]
): string[] => {
    const expanded: string[] = [];
    const seen = new Set<string>();

    for (const rawCode of languageChain) {
        const trimmed = rawCode.trim();
        if (trimmed.length === 0) {
            continue;
        }

        if (!seen.has(trimmed)) {
            seen.add(trimmed);
            expanded.push(trimmed);
        }

        const lower = trimmed.toLowerCase();
        if (!seen.has(lower)) {
            seen.add(lower);
            expanded.push(lower);
        }
    }

    return expanded;
};

// English: Safely extracts the trailing numeric ID from a PokeAPI resource URL or returns null
// Español: Extrae de forma segura el ID numérico final de una URL de recurso de PokéAPI o devuelve null
export const extractPokeApiResourceId = (url: string): number | null => {
    const match = POKEAPI_RESOURCE_ID_REGEX.exec(url);
    if (!match?.[1]) {
        return null;
    }

    const parsedId = Number.parseInt(match[1], 10);
    return Number.isNaN(parsedId) ? null : parsedId;
};

// English: Strips line breaks, form feeds, and repeated whitespace from raw PokeAPI descriptions
// Español: Elimina saltos de línea, saltos de página y espacios repetidos de descripciones crudas de PokéAPI
export const sanitizePokeApiText = (rawText: string): string => {
    return rawText
        .replace(/[\n\f\r]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
};

// English: Normalizes text for fast case-insensitive and accent-insensitive substring search across all 10 languages
// Español: Normaliza texto para búsqueda rápida insensible a mayúsculas y acentos en los 10 idiomas
export const normalizeSearchText = (rawText: string): string => {
    return rawText
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(COMBINING_DIACRITICS_REGEX, '');
};

// English: Formats a kebab-case PokeAPI slug into readable Title Case as a clean fallback label
// Español: Formatea un slug kebab-case de PokéAPI a Title Case legible como etiqueta limpia de respaldo
export const formatPokeApiSlugToTitleCase = (slug: string): string => {
    return slug
        .trim()
        .split('-')
        .filter((segment) => segment.length > 0)
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase())
        .join(' ');
};
