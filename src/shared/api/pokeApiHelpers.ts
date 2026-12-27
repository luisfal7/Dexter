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

// English: Canonical Pokémon species with official hyphens, spaces, accents, or punctuation
// Español: Especies canónicas de Pokémon con guiones, espacios, acentos o puntuación oficiales
const CANONICAL_HYPHENATED_SPECIES: Readonly<Record<string, string>> = {
    'ho-oh': 'Ho-Oh',
    'porygon-z': 'Porygon-Z',
    'jangmo-o': 'Jangmo-o',
    'hakamo-o': 'Hakamo-o',
    'kommo-o': 'Kommo-o',
    'type-null': 'Type: Null',
    'mr-mime': 'Mr. Mime',
    'mr-rime': 'Mr. Rime',
    'mime-jr': 'Mime Jr.',
    'tapu-koko': 'Tapu Koko',
    'tapu-lele': 'Tapu Lele',
    'tapu-bulu': 'Tapu Bulu',
    'tapu-fini': 'Tapu Fini',
    'wo-chien': 'Wo-Chien',
    'chien-pao': 'Chien-Pao',
    'ting-lu': 'Ting-Lu',
    'chi-yu': 'Chi-Yu',
    'great-tusk': 'Great Tusk',
    'scream-tail': 'Scream Tail',
    'brute-bonnet': 'Brute Bonnet',
    'flutter-mane': 'Flutter Mane',
    'slither-wing': 'Slither Wing',
    'sandy-shocks': 'Sandy Shocks',
    'roaring-moon': 'Roaring Moon',
    'walking-wake': 'Walking Wake',
    'gouging-fire': 'Gouging Fire',
    'raging-bolt': 'Raging Bolt',
    'iron-treads': 'Iron Treads',
    'iron-bundle': 'Iron Bundle',
    'iron-hands': 'Iron Hands',
    'iron-jugulis': 'Iron Jugulis',
    'iron-moth': 'Iron Moth',
    'iron-thorns': 'Iron Thorns',
    'iron-valiant': 'Iron Valiant',
    'iron-leaves': 'Iron Leaves',
    'iron-boulder': 'Iron Boulder',
    'iron-crown': 'Iron Crown',
    'nidoran-f': 'Nidoran♀',
    'nidoran-m': 'Nidoran♂',
    farfetchd: "Farfetch'd",
    sirfetchd: "Sirfetch'd",
    flabebe: 'Flabébé',
};

// English: Canonical species prefixes sorted longest-first for matching regional/alternate forms of hyphenated species
// Español: Prefijos de especies canónicas ordenados de mayor a menor longitud para formas alternas con guion
const CANONICAL_SPECIES_PREFIXES: readonly string[] = Object.keys(
    CANONICAL_HYPHENATED_SPECIES
).sort((first, second) => second.length - first.length);

// English: Known PokéAPI form suffix table ordered longest-first to cleanly peel single and chained suffixes
// Español: Tabla de sufijos de forma conocidos de PokéAPI ordenada de mayor a menor longitud para sufijos simples y dobles
const KNOWN_FORM_SUFFIXES: readonly {
    readonly suffix: string;
    readonly label: string;
}[] = [
    { suffix: '-limited-build', label: 'Limited Build' },
    { suffix: '-sprinting-build', label: 'Sprinting Build' },
    { suffix: '-swimming-build', label: 'Swimming Build' },
    { suffix: '-gliding-build', label: 'Gliding Build' },
    { suffix: '-wellspring-mask', label: 'Wellspring Mask' },
    { suffix: '-hearthflame-mask', label: 'Hearthflame Mask' },
    { suffix: '-cornerstone-mask', label: 'Cornerstone Mask' },
    { suffix: '-family-of-three', label: 'Family of Three' },
    { suffix: '-family-of-four', label: 'Family of Four' },
    { suffix: '-three-segment', label: 'Three-Segment' },
    { suffix: '-two-segment', label: 'Two-Segment' },
    { suffix: '-low-power-mode', label: 'Low-Power Mode' },
    { suffix: '-drive-mode', label: 'Drive Mode' },
    { suffix: '-aquatic-mode', label: 'Aquatic Mode' },
    { suffix: '-glide-mode', label: 'Glide Mode' },
    { suffix: '-single-strike', label: 'Single Strike' },
    { suffix: '-rapid-strike', label: 'Rapid Strike' },
    { suffix: '-combat-breed', label: 'Combat Breed' },
    { suffix: '-blaze-breed', label: 'Blaze Breed' },
    { suffix: '-aqua-breed', label: 'Aqua Breed' },
    { suffix: '-dusk-mane', label: 'Dusk Mane' },
    { suffix: '-dawn-wings', label: 'Dawn Wings' },
    { suffix: '-white-striped', label: 'White-Striped' },
    { suffix: '-blue-striped', label: 'Blue-Striped' },
    { suffix: '-red-striped', label: 'Red-Striped' },
    { suffix: '-eternamax', label: 'Eternamax' },
    { suffix: '-bloodmoon', label: 'Bloodmoon' },
    { suffix: '-incarnate', label: 'Incarnate' },
    { suffix: '-standard', label: 'Standard' },
    { suffix: '-terastal', label: 'Terastal' },
    { suffix: '-complete', label: 'Complete' },
    { suffix: '-crowned', label: 'Crowned' },
    { suffix: '-therian', label: 'Therian' },
    { suffix: '-unbound', label: 'Unbound' },
    { suffix: '-stellar', label: 'Stellar' },
    { suffix: '-low-key', label: 'Low Key' },
    { suffix: '-mega-x', label: 'Mega X' },
    { suffix: '-mega-y', label: 'Mega Y' },
    { suffix: '-primal', label: 'Primal' },
    { suffix: '-origin', label: 'Origin' },
    { suffix: '-paldea', label: 'Paldean' },
    { suffix: '-shadow', label: 'Shadow Rider' },
    { suffix: '-alola', label: 'Alolan' },
    { suffix: '-galar', label: 'Galarian' },
    { suffix: '-hisui', label: 'Hisuian' },
    { suffix: '-ultra', label: 'Ultra' },
    { suffix: '-black', label: 'Black' },
    { suffix: '-white', label: 'White' },
    { suffix: '-amped', label: 'Amped' },
    { suffix: '-totem', label: 'Totem' },
    { suffix: '-mega', label: 'Mega' },
    { suffix: '-gmax', label: 'Gigantamax' },
    { suffix: '-dusk', label: 'Dusk' },
    { suffix: '-dawn', label: 'Dawn' },
    { suffix: '-ice', label: 'Ice Rider' },
    { suffix: '-zen', label: 'Zen' },
];

// English: Percentage form tokens normalized with a trailing % sign (e.g. Zygarde 10% and 50%)
// Español: Tokens numéricos de forma en porcentaje normalizados con % final (ej. Zygarde 10% y 50%)
const PERCENTAGE_FORM_TOKENS: Readonly<Record<string, string>> = {
    '10': '10%',
    '50': '50%',
};

// English: Formats an unmapped residual form segment while preserving percentage tokens such as 10% and 50%
// Español: Formatea un segmento residual de forma no mapeado preservando tokens de porcentaje como 10% y 50%
const formatResidualFormSegment = (rawSegment: string): string => {
    const normalized = rawSegment.trim().toLowerCase();
    const directPercentage = PERCENTAGE_FORM_TOKENS[normalized];
    if (directPercentage) {
        return directPercentage;
    }

    return normalized
        .split('-')
        .filter((token) => token.length > 0)
        .map((token) => {
            const percentageToken = PERCENTAGE_FORM_TOKENS[token];
            if (percentageToken) {
                return percentageToken;
            }
            return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
        })
        .join(' ');
};

// English: Resolves a form remainder string by peeling chained known suffixes and formatting any residual tokens cleanly
// Español: Resuelve una cadena residual de forma desprendiendo sufijos conocidos encadenados y formateando tokens restantes
const formatFormSegments = (rawFormSlug: string): string[] => {
    let remaining = rawFormSlug.trim().toLowerCase();
    const peeledLabels: string[] = [];

    let didPeel = true;
    while (didPeel && remaining.length > 0) {
        didPeel = false;
        const prefixed = `-${remaining}`;
        for (const entry of KNOWN_FORM_SUFFIXES) {
            if (prefixed === entry.suffix) {
                peeledLabels.unshift(entry.label);
                remaining = '';
                didPeel = true;
                break;
            }
            if (remaining.endsWith(entry.suffix)) {
                peeledLabels.unshift(entry.label);
                remaining = remaining.slice(
                    0,
                    remaining.length - entry.suffix.length
                );
                didPeel = true;
                break;
            }
        }
    }

    if (remaining.length > 0) {
        peeledLabels.unshift(formatResidualFormSegment(remaining));
    }

    return peeledLabels;
};

// English: Formats only the short form label for a Pokémon slug relative to its species, or null for the base form
// Español: Formatea solo la etiqueta corta de forma para un slug de Pokémon respecto a su especie, o null si es la base
export const formatPokemonFormShortLabel = (
    pokemonSlug: string,
    speciesSlug?: string
): string | null => {
    const normalizedPokemon = pokemonSlug.trim().toLowerCase();
    if (normalizedPokemon.length === 0) {
        return null;
    }

    const normalizedSpecies = speciesSlug?.trim().toLowerCase() ?? '';
    if (normalizedSpecies.length > 0) {
        if (normalizedPokemon === normalizedSpecies) {
            return null;
        }

        if (normalizedPokemon.startsWith(`${normalizedSpecies}-`)) {
            const formRemainder = normalizedPokemon.slice(normalizedSpecies.length + 1);
            if (formRemainder.length === 0) {
                return null;
            }
            const formParts = formatFormSegments(formRemainder);
            return formParts.length > 0 ? formParts.join(' · ') : null;
        }
    }

    // English: Base hyphenated/canonical species without form suffix return null so UI shows localized Original label
    // Español: Especies canónicas con guion sin sufijo de forma devuelven null para que la UI muestre Original localizado
    if (CANONICAL_HYPHENATED_SPECIES[normalizedPokemon]) {
        return null;
    }

    for (const speciesPrefix of CANONICAL_SPECIES_PREFIXES) {
        if (normalizedPokemon.startsWith(`${speciesPrefix}-`)) {
            const formRemainder = normalizedPokemon.slice(speciesPrefix.length + 1);
            if (formRemainder.length > 0) {
                const formParts = formatFormSegments(formRemainder);
                return formParts.length > 0 ? formParts.join(' · ') : null;
            }
        }
    }

    if (!normalizedPokemon.includes('-')) {
        return null;
    }

    // English: Peel chained known suffixes from the end when speciesSlug was omitted
    // Español: Desprende sufijos conocidos encadenados desde el final cuando speciesSlug se omitió
    let remainingBase = normalizedPokemon;
    const peeledSuffixes: string[] = [];

    let didMatchSuffix = true;
    while (didMatchSuffix) {
        didMatchSuffix = false;
        for (const entry of KNOWN_FORM_SUFFIXES) {
            if (
                remainingBase.endsWith(entry.suffix) &&
                remainingBase.length > entry.suffix.length
            ) {
                peeledSuffixes.unshift(entry.label);
                remainingBase = remainingBase.slice(
                    0,
                    remainingBase.length - entry.suffix.length
                );
                didMatchSuffix = true;
                break;
            }
        }
    }

    if (peeledSuffixes.length > 0) {
        if (
            CANONICAL_HYPHENATED_SPECIES[remainingBase] ||
            !remainingBase.includes('-')
        ) {
            return peeledSuffixes.join(' · ');
        }

        const firstHyphenIndex = remainingBase.indexOf('-');
        const middleForm = remainingBase.slice(firstHyphenIndex + 1);
        const combinedParts = [
            formatResidualFormSegment(middleForm),
            ...peeledSuffixes,
        ];
        return combinedParts.join(' · ');
    }

    const firstHyphenIndex = normalizedPokemon.indexOf('-');
    const formSegment = normalizedPokemon.slice(firstHyphenIndex + 1);
    return formSegment.length > 0 ? formatResidualFormSegment(formSegment) : null;
};

// English: Formats any PokéAPI Pokémon slug into a clean human-readable display name including compound forms
// Español: Formatea cualquier slug de PokéAPI en un nombre legible limpio incluyendo formas simples y compuestas
export const formatPokemonFormName = (rawSlug: string): string => {
    const slug = rawSlug.trim().toLowerCase();
    if (slug.length === 0) {
        return '';
    }

    const directCanonical = CANONICAL_HYPHENATED_SPECIES[slug];
    if (directCanonical) {
        return directCanonical;
    }

    // English: Match alternate forms of canonical hyphenated/special species (e.g. mr-mime-galar, farfetchd-galar)
    // Español: Detecta formas alternas de especies canónicas con guion/puntuación (ej. mr-mime-galar, farfetchd-galar)
    for (const speciesPrefix of CANONICAL_SPECIES_PREFIXES) {
        if (slug.startsWith(`${speciesPrefix}-`)) {
            const baseLabel = CANONICAL_HYPHENATED_SPECIES[speciesPrefix];
            const formRemainder = slug.slice(speciesPrefix.length + 1);
            if (baseLabel && formRemainder.length > 0) {
                const formParts = formatFormSegments(formRemainder);
                return `${baseLabel} (${formParts.join(' · ')})`;
            }
        }
    }

    if (!slug.includes('-')) {
        return formatPokeApiSlugToTitleCase(slug);
    }

    // English: Peel one or more trailing known suffixes to preserve chained forms (e.g. urshifu-rapid-strike-gmax)
    // Español: Desprende uno o más sufijos conocidos finales para preservar formas compuestas (ej. urshifu-rapid-strike-gmax)
    let remainingBase = slug;
    const peeledSuffixes: string[] = [];

    let didMatchSuffix = true;
    while (didMatchSuffix) {
        didMatchSuffix = false;
        for (const entry of KNOWN_FORM_SUFFIXES) {
            if (
                remainingBase.endsWith(entry.suffix) &&
                remainingBase.length > entry.suffix.length
            ) {
                peeledSuffixes.unshift(entry.label);
                remainingBase = remainingBase.slice(
                    0,
                    remainingBase.length - entry.suffix.length
                );
                didMatchSuffix = true;
                break;
            }
        }
    }

    if (peeledSuffixes.length > 0) {
        const canonicalBase = CANONICAL_HYPHENATED_SPECIES[remainingBase];
        if (canonicalBase) {
            return `${canonicalBase} (${peeledSuffixes.join(' · ')})`;
        }

        if (!remainingBase.includes('-')) {
            return `${formatPokeApiSlugToTitleCase(remainingBase)} (${peeledSuffixes.join(' · ')})`;
        }

        // English: Remaining base still has an unmapped form segment before the peeled suffix (e.g. pikachu-alola-cap)
        // Español: La base restante conserva un segmento de forma no mapeado antes del sufijo (ej. pikachu-alola-cap)
        const firstHyphenIndex = remainingBase.indexOf('-');
        const rootSpecies = remainingBase.slice(0, firstHyphenIndex);
        const middleForm = remainingBase.slice(firstHyphenIndex + 1);
        const combinedParts = [
            formatPokeApiSlugToTitleCase(middleForm),
            ...peeledSuffixes,
        ];
        return `${formatPokeApiSlugToTitleCase(rootSpecies)} (${combinedParts.join(' · ')})`;
    }

    // English: Deterministic universal fallback Base (Form) ensuring zero raw hyphens remain
    // Español: Respaldo determinista universal Base (Form) garantizando cero guiones crudos residuales
    const firstHyphenIndex = slug.indexOf('-');
    const baseSegment = slug.slice(0, firstHyphenIndex);
    const formSegment = slug.slice(firstHyphenIndex + 1);

    return `${formatPokeApiSlugToTitleCase(baseSegment)} (${formatPokeApiSlugToTitleCase(formSegment)})`;
};
