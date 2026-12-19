import { getOfficialArtworkUrl } from '@/shared/api';
import {
    normalizeAppLanguage,
    type PokemonTypeName,
    type SupportedAppLanguage,
} from '@/shared/types';
import type {
    AbilityDetailDto,
    AbilityGraphQlRowDto,
    EvolutionChainNodeDto,
    EvolutionChainResponseDto,
    EvolutionDetailDto,
    FlavorTextEntryDto,
    MoveDetailDto,
    MoveEffectEntryDto,
    MoveFlavorTextEntryDto,
    MoveGraphQlRowDto,
    PokemonCriesDto,
    PokemonDetailDto,
    PokemonSpeciesDto,
    TypeRelationsDetailDto,
} from '../types/pokemonDetail.dto';
import type {
    EvolutionStage,
    EvolutionTimeOfDay,
    EvolutionTriggerCondition,
    MoveMechanicsDetail,
    MoveStatChangeItem,
    MoveStatKey,
    PokemonAbilityDetail,
    PokemonAbilitySlot,
    PokemonAbilitySummary,
    PokemonBreedingProfile,
    PokemonDetail,
    PokemonEggGroupKey,
    PokemonEvYieldItem,
    PokemonGrowthRateKey,
    PokemonMoveCatalogEntry,
    PokemonMoveDamageClass,
    PokemonMoveDetail,
    PokemonMoveLearnEntry,
    PokemonMoveLearnMethod,
    PokemonMoveSummary,
    PokemonSpeciesSpecialKind,
    PokemonSpriteCategory,
    PokemonSpriteItem,
    PokemonSpriteVariant,
    PokemonStatItem,
    PokemonStatKey,
    PokemonTrainingProfile,
    TypeMatchupGroups,
} from '../types/pokemonDetail.types';

// English: Unit conversion divisors for PokeAPI measurements (decimeters to meters, hectograms to kilograms)
// Español: Divisores de conversión de unidades para medidas de PokéAPI (decímetros a metros, hectogramos a kilogramos)
const DECIMETERS_PER_METER = 10;
const HECTOGRAMS_PER_KILOGRAM = 10;

// English: Default fallback language code when selecting Pokédex flavor descriptions and names
// Español: Código de idioma de respaldo predeterminado al seleccionar descripciones y nombres de la Pokédex
const FALLBACK_LANGUAGE_CODE: SupportedAppLanguage = 'en';

// English: PokeAPI ID threshold starting at which entries represent alternate forms
// Español: Umbral de ID de PokéAPI a partir del cual las entradas representan formas alternas
const ALTERNATE_FORM_ID_THRESHOLD = 10_000;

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

// English: Safe regex extracting the trailing numeric ID from a PokeAPI species URL
// Español: Expresión regular segura que extrae el ID numérico final de una URL de especie de PokéAPI
const POKEAPI_ID_REGEX = /\/(\d+)\/?$/;

// English: PokeAPI numeric codes for gender and relative physical stats evolution requirements
// Español: Códigos numéricos de PokéAPI para requisitos evolutivos de género y estadísticas físicas relativas
const EVOLUTION_GENDER_FEMALE = 1;
const EVOLUTION_GENDER_MALE = 2;
const RELATIVE_STATS_ATK_GT_DEF = 1;
const RELATIVE_STATS_DEF_GT_ATK = -1;
const RELATIVE_STATS_ATK_EQ_DEF = 0;

// English: Defensive type effectiveness multiplier constants
// Español: Constantes de multiplicadores de efectividad defensiva de tipos
const MULTIPLIER_SUPER_WEAK = 4;
const MULTIPLIER_WEAK = 2;
const MULTIPLIER_NORMAL = 1;
const MULTIPLIER_RESISTANT = 0.5;
const MULTIPLIER_SUPER_RESISTANT = 0.25;
const MULTIPLIER_IMMUNE = 0;

// English: Factor constants applied when combining dual-type defensive damage relations
// Español: Constantes de factores aplicadas al combinar relaciones de daño defensivo de doble tipo
const DOUBLE_DAMAGE_FACTOR = 2;
const HALF_DAMAGE_FACTOR = 0.5;
const NO_DAMAGE_FACTOR = 0;

// English: Complete canonical set of 18 elemental types used to initialize the defensive matchup matrix
// Español: Conjunto canónico completo de los 18 tipos elementales usado para inicializar la matriz defensiva
const ALL_POKEMON_TYPES: readonly PokemonTypeName[] = [
    'normal',
    'fire',
    'water',
    'electric',
    'grass',
    'ice',
    'fighting',
    'poison',
    'ground',
    'flying',
    'psychic',
    'bug',
    'rock',
    'ghost',
    'dragon',
    'steel',
    'dark',
    'fairy',
] as const;

// English: Lookup set for O(1) validation of canonical elemental type names
// Español: Conjunto de búsqueda para validación O(1) de nombres canónicos de tipos elementales
const CANONICAL_TYPE_SET: ReadonlySet<string> = new Set<string>(ALL_POKEMON_TYPES);

// English: Mapping from PokeAPI kebab-case stat names to normalized camelCase stat keys
// Español: Mapeo desde nombres de estadísticas en kebab-case de PokéAPI a claves normalizadas en camelCase
const STAT_KEY_MAP: Readonly<Record<string, PokemonStatKey>> = {
    hp: 'hp',
    attack: 'attack',
    defense: 'defense',
    'special-attack': 'specialAttack',
    'special-defense': 'specialDefense',
    speed: 'speed',
};

// English: Extended stat key mapping including accuracy and evasion for move stat stage changes
// Español: Mapeo extendido de claves de estadísticas incluyendo precisión y evasión para cambios de etapa en movimientos
const MOVE_STAT_KEY_MAP: Readonly<Record<string, MoveStatKey>> = {
    ...STAT_KEY_MAP,
    accuracy: 'accuracy',
    evasion: 'evasion',
};

// English: Sentinel PokeAPI ailment slugs representing the absence of a status condition
// Español: Slugs centinela de estado alterado en PokéAPI que representan ausencia de condición de estado
const NO_AILMENT_SLUG = 'none';
const UNKNOWN_AILMENT_SLUG = 'unknown';

// English: Global regex matching the PokeAPI effect chance placeholder token inside effect_entries
// Español: Expresión regular global que detecta el marcador de probabilidad de efecto dentro de effect_entries
const EFFECT_CHANCE_PLACEHOLDER_REGEX = /\$effect_chance/g;

// English: Default fallback numeric value for absent or non-finite move mechanic counters
// Español: Valor numérico predeterminado de respaldo para contadores de mecánicas ausentes o no finitos
const DEFAULT_NUMERIC_MECHANIC = 0;

// English: Constants used to normalize capture rate percentage, gender distribution, EV yields, and egg hatch steps
// Español: Constantes usadas para normalizar porcentaje de captura, distribución de género, EVs y pasos de eclosión
const MAX_CAPTURE_RATE = 255;
const CAPTURE_RATE_PERCENT_SCALE = 1000;
const CAPTURE_RATE_PERCENT_DIVISOR = 10;
const GENDERLESS_RATE = -1;
const MIN_GENDER_RATE = 0;
const MAX_GENDER_RATE = 8;
const FULL_PERCENT = 100;
const HATCH_STEPS_PER_CYCLE = 255;
const HATCH_CYCLE_OFFSET = 1;
const MIN_VALID_EV_EFFORT = 1;
const NO_EGGS_GROUP_KEY: PokemonEggGroupKey = 'noEggs';

// English: Mapping from PokeAPI growth_rate slugs to normalized camelCase i18n keys
// Español: Mapeo desde slugs growth_rate de PokéAPI a claves i18n normalizadas en camelCase
const GROWTH_RATE_KEY_MAP: Readonly<Record<string, PokemonGrowthRateKey>> = {
    slow: 'slow',
    medium: 'medium',
    fast: 'fast',
    'medium-slow': 'mediumSlow',
    'slow-then-very-fast': 'slowThenVeryFast',
    'fast-then-very-slow': 'fastThenVerySlow',
};

// English: Mapping from the 15 canonical PokeAPI egg_group slugs to normalized camelCase i18n keys
// Español: Mapeo desde los 15 slugs canónicos egg_group de PokéAPI a claves i18n normalizadas en camelCase
const EGG_GROUP_KEY_MAP: Readonly<Record<string, PokemonEggGroupKey>> = {
    monster: 'monster',
    water1: 'water1',
    bug: 'bug',
    flying: 'flying',
    ground: 'ground',
    fairy: 'fairy',
    plant: 'plant',
    humanshape: 'humanshape',
    water3: 'water3',
    mineral: 'mineral',
    indeterminate: 'indeterminate',
    water2: 'water2',
    ditto: 'ditto',
    dragon: 'dragon',
    'no-eggs': 'noEggs',
};

// English: Defensive type relation lists for a single defending elemental type in the static Gen VI–IX matrix
// Español: Listas de relaciones defensivas para un tipo elemental defensor en la matriz estática Gen VI–IX
interface StaticTypeDefenseRelations {
    readonly doubleDamageFrom: readonly PokemonTypeName[];
    readonly halfDamageFrom: readonly PokemonTypeName[];
    readonly noDamageFrom: readonly PokemonTypeName[];
}

// English: Immutable official Gen VI–IX defensive type effectiveness chart covering all 18 canonical Pokémon types
// Español: Tabla oficial inmutable de efectividad defensiva Gen VI–IX cubriendo los 18 tipos canónicos de Pokémon
export const STATIC_TYPE_DEFENSE_CHART: Readonly<
    Record<PokemonTypeName, StaticTypeDefenseRelations>
> = {
    normal: {
        doubleDamageFrom: ['fighting'],
        halfDamageFrom: [],
        noDamageFrom: ['ghost'],
    },
    fire: {
        doubleDamageFrom: ['water', 'ground', 'rock'],
        halfDamageFrom: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'],
        noDamageFrom: [],
    },
    water: {
        doubleDamageFrom: ['electric', 'grass'],
        halfDamageFrom: ['fire', 'water', 'ice', 'steel'],
        noDamageFrom: [],
    },
    electric: {
        doubleDamageFrom: ['ground'],
        halfDamageFrom: ['electric', 'flying', 'steel'],
        noDamageFrom: [],
    },
    grass: {
        doubleDamageFrom: ['fire', 'ice', 'poison', 'flying', 'bug'],
        halfDamageFrom: ['water', 'electric', 'grass', 'ground'],
        noDamageFrom: [],
    },
    ice: {
        doubleDamageFrom: ['fire', 'fighting', 'rock', 'steel'],
        halfDamageFrom: ['ice'],
        noDamageFrom: [],
    },
    fighting: {
        doubleDamageFrom: ['flying', 'psychic', 'fairy'],
        halfDamageFrom: ['bug', 'rock', 'dark'],
        noDamageFrom: [],
    },
    poison: {
        doubleDamageFrom: ['ground', 'psychic'],
        halfDamageFrom: ['grass', 'fighting', 'poison', 'bug', 'fairy'],
        noDamageFrom: [],
    },
    ground: {
        doubleDamageFrom: ['water', 'grass', 'ice'],
        halfDamageFrom: ['poison', 'rock'],
        noDamageFrom: ['electric'],
    },
    flying: {
        doubleDamageFrom: ['electric', 'ice', 'rock'],
        halfDamageFrom: ['grass', 'fighting', 'bug'],
        noDamageFrom: ['ground'],
    },
    psychic: {
        doubleDamageFrom: ['bug', 'ghost', 'dark'],
        halfDamageFrom: ['fighting', 'psychic'],
        noDamageFrom: [],
    },
    bug: {
        doubleDamageFrom: ['fire', 'flying', 'rock'],
        halfDamageFrom: ['grass', 'fighting', 'ground'],
        noDamageFrom: [],
    },
    rock: {
        doubleDamageFrom: ['water', 'grass', 'fighting', 'ground', 'steel'],
        halfDamageFrom: ['normal', 'fire', 'poison', 'flying'],
        noDamageFrom: [],
    },
    ghost: {
        doubleDamageFrom: ['ghost', 'dark'],
        halfDamageFrom: ['poison', 'bug'],
        noDamageFrom: ['normal', 'fighting'],
    },
    dragon: {
        doubleDamageFrom: ['ice', 'dragon', 'fairy'],
        halfDamageFrom: ['fire', 'water', 'electric', 'grass'],
        noDamageFrom: [],
    },
    dark: {
        doubleDamageFrom: ['fighting', 'bug', 'fairy'],
        halfDamageFrom: ['ghost', 'dark'],
        noDamageFrom: ['psychic'],
    },
    steel: {
        doubleDamageFrom: ['fire', 'fighting', 'ground'],
        halfDamageFrom: [
            'normal',
            'grass',
            'ice',
            'flying',
            'psychic',
            'bug',
            'rock',
            'dragon',
            'steel',
            'fairy',
        ],
        noDamageFrom: ['poison'],
    },
    fairy: {
        doubleDamageFrom: ['poison', 'steel'],
        halfDamageFrom: ['fighting', 'bug', 'dark'],
        noDamageFrom: ['dragon'],
    },
};

// English: Mapping from PokeAPI time_of_day strings to normalized i18n-aligned EvolutionTimeOfDay values
// Español: Mapeo desde cadenas time_of_day de PokéAPI a valores normalizados de EvolutionTimeOfDay alineados con i18n
const TIME_OF_DAY_MAP: Readonly<Record<string, EvolutionTimeOfDay>> = {
    day: 'day',
    night: 'night',
    dusk: 'dusk',
    'full-moon': 'fullMoon',
};

// English: Type guard verifying whether a raw string is one of the 18 canonical Pokémon types
// Español: Type guard que verifica si una cadena cruda pertenece a los 18 tipos canónicos de Pokémon
const isCanonicalPokemonType = (value: string): value is PokemonTypeName => {
    return CANONICAL_TYPE_SET.has(value);
};

// English: Formats kebab-case PokeAPI slugs into space-separated labels (replaces all hyphens)
// Español: Formatea slugs en kebab-case de PokéAPI a etiquetas separadas por espacios (reemplaza todos los guiones)
export const formatSlugToLabel = (slug: string): string => {
    return slug.replace(/-/g, ' ').trim();
};

// English: Safely extracts a numeric ID from a PokeAPI resource URL using a strict regex
// Español: Extrae de forma segura un ID numérico de una URL de recurso de PokéAPI mediante una regex estricta
export const extractResourceIdFromUrl = (url: string): number | null => {
    const match = POKEAPI_ID_REGEX.exec(url);
    if (!match?.[1]) {
        return null;
    }

    const parsedId = Number.parseInt(match[1], 10);
    return Number.isNaN(parsedId) ? null : parsedId;
};

// English: Normalizes any raw locale tag (including zh-Hans, zh-Hant, ja-JP) to a canonical SupportedAppLanguage
// Español: Normaliza cualquier etiqueta de locale cruda (incluyendo zh-Hans, zh-Hant, ja-JP) a SupportedAppLanguage canónico
export const normalizeDetailLanguage = (language?: string): SupportedAppLanguage => {
    return normalizeAppLanguage(language) ?? FALLBACK_LANGUAGE_CODE;
};

// English: Returns the ordered PokeAPI language priority chain for localized descriptions, names, and moves
// Español: Devuelve la cadena ordenada de prioridad de idiomas en PokéAPI para descripciones, nombres y movimientos
export const getPokeApiLanguageChain = (language?: string): readonly string[] => {
    return POKEAPI_LANGUAGE_CHAINS[normalizeDetailLanguage(language)];
};

// English: Expands a PokeAPI language chain with deduplicated lowercase casing variants for case-sensitive GraphQL _in filters
// Español: Expande una cadena de idiomas PokéAPI con variantes en minúsculas deduplicadas para filtros _in case-sensitive en GraphQL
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

// English: Strips line breaks, form feeds, and repeated whitespace from a raw Pokédex flavor entry
// Español: Elimina saltos de línea, saltos de página y espacios repetidos de una descripción cruda de Pokédex
const sanitizeFlavorText = (rawText: string): string => {
    return rawText
        .replace(/[\n\f\r]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
};

// English: Selects the first non-empty localized flavor text following the PokeAPI language chain (case-insensitive)
// Español: Selecciona la primera descripción localizada no vacía siguiendo la cadena de PokéAPI (sin distinción de mayúsculas)
export const cleanFlavorText = (
    entries: readonly FlavorTextEntryDto[],
    preferredLanguage: string = FALLBACK_LANGUAGE_CODE
): string => {
    if (entries.length === 0) {
        return '';
    }

    const languageChain = getPokeApiLanguageChain(preferredLanguage);

    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();

        for (const entry of entries) {
            const entryLang = entry.language.name.trim().toLowerCase();
            if (entryLang !== normalizedCandidate) {
                continue;
            }

            const cleaned = sanitizeFlavorText(entry.flavor_text);
            if (cleaned.length > 0) {
                return cleaned;
            }
        }
    }

    for (const entry of entries) {
        const cleaned = sanitizeFlavorText(entry.flavor_text);
        if (cleaned.length > 0) {
            return cleaned;
        }
    }

    return '';
};

// English: Formats a kebab-case slug into clean Title Case as a readable fallback label
// Español: Formatea un slug en kebab-case a Title Case limpio como etiqueta legible de respaldo
export const formatMoveFallbackLabel = (slug: string): string => {
    return slug
        .trim()
        .split('-')
        .filter((word) => word.length > 0)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

// English: Resolves the official localized Pokémon display name from species.names while preserving alternate form suffixes
// Español: Resuelve el nombre oficial localizado del Pokémon desde species.names preservando sufijos de formas alternas
export const resolveLocalizedPokemonName = (
    detailDto: PokemonDetailDto,
    speciesDto?: PokemonSpeciesDto,
    preferredLanguage: string = FALLBACK_LANGUAGE_CODE
): string => {
    const languageChain = getPokeApiLanguageChain(preferredLanguage);
    const speciesNames = speciesDto?.names ?? [];
    let localizedSpeciesName: string | null = null;

    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = speciesNames.find((entry) => {
            const entryLang = entry.language.name.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });

        if (matched) {
            localizedSpeciesName = matched.name.trim();
            break;
        }
    }

    if (!localizedSpeciesName) {
        return formatMoveFallbackLabel(detailDto.name);
    }

    const detailSlug = detailDto.name.trim().toLowerCase();
    const speciesSlug = speciesDto?.name?.trim().toLowerCase() ?? '';
    const isAlternateForm =
        detailDto.id >= ALTERNATE_FORM_ID_THRESHOLD ||
        (speciesSlug.length > 0 && detailSlug !== speciesSlug);

    if (isAlternateForm && speciesSlug.length > 0 && detailSlug.startsWith(`${speciesSlug}-`)) {
        const formSuffix = detailSlug.slice(speciesSlug.length + 1);
        const formattedSuffix = formatMoveFallbackLabel(formSuffix);
        if (formattedSuffix.length > 0) {
            return `${localizedSpeciesName} (${formattedSuffix})`;
        }
    }

    return localizedSpeciesName;
};

// English: Adapts GraphQL v1beta2 move rows into a slug-to-localized-name dictionary using case-insensitive priority matching
// Español: Adapta filas GraphQL v1beta2 de movimientos en un diccionario slug-a-nombre localizado usando prioridad case-insensitive
export const adaptGraphQlMoveNamesToMap = (
    rows: readonly MoveGraphQlRowDto[],
    languageChain: readonly string[]
): Record<string, string> => {
    const moveNamesMap: Record<string, string> = {};

    for (const row of rows) {
        const slug = row.name?.trim().toLowerCase();
        if (!slug || !Array.isArray(row.movenames) || row.movenames.length === 0) {
            continue;
        }

        for (const candidateLang of languageChain) {
            const normalizedCandidate = candidateLang.trim().toLowerCase();
            const matched = row.movenames.find((entry) => {
                const entryLang = entry.language?.name?.trim().toLowerCase();
                return entryLang === normalizedCandidate && entry.name.trim().length > 0;
            });

            if (matched) {
                moveNamesMap[slug] = matched.name.trim();
                break;
            }
        }
    }

    return moveNamesMap;
};

// English: Lookup set for O(1) validation of canonical move damage classes
// Español: Conjunto de búsqueda para validación O(1) de clases de daño canónicas de movimientos
const MOVE_DAMAGE_CLASS_SET: ReadonlySet<string> = new Set<string>([
    'physical',
    'special',
    'status',
]);

// English: Priority order for sorting move learn methods deterministically in the Moves tab
// Español: Orden de prioridad para ordenar métodos de aprendizaje de forma determinista en la pestaña Moves
const LEARN_METHOD_PRIORITY: Readonly<Record<PokemonMoveLearnMethod, number>> = {
    'level-up': 0,
    machine: 1,
    egg: 2,
    tutor: 3,
    other: 4,
};

// English: Default combat priority value when PokeAPI omits or returns null priority
// Español: Valor predeterminado de prioridad de combate cuando PokéAPI omite o devuelve prioridad nula
const DEFAULT_MOVE_PRIORITY = 0;

// English: Type guard verifying whether a raw string is one of the 3 canonical move damage classes
// Español: Type guard que verifica si una cadena cruda es una de las 3 clases de daño canónicas
const isPokemonMoveDamageClass = (value: string): value is PokemonMoveDamageClass => {
    return MOVE_DAMAGE_CLASS_SET.has(value);
};

// English: Maps raw PokeAPI move_learn_method slugs into normalized PokemonMoveLearnMethod buckets
// Español: Mapea slugs crudos de move_learn_method de PokéAPI a categorías normalizadas PokemonMoveLearnMethod
const normalizeMoveLearnMethod = (
    rawMethod: string | null | undefined
): PokemonMoveLearnMethod => {
    const normalized = rawMethod?.trim().toLowerCase() ?? '';
    if (
        normalized === 'level-up' ||
        normalized === 'machine' ||
        normalized === 'egg' ||
        normalized === 'tutor'
    ) {
        return normalized;
    }
    return 'other';
};

// English: Extracts deduplicated move learn entries using the latest version_group per move while preserving level 0
// Español: Extrae entradas deduplicadas de aprendizaje usando el último version_group por movimiento y conservando nivel 0
export const extractPokemonMoveEntries = (
    detailDto: PokemonDetailDto
): PokemonMoveLearnEntry[] => {
    const entries: PokemonMoveLearnEntry[] = [];
    const seenSlugs = new Set<string>();

    for (const moveItem of detailDto.moves) {
        const slug = moveItem.move.name.trim().toLowerCase();
        if (slug.length === 0 || seenSlugs.has(slug)) {
            continue;
        }
        seenSlugs.add(slug);

        const versionDetails = moveItem.version_group_details ?? [];
        if (versionDetails.length === 0) {
            entries.push({
                slug,
                learnMethod: 'other',
                learnMethods: ['other'],
                levelLearnedAt: null,
            });
            continue;
        }

        let maxVersionGroupId = -1;
        for (const detail of versionDetails) {
            const groupId = extractResourceIdFromUrl(detail.version_group.url);
            if (groupId !== null && groupId > maxVersionGroupId) {
                maxVersionGroupId = groupId;
            }
        }

        const latestDetails =
            maxVersionGroupId >= 0
                ? versionDetails.filter(
                      (detail) =>
                          extractResourceIdFromUrl(detail.version_group.url) ===
                          maxVersionGroupId
                  )
                : versionDetails;

        const methodSet = new Set<PokemonMoveLearnMethod>();
        let minLevelUp: number | null = null;

        for (const detail of latestDetails) {
            const method = normalizeMoveLearnMethod(detail.move_learn_method.name);
            methodSet.add(method);

            if (
                method === 'level-up' &&
                typeof detail.level_learned_at === 'number' &&
                Number.isFinite(detail.level_learned_at) &&
                detail.level_learned_at >= 0
            ) {
                if (minLevelUp === null || detail.level_learned_at < minLevelUp) {
                    minLevelUp = detail.level_learned_at;
                }
            }
        }

        const learnMethods = Array.from(methodSet).sort(
            (first, second) => LEARN_METHOD_PRIORITY[first] - LEARN_METHOD_PRIORITY[second]
        );
        const primaryMethod: PokemonMoveLearnMethod = learnMethods[0] ?? 'other';

        entries.push({
            slug,
            learnMethod: primaryMethod,
            learnMethods: learnMethods.length > 0 ? learnMethods : ['other'],
            levelLearnedAt: primaryMethod === 'level-up' || methodSet.has('level-up') ? minLevelUp : null,
        });
    }

    return entries;
};

// English: Adapts GraphQL v1beta2 move catalog rows into a slug-keyed metadata map with localized names
// Español: Adapta filas GraphQL v1beta2 del catálogo de movimientos en un mapa indexado por slug con nombres localizados
export const adaptGraphQlMoveCatalogToMap = (
    rows: readonly MoveGraphQlRowDto[],
    languageChain: readonly string[]
): Record<string, PokemonMoveCatalogEntry> => {
    const catalogMap: Record<string, PokemonMoveCatalogEntry> = {};

    for (const row of rows) {
        const slug = row.name?.trim().toLowerCase();
        if (!slug) {
            continue;
        }

        let localizedName: string | null = null;
        if (Array.isArray(row.movenames) && row.movenames.length > 0) {
            for (const candidateLang of languageChain) {
                const normalizedCandidate = candidateLang.trim().toLowerCase();
                const matched = row.movenames.find((entry) => {
                    const entryLang = entry.language?.name?.trim().toLowerCase();
                    return entryLang === normalizedCandidate && entry.name.trim().length > 0;
                });

                if (matched) {
                    localizedName = matched.name.trim();
                    break;
                }
            }
        }

        const rawType = row.type?.name?.trim().toLowerCase() ?? '';
        const resolvedType = isCanonicalPokemonType(rawType) ? rawType : null;

        const rawDamageClass = row.movedamageclass?.name?.trim().toLowerCase() ?? '';
        const resolvedDamageClass = isPokemonMoveDamageClass(rawDamageClass)
            ? rawDamageClass
            : null;

        const power =
            typeof row.power === 'number' && Number.isFinite(row.power) ? row.power : null;
        const accuracy =
            typeof row.accuracy === 'number' && Number.isFinite(row.accuracy)
                ? row.accuracy
                : null;
        const pp = typeof row.pp === 'number' && Number.isFinite(row.pp) ? row.pp : null;
        const priority =
            typeof row.priority === 'number' && Number.isFinite(row.priority)
                ? row.priority
                : DEFAULT_MOVE_PRIORITY;

        catalogMap[slug] = {
            slug,
            name: localizedName ?? formatMoveFallbackLabel(slug),
            type: resolvedType,
            damageClass: resolvedDamageClass,
            power,
            accuracy,
            pp,
            priority,
        };
    }

    return catalogMap;
};

// English: Merges Pokémon move learn entries with the cached move catalog and sorts deterministically by method and level
// Español: Combina las entradas de aprendizaje con el catálogo cacheado y ordena de forma determinista por método y nivel
export const resolveEnrichedPokemonMoves = (
    moveEntries: readonly PokemonMoveLearnEntry[],
    catalogMap?: Readonly<Record<string, PokemonMoveCatalogEntry>>
): PokemonMoveSummary[] => {
    const resolved: PokemonMoveSummary[] = moveEntries.map((entry) => {
        const catalogItem = catalogMap?.[entry.slug];
        return {
            slug: entry.slug,
            name: catalogItem?.name ?? formatMoveFallbackLabel(entry.slug),
            type: catalogItem?.type ?? null,
            damageClass: catalogItem?.damageClass ?? null,
            power: catalogItem?.power ?? null,
            accuracy: catalogItem?.accuracy ?? null,
            pp: catalogItem?.pp ?? null,
            priority: catalogItem?.priority ?? DEFAULT_MOVE_PRIORITY,
            learnMethod: entry.learnMethod,
            learnMethods: entry.learnMethods,
            levelLearnedAt: entry.levelLearnedAt,
        };
    });

    return resolved.sort((first, second) => {
        const methodDelta =
            LEARN_METHOD_PRIORITY[first.learnMethod] -
            LEARN_METHOD_PRIORITY[second.learnMethod];
        if (methodDelta !== 0) {
            return methodDelta;
        }

        if (first.learnMethod === 'level-up' && second.learnMethod === 'level-up') {
            if (first.levelLearnedAt !== null && second.levelLearnedAt !== null) {
                const levelDelta = first.levelLearnedAt - second.levelLearnedAt;
                if (levelDelta !== 0) {
                    return levelDelta;
                }
            } else if (first.levelLearnedAt !== null) {
                return -1;
            } else if (second.levelLearnedAt !== null) {
                return 1;
            }
        }

        const nameDelta = first.name.localeCompare(second.name);
        if (nameDelta !== 0) {
            return nameDelta;
        }

        return first.slug.localeCompare(second.slug);
    });
};

// English: Resolves canonical move slugs into localized display names with clean Title Case fallback
// Español: Resuelve slugs canónicos de movimientos a nombres localizados con respaldo limpio en Title Case
export const resolveLocalizedMoveNames = (
    moveSlugs: readonly string[],
    moveNamesMap?: Readonly<Record<string, string>>
): string[] => {
    return moveSlugs.map((slug) => {
        const localized = moveNamesMap?.[slug]?.trim();
        if (localized && localized.length > 0) {
            return localized;
        }
        return formatMoveFallbackLabel(slug);
    });
};

// English: Internal descriptor representing a single historical game-edition sprite candidate
// Español: Descriptor interno que representa un candidato individual de sprite de edición histórica
interface HistoricEraSpriteCandidate {
    readonly id: string;
    readonly url: string | null;
    readonly generationNumber: number;
    readonly gameTag: string;
}

// English: Returns the first non-empty trimmed URL from an ordered list of nullable candidates
// Español: Devuelve la primera URL no vacía y recortada de una lista ordenada de candidatos anulables
const pickFirstNonEmptyUrl = (
    candidates: readonly (string | null | undefined)[]
): string | null => {
    for (const candidate of candidates) {
        if (typeof candidate === 'string') {
            const trimmed = candidate.trim();
            if (trimmed.length > 0) {
                return trimmed;
            }
        }
    }
    return null;
};

// English: Validates that a sprite URL is non-empty raster/GIF media, excluding SVG dream_world, tiny icons, and gray boxes
// Español: Valida que una URL de sprite sea media raster/GIF no vacía, excluyendo SVGs dream_world, íconos diminutos y cajas grises
const normalizeUsableSpriteUrl = (rawUrl: string | null | undefined): string | null => {
    if (typeof rawUrl !== 'string') {
        return null;
    }

    const trimmed = rawUrl.trim();
    if (trimmed.length === 0) {
        return null;
    }

    const normalizedPath = trimmed.toLowerCase().split('?')[0];
    if (
        normalizedPath.endsWith('.svg') ||
        normalizedPath.includes('/dream-world/') ||
        normalizedPath.includes('/icons/') ||
        normalizedPath.includes('/gray/')
    ) {
        return null;
    }

    return trimmed;
};

// English: Collects curated historical era sprite candidates (Gen I -> Gen VII) sharing priority with resolveClassicSpriteUrl
// Español: Recolecta los candidatos de sprites históricos (Gen I -> Gen VII) compartiendo prioridad con resolveClassicSpriteUrl
const collectHistoricEraCandidates = (
    detailDto: PokemonDetailDto
): readonly HistoricEraSpriteCandidate[] => {
    const versions = detailDto.sprites?.versions;
    const gen1 = versions?.['generation-i'];
    const gen2 = versions?.['generation-ii'];
    const gen3 = versions?.['generation-iii'];
    const gen4 = versions?.['generation-iv'];
    const gen5 = versions?.['generation-v'];
    const gen6 = versions?.['generation-vi'];
    const gen7 = versions?.['generation-vii'];

    return [
        {
            id: 'classic-gen1-red-blue',
            url: pickFirstNonEmptyUrl([
                gen1?.['red-blue']?.front_transparent,
                gen1?.['red-blue']?.front_default,
            ]),
            generationNumber: 1,
            gameTag: 'Red / Blue',
        },
        {
            id: 'classic-gen1-yellow',
            url: pickFirstNonEmptyUrl([
                gen1?.yellow?.front_transparent,
                gen1?.yellow?.front_default,
            ]),
            generationNumber: 1,
            gameTag: 'Yellow',
        },
        {
            id: 'classic-gen2-gold',
            url: pickFirstNonEmptyUrl([
                gen2?.gold?.front_transparent,
                gen2?.gold?.front_default,
            ]),
            generationNumber: 2,
            gameTag: 'Gold',
        },
        {
            id: 'classic-gen2-silver',
            url: pickFirstNonEmptyUrl([
                gen2?.silver?.front_transparent,
                gen2?.silver?.front_default,
            ]),
            generationNumber: 2,
            gameTag: 'Silver',
        },
        {
            id: 'classic-gen2-crystal',
            url: pickFirstNonEmptyUrl([
                gen2?.crystal?.front_transparent,
                gen2?.crystal?.front_default,
            ]),
            generationNumber: 2,
            gameTag: 'Crystal',
        },
        {
            id: 'classic-gen3-ruby-sapphire',
            url: pickFirstNonEmptyUrl([gen3?.['ruby-sapphire']?.front_default]),
            generationNumber: 3,
            gameTag: 'Ruby / Sapphire',
        },
        {
            id: 'classic-gen3-emerald',
            url: pickFirstNonEmptyUrl([gen3?.emerald?.front_default]),
            generationNumber: 3,
            gameTag: 'Emerald',
        },
        {
            id: 'classic-gen3-firered-leafgreen',
            url: pickFirstNonEmptyUrl([gen3?.['firered-leafgreen']?.front_default]),
            generationNumber: 3,
            gameTag: 'FireRed / LeafGreen',
        },
        {
            id: 'classic-gen4-diamond-pearl',
            url: pickFirstNonEmptyUrl([gen4?.['diamond-pearl']?.front_default]),
            generationNumber: 4,
            gameTag: 'Diamond / Pearl',
        },
        {
            id: 'classic-gen4-platinum',
            url: pickFirstNonEmptyUrl([gen4?.platinum?.front_default]),
            generationNumber: 4,
            gameTag: 'Platinum',
        },
        {
            id: 'classic-gen4-heartgold-soulsilver',
            url: pickFirstNonEmptyUrl([gen4?.['heartgold-soulsilver']?.front_default]),
            generationNumber: 4,
            gameTag: 'HeartGold / SoulSilver',
        },
        {
            id: 'classic-gen5-black-white',
            url: pickFirstNonEmptyUrl([gen5?.['black-white']?.front_default]),
            generationNumber: 5,
            gameTag: 'Black / White',
        },
        {
            id: 'classic-gen6-x-y',
            url: pickFirstNonEmptyUrl([gen6?.['x-y']?.front_default]),
            generationNumber: 6,
            gameTag: 'X / Y',
        },
        {
            id: 'classic-gen6-oras',
            url: pickFirstNonEmptyUrl([gen6?.['omegaruby-alphasapphire']?.front_default]),
            generationNumber: 6,
            gameTag: 'OR / AS',
        },
        {
            id: 'classic-gen7-usum',
            url: pickFirstNonEmptyUrl([gen7?.['ultra-sun-ultra-moon']?.front_default]),
            generationNumber: 7,
            gameTag: 'US / UM',
        },
    ];
};

// English: Resolves the earliest historical debut sprite (Gen I -> Gen VII, skipping tiny icons), falling back to front_default and official artwork
// Español: Resuelve el primer sprite histórico de debut (Gen I -> Gen VII, omitiendo íconos diminutos), respaldando en front_default e ilustración oficial
export const resolveClassicSpriteUrl = (detailDto: PokemonDetailDto): string => {
    const historicUrls = collectHistoricEraCandidates(detailDto).map((entry) => entry.url);
    const orderedCandidates: readonly (string | null | undefined)[] = [
        ...historicUrls,
        detailDto.sprites?.front_default,
    ];

    for (const candidate of orderedCandidates) {
        const usable = normalizeUsableSpriteUrl(candidate);
        if (usable !== null) {
            return usable;
        }
    }

    return getOfficialArtworkUrl(detailDto.id, false);
};

// English: Extracts a curated, deterministic, URL-deduplicated sprite gallery with index 0 matching resolveClassicSpriteUrl
// Español: Extrae una galería de sprites curada, determinista y deduplicada por URL con índice 0 idéntico a resolveClassicSpriteUrl
export const extractPokemonSprites = (
    detailDto: PokemonDetailDto
): PokemonSpriteItem[] => {
    const items: PokemonSpriteItem[] = [];
    const seenUrls = new Set<string>();

    const appendSprite = (
        id: string,
        rawUrl: string | null | undefined,
        category: PokemonSpriteCategory,
        variant: PokemonSpriteVariant,
        isAnimated: boolean,
        generationNumber?: number,
        gameTag?: string
    ): boolean => {
        const url = normalizeUsableSpriteUrl(rawUrl);
        if (url === null || seenUrls.has(url)) {
            return false;
        }

        seenUrls.add(url);
        items.push({
            id,
            url,
            category,
            variant,
            ...(generationNumber !== undefined ? { generationNumber } : {}),
            ...(gameTag !== undefined ? { gameTag } : {}),
            isAnimated,
        });
        return true;
    };

    const spritesDto = detailDto.sprites;
    const historicEras = collectHistoricEraCandidates(detailDto);

    // English: Position 0 — Guaranteed classic debut sprite matching resolveClassicSpriteUrl
    // Español: Posición 0 — Sprite clásico de debut garantizado coincidente con resolveClassicSpriteUrl
    let addedDebut = false;
    for (const era of historicEras) {
        if (
            appendSprite(
                era.id,
                era.url,
                'classic',
                'front',
                false,
                era.generationNumber,
                era.gameTag
            )
        ) {
            addedDebut = true;
            break;
        }
    }

    if (!addedDebut) {
        addedDebut = appendSprite(
            'default-front',
            spritesDto?.front_default,
            'default',
            'front',
            false
        );
    }

    if (!addedDebut) {
        appendSprite(
            'official-artwork-front',
            getOfficialArtworkUrl(detailDto.id, false),
            'officialArtwork',
            'front',
            false
        );
    }

    // English: Group 1 — Standard root sprites and shiny/back/female variants
    // Español: Grupo 1 — Sprites raíz estándar y variantes shiny/espalda/hembra
    appendSprite('default-front', spritesDto?.front_default, 'default', 'front', false);
    appendSprite('default-back', spritesDto?.back_default, 'default', 'back', false);
    appendSprite('default-shiny', spritesDto?.front_shiny, 'default', 'shiny', false);
    appendSprite('default-shiny-back', spritesDto?.back_shiny, 'default', 'shinyBack', false);
    appendSprite('default-female', spritesDto?.front_female, 'default', 'female', false);
    appendSprite('default-female-back', spritesDto?.back_female, 'default', 'femaleBack', false);
    appendSprite(
        'default-shiny-female',
        spritesDto?.front_shiny_female,
        'default',
        'shinyFemale',
        false
    );
    appendSprite(
        'default-shiny-female-back',
        spritesDto?.back_shiny_female,
        'default',
        'shinyFemaleBack',
        false
    );

    // English: Group 2 — Animated GIF sprites (Gen V Black/White and Showdown)
    // Español: Grupo 2 — Sprites GIF animados (Gen V Black/White y Showdown)
    const gen5Animated = spritesDto?.versions?.['generation-v']?.['black-white']?.animated;
    appendSprite(
        'animated-gen5-front',
        gen5Animated?.front_default,
        'animated',
        'front',
        true,
        5,
        'Black / White'
    );
    appendSprite(
        'animated-gen5-shiny',
        gen5Animated?.front_shiny,
        'animated',
        'shiny',
        true,
        5,
        'Black / White'
    );

    const showdown = spritesDto?.other?.showdown;
    appendSprite(
        'animated-showdown-front',
        showdown?.front_default,
        'animated',
        'front',
        true,
        undefined,
        'Showdown'
    );
    appendSprite(
        'animated-showdown-shiny',
        showdown?.front_shiny,
        'animated',
        'shiny',
        true,
        undefined,
        'Showdown'
    );
    appendSprite(
        'animated-showdown-back',
        showdown?.back_default,
        'animated',
        'back',
        true,
        undefined,
        'Showdown'
    );
    appendSprite(
        'animated-showdown-shiny-back',
        showdown?.back_shiny,
        'animated',
        'shinyBack',
        true,
        undefined,
        'Showdown'
    );

    // English: Group 3 — Remaining distinct historical game eras (Gen I -> Gen VII)
    // Español: Grupo 3 — Eras históricas restantes distintas (Gen I -> Gen VII)
    for (const era of historicEras) {
        appendSprite(
            era.id,
            era.url,
            'classic',
            'front',
            false,
            era.generationNumber,
            era.gameTag
        );
    }

    // English: Group 4 — Modern Pokémon HOME renders and Official Artwork
    // Español: Grupo 4 — Renders modernos de Pokémon HOME e Ilustración Oficial
    const home = spritesDto?.other?.home;
    appendSprite('home-front', home?.front_default, 'home', 'front', false);
    appendSprite('home-shiny', home?.front_shiny, 'home', 'shiny', false);
    appendSprite('home-female', home?.front_female, 'home', 'female', false);
    appendSprite('home-shiny-female', home?.front_shiny_female, 'home', 'shinyFemale', false);

    const officialArtwork = spritesDto?.other?.['official-artwork'];
    appendSprite(
        'official-artwork-front',
        officialArtwork?.front_default ?? getOfficialArtworkUrl(detailDto.id, false),
        'officialArtwork',
        'front',
        false
    );
    appendSprite(
        'official-artwork-shiny',
        officialArtwork?.front_shiny,
        'officialArtwork',
        'shiny',
        false
    );

    return items;
};

// English: Lookup set of all shiny PokemonSpriteVariant values for strict Normal vs Shiny partitioning
// Español: Conjunto de búsqueda de variantes PokemonSpriteVariant shiny para partición estricta Normal vs Shiny
const SHINY_SPRITE_VARIANTS: ReadonlySet<PokemonSpriteVariant> = new Set<PokemonSpriteVariant>([
    'shiny',
    'shinyBack',
    'shinyFemale',
    'shinyFemaleBack',
]);

// English: Hero sprite priority tiers ensuring animated sprites open first, followed by HD artwork, pixel default, and classic eras
// Español: Niveles de prioridad del hero asegurando que los sprites animados abran primero, seguidos de HD, pixel estándar y eras clásicas
const HERO_PRIORITY_SHOWDOWN_PRIMARY = 0;
const HERO_PRIORITY_GEN5_ANIMATED = 1;
const HERO_PRIORITY_OTHER_ANIMATED_FRONT = 2;
const HERO_PRIORITY_OTHER_ANIMATED = 3;
const HERO_PRIORITY_OFFICIAL_ARTWORK = 4;
const HERO_PRIORITY_HOME = 5;
const HERO_PRIORITY_DEFAULT = 6;
const HERO_PRIORITY_CLASSIC = 7;

// English: Returns true when a sprite variant belongs to the Shiny collection
// Español: Devuelve true cuando una variante de sprite pertenece a la colección Shiny
export const isShinySpriteVariant = (variant: PokemonSpriteVariant): boolean => {
    return SHINY_SPRITE_VARIANTS.has(variant);
};

// English: Computes deterministic hero display priority for a sprite item within its Normal or Shiny mode
// Español: Calcula la prioridad determinista de visualización en el hero para un sprite dentro de su modo Normal o Shiny
const getDetailHeroPriority = (item: PokemonSpriteItem, isShiny: boolean): number => {
    if (item.category === 'animated') {
        const primaryShowdownId = isShiny
            ? 'animated-showdown-shiny'
            : 'animated-showdown-front';
        const primaryGen5Id = isShiny ? 'animated-gen5-shiny' : 'animated-gen5-front';

        if (item.id === primaryShowdownId) {
            return HERO_PRIORITY_SHOWDOWN_PRIMARY;
        }
        if (item.id === primaryGen5Id) {
            return HERO_PRIORITY_GEN5_ANIMATED;
        }
        if (item.variant === 'front' || item.variant === 'shiny') {
            return HERO_PRIORITY_OTHER_ANIMATED_FRONT;
        }
        return HERO_PRIORITY_OTHER_ANIMATED;
    }

    if (item.category === 'officialArtwork') {
        return HERO_PRIORITY_OFFICIAL_ARTWORK;
    }
    if (item.category === 'home') {
        return HERO_PRIORITY_HOME;
    }
    if (item.category === 'default') {
        return HERO_PRIORITY_DEFAULT;
    }

    return HERO_PRIORITY_CLASSIC;
};

// English: Partitions and ranks detail sprites into strictly disjoint, URL-deduplicated Normal or Shiny hero collections
// Español: Particiona y ordena los sprites de detalle en colecciones Normal o Shiny estrictamente disjuntas y sin URLs duplicadas
export const selectDetailHeroSprites = (
    sprites: readonly PokemonSpriteItem[],
    isShiny: boolean,
    fallbackArtworkUrl?: string,
    fallbackShinyArtworkUrl?: string
): PokemonSpriteItem[] => {
    const seenUrls = new Set<string>();
    const indexedCandidates: { item: PokemonSpriteItem; index: number }[] = [];

    for (let index = 0; index < sprites.length; index += 1) {
        const item = sprites[index];
        if (isShinySpriteVariant(item.variant) !== isShiny) {
            continue;
        }

        const normalizedUrl = item.url.trim();
        if (normalizedUrl.length === 0 || seenUrls.has(normalizedUrl)) {
            continue;
        }

        seenUrls.add(normalizedUrl);
        indexedCandidates.push({
            item: normalizedUrl === item.url ? item : { ...item, url: normalizedUrl },
            index,
        });
    }

    if (indexedCandidates.length > 0) {
        indexedCandidates.sort((first, second) => {
            const priorityDelta =
                getDetailHeroPriority(first.item, isShiny) -
                getDetailHeroPriority(second.item, isShiny);

            if (priorityDelta !== 0) {
                return priorityDelta;
            }
            return first.index - second.index;
        });

        return indexedCandidates.map((entry) => entry.item);
    }

    // English: Guaranteed HD officialArtwork fallback when no matching sprites exist for the requested mode
    // Español: Respaldo HD officialArtwork garantizado cuando no existen sprites coincidentes para el modo solicitado
    const fallbackUrl = isShiny
        ? pickFirstNonEmptyUrl([fallbackShinyArtworkUrl, fallbackArtworkUrl])
        : pickFirstNonEmptyUrl([fallbackArtworkUrl]);

    if (fallbackUrl === null) {
        return [];
    }

    return [
        {
            id: isShiny ? 'hero-fallback-shiny-artwork' : 'hero-fallback-artwork',
            url: fallbackUrl,
            category: 'officialArtwork',
            variant: isShiny ? 'shiny' : 'front',
            isAnimated: false,
        },
    ];
};

// English: Resolves the Pokémon cry audio URL prioritizing classic legacy sound over latest, or null if absent
// Español: Resuelve la URL de audio del grito Pokémon priorizando el sonido clásico legacy sobre latest, o null si no existe
export const resolvePokemonCryUrl = (
    cries?: PokemonCriesDto | null
): string | null => {
    const legacyUrl = cries?.legacy?.trim();
    if (legacyUrl && legacyUrl.length > 0) {
        return legacyUrl;
    }

    const latestUrl = cries?.latest?.trim();
    if (latestUrl && latestUrl.length > 0) {
        return latestUrl;
    }

    return null;
};

// English: Resolves the localized species genus/category from species.genera following the PokeAPI language chain
// Español: Resuelve la categoría/género localizado de la especie desde species.genera siguiendo la cadena de idiomas
export const resolveSpeciesGenus = (
    speciesDto?: PokemonSpeciesDto,
    preferredLanguage: string = FALLBACK_LANGUAGE_CODE
): string => {
    const genera = speciesDto?.genera ?? [];
    if (genera.length === 0) {
        return '';
    }

    const languageChain = getPokeApiLanguageChain(preferredLanguage);

    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        for (const entry of genera) {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            if (entryLang !== normalizedCandidate) {
                continue;
            }

            const cleaned = sanitizeFlavorText(entry.genus);
            if (cleaned.length > 0) {
                return cleaned;
            }
        }
    }

    for (const entry of genera) {
        const cleaned = sanitizeFlavorText(entry.genus);
        if (cleaned.length > 0) {
            return cleaned;
        }
    }

    return '';
};

// English: Resolves the special taxonomic classification using strict Mythical -> Legendary -> Baby precedence
// Español: Resuelve la clasificación taxonómica especial con precedencia estricta Singular -> Legendario -> Bebé
export const resolveSpeciesSpecialKind = (
    speciesDto?: PokemonSpeciesDto
): PokemonSpeciesSpecialKind | null => {
    if (speciesDto?.is_mythical === true) {
        return 'mythical';
    }
    if (speciesDto?.is_legendary === true) {
        return 'legendary';
    }
    if (speciesDto?.is_baby === true) {
        return 'baby';
    }
    return null;
};

// English: Extracts structured training metrics (EV yields, capture rate, base exp, happiness, growth rate)
// Español: Extrae las métricas estructuradas de entrenamiento (EVs, ratio de captura, exp. base, amistad y crecimiento)
export const extractPokemonTrainingProfile = (
    detailDto: PokemonDetailDto,
    speciesDto?: PokemonSpeciesDto
): PokemonTrainingProfile => {
    const evYields: PokemonEvYieldItem[] = [];

    for (const statItem of detailDto.stats) {
        const statKey = STAT_KEY_MAP[statItem.stat.name];
        if (
            statKey &&
            typeof statItem.effort === 'number' &&
            Number.isFinite(statItem.effort) &&
            statItem.effort >= MIN_VALID_EV_EFFORT
        ) {
            evYields.push({
                statKey,
                value: statItem.effort,
            });
        }
    }

    const rawCaptureRate = speciesDto?.capture_rate;
    const captureRate =
        typeof rawCaptureRate === 'number' &&
        Number.isFinite(rawCaptureRate) &&
        rawCaptureRate >= 0 &&
        rawCaptureRate <= MAX_CAPTURE_RATE
            ? rawCaptureRate
            : null;

    const captureRatePercent =
        captureRate !== null
            ? Math.round(
                  (captureRate / MAX_CAPTURE_RATE) * CAPTURE_RATE_PERCENT_SCALE
              ) / CAPTURE_RATE_PERCENT_DIVISOR
            : null;

    const rawBaseExp = detailDto.base_experience;
    const baseExperience =
        typeof rawBaseExp === 'number' && Number.isFinite(rawBaseExp) && rawBaseExp >= 0
            ? rawBaseExp
            : null;

    const rawHappiness = speciesDto?.base_happiness;
    const baseHappiness =
        typeof rawHappiness === 'number' &&
        Number.isFinite(rawHappiness) &&
        rawHappiness >= 0
            ? rawHappiness
            : null;

    const rawGrowthRate = speciesDto?.growth_rate?.name?.trim().toLowerCase() ?? '';
    const growthRate = GROWTH_RATE_KEY_MAP[rawGrowthRate] ?? null;

    return {
        evYields,
        captureRate,
        captureRatePercent,
        baseExperience,
        baseHappiness,
        growthRate,
    };
};

// English: Extracts breeding and gender ratios safely handling genderless species and non-breeding egg groups
// Español: Extrae ratios de crianza y género manejando con seguridad especies sin género y grupos que no crían
export const extractPokemonBreedingProfile = (
    speciesDto?: PokemonSpeciesDto
): PokemonBreedingProfile => {
    const rawGenderRate = speciesDto?.gender_rate;
    let isGenderless = false;
    let malePercent: number | null = null;
    let femalePercent: number | null = null;

    if (typeof rawGenderRate === 'number' && Number.isFinite(rawGenderRate)) {
        if (rawGenderRate === GENDERLESS_RATE) {
            isGenderless = true;
        } else if (
            rawGenderRate >= MIN_GENDER_RATE &&
            rawGenderRate <= MAX_GENDER_RATE
        ) {
            femalePercent = (rawGenderRate / MAX_GENDER_RATE) * FULL_PERCENT;
            malePercent = FULL_PERCENT - femalePercent;
        }
    }

    const eggGroups: PokemonEggGroupKey[] = [];
    const seenEggGroups = new Set<PokemonEggGroupKey>();

    for (const rawGroup of speciesDto?.egg_groups ?? []) {
        const normalizedSlug = rawGroup.name?.trim().toLowerCase() ?? '';
        const mappedKey = EGG_GROUP_KEY_MAP[normalizedSlug];
        if (mappedKey && !seenEggGroups.has(mappedKey)) {
            seenEggGroups.add(mappedKey);
            eggGroups.push(mappedKey);
        }
    }

    const canBreed = eggGroups.length > 0 && !seenEggGroups.has(NO_EGGS_GROUP_KEY);
    const rawHatchCounter = speciesDto?.hatch_counter;
    const hatchCycles =
        canBreed &&
        typeof rawHatchCounter === 'number' &&
        Number.isFinite(rawHatchCounter) &&
        rawHatchCounter >= 0
            ? rawHatchCounter
            : null;

    const hatchSteps =
        hatchCycles !== null
            ? (hatchCycles + HATCH_CYCLE_OFFSET) * HATCH_STEPS_PER_CYCLE
            : null;

    return {
        isGenderless,
        malePercent,
        femalePercent,
        eggGroups,
        canBreed,
        hatchCycles,
        hatchSteps,
    };
};

// English: Extracts ordered deduplicated ability slots placing normal abilities before hidden abilities by ascending slot
// Español: Extrae slots de habilidades ordenados y deduplicados colocando normales antes que ocultas por slot ascendente
export const extractPokemonAbilities = (
    detailDto: PokemonDetailDto
): PokemonAbilitySlot[] => {
    const rawAbilities = detailDto.abilities ?? [];
    if (rawAbilities.length === 0) {
        return [];
    }

    const sortedCandidates = [...rawAbilities].sort((first, second) => {
        const hiddenDelta = Number(first.is_hidden) - Number(second.is_hidden);
        if (hiddenDelta !== 0) {
            return hiddenDelta;
        }
        return first.slot - second.slot;
    });

    const slots: PokemonAbilitySlot[] = [];
    const seenSlugs = new Set<string>();

    for (const entry of sortedCandidates) {
        const slug = entry.ability?.name?.trim().toLowerCase() ?? '';
        if (slug.length === 0 || seenSlugs.has(slug)) {
            continue;
        }

        seenSlugs.add(slug);
        slots.push({
            slug,
            isHidden: Boolean(entry.is_hidden),
            slot: entry.slot,
        });
    }

    return slots;
};

// English: Maps raw PokeAPI detail and optional species DTOs into a flat camelCase PokemonDetail model
// Español: Mapea los DTOs crudos de detalle y especie opcional de PokéAPI a un modelo plano PokemonDetail en camelCase
export const apiToPokemonDetail = (
    detailDto: PokemonDetailDto,
    speciesDto?: PokemonSpeciesDto,
    preferredLanguage: string = FALLBACK_LANGUAGE_CODE
): PokemonDetail => {
    const types: PokemonTypeName[] = [];
    for (const slotItem of detailDto.types) {
        if (isCanonicalPokemonType(slotItem.type.name)) {
            types.push(slotItem.type.name);
        }
    }

    const stats: PokemonStatItem[] = [];
    let totalStats = 0;

    for (const statItem of detailDto.stats) {
        const mappedKey = STAT_KEY_MAP[statItem.stat.name];
        totalStats += statItem.base_stat;

        if (mappedKey) {
            stats.push({
                key: mappedKey,
                name: formatSlugToLabel(statItem.stat.name),
                value: statItem.base_stat,
            });
        }
    }

    const moveEntries = extractPokemonMoveEntries(detailDto);
    const moveSlugs = moveEntries.map((entry) => entry.slug);
    const moves = resolveLocalizedMoveNames(moveSlugs);
    const sprites = extractPokemonSprites(detailDto);

    return {
        id: detailDto.id,
        name: detailDto.name,
        localizedName: resolveLocalizedPokemonName(detailDto, speciesDto, preferredLanguage),
        genus: resolveSpeciesGenus(speciesDto, preferredLanguage),
        specialKind: resolveSpeciesSpecialKind(speciesDto),
        heightInMeters: detailDto.height / DECIMETERS_PER_METER,
        weightInKg: detailDto.weight / HECTOGRAMS_PER_KILOGRAM,
        description: cleanFlavorText(
            speciesDto?.flavor_text_entries ?? [],
            preferredLanguage
        ),
        types,
        stats,
        totalStats,
        training: extractPokemonTrainingProfile(detailDto, speciesDto),
        breeding: extractPokemonBreedingProfile(speciesDto),
        abilities: extractPokemonAbilities(detailDto),
        moveSlugs,
        moves,
        moveEntries,
        artworkUrl: getOfficialArtworkUrl(detailDto.id, false),
        shinyArtworkUrl: getOfficialArtworkUrl(detailDto.id, true),
        classicSpriteUrl: sprites[0].url,
        sprites,
        cryUrl: resolvePokemonCryUrl(detailDto.cries),
        evolutionChainUrl: speciesDto?.evolution_chain?.url ?? null,
    };
};

// English: Converts a single raw PokeAPI evolution_details entry into structured i18n-ready trigger conditions
// Español: Convierte una entrada cruda de evolution_details de PokéAPI en condiciones estructuradas listas para i18n
const adaptEvolutionDetailToConditions = (
    detail: EvolutionDetailDto
): EvolutionTriggerCondition[] => {
    const conditions: EvolutionTriggerCondition[] = [];

    if (detail.min_level !== null) {
        conditions.push({ kind: 'level', level: detail.min_level });
    }

    if (detail.item !== null) {
        conditions.push({ kind: 'useItem', item: formatSlugToLabel(detail.item.name) });
    }

    if (detail.trigger?.name === 'trade') {
        conditions.push({ kind: 'trade' });
    }

    if (detail.min_happiness !== null) {
        conditions.push({ kind: 'happiness', value: detail.min_happiness });
    }

    if (detail.min_affection !== null) {
        conditions.push({ kind: 'affection', value: detail.min_affection });
    }

    if (detail.min_beauty !== null) {
        conditions.push({ kind: 'beauty', value: detail.min_beauty });
    }

    if (detail.held_item !== null) {
        conditions.push({ kind: 'holdItem', item: formatSlugToLabel(detail.held_item.name) });
    }

    if (detail.known_move !== null) {
        conditions.push({ kind: 'knowsMove', move: formatSlugToLabel(detail.known_move.name) });
    }

    if (detail.known_move_type !== null) {
        conditions.push({
            kind: 'knowsMoveType',
            type: formatSlugToLabel(detail.known_move_type.name),
        });
    }

    if (detail.location !== null) {
        conditions.push({
            kind: 'location',
            location: formatSlugToLabel(detail.location.name),
        });
    }

    if (detail.time_of_day) {
        const normalizedTime = TIME_OF_DAY_MAP[detail.time_of_day];
        if (normalizedTime) {
            conditions.push({ kind: 'timeOfDay', timeOfDay: normalizedTime });
        } else {
            conditions.push({ kind: 'custom', label: formatSlugToLabel(detail.time_of_day) });
        }
    }

    if (detail.needs_overworld_rain) {
        conditions.push({ kind: 'inRain' });
    }

    if (detail.relative_physical_stats === RELATIVE_STATS_ATK_GT_DEF) {
        conditions.push({ kind: 'atkGtDef' });
    } else if (detail.relative_physical_stats === RELATIVE_STATS_DEF_GT_ATK) {
        conditions.push({ kind: 'defGtAtk' });
    } else if (detail.relative_physical_stats === RELATIVE_STATS_ATK_EQ_DEF) {
        conditions.push({ kind: 'atkEqDef' });
    }

    if (detail.gender === EVOLUTION_GENDER_FEMALE) {
        conditions.push({ kind: 'female' });
    } else if (detail.gender === EVOLUTION_GENDER_MALE) {
        conditions.push({ kind: 'male' });
    }

    if (detail.party_species !== null) {
        conditions.push({
            kind: 'withSpecies',
            species: formatSlugToLabel(detail.party_species.name),
        });
    }

    if (detail.party_type !== null) {
        conditions.push({
            kind: 'withType',
            type: formatSlugToLabel(detail.party_type.name),
        });
    }

    if (detail.trade_species !== null) {
        conditions.push({
            kind: 'tradeFor',
            species: formatSlugToLabel(detail.trade_species.name),
        });
    }

    if (detail.turn_upside_down) {
        conditions.push({ kind: 'turnUpsideDown' });
    }

    // English: Fallback to raw trigger slug only if no specific condition matched and it is not generic level-up
    // Español: Respaldo al slug de trigger solo si no coincidió ninguna condición específica y no es level-up genérico
    if (conditions.length === 0 && detail.trigger !== null) {
        const triggerLabel = formatSlugToLabel(detail.trigger.name);
        if (triggerLabel !== 'level up') {
            conditions.push({ kind: 'custom', label: triggerLabel });
        }
    }

    return conditions;
};

// English: Traverses the raw PokeAPI evolution chain tree into flat root-to-leaf evolution paths
// Español: Recorre el árbol crudo de cadena evolutiva de PokéAPI para generar rutas planas de raíz a hoja
export const apiToEvolutionPaths = (
    dto: EvolutionChainResponseDto
): EvolutionStage[][] => {
    const paths: EvolutionStage[][] = [];

    const walkChain = (
        node: EvolutionChainNodeDto,
        currentPath: EvolutionStage[]
    ): void => {
        const speciesId = extractResourceIdFromUrl(node.species.url);
        if (speciesId === null) {
            return;
        }

        const stage: EvolutionStage = {
            id: speciesId,
            name: node.species.name,
            artworkUrl: getOfficialArtworkUrl(speciesId, false),
            shinyArtworkUrl: getOfficialArtworkUrl(speciesId, true),
            triggers: node.evolution_details.map(adaptEvolutionDetailToConditions),
        };

        const nextPath = [...currentPath, stage];

        if (node.evolves_to.length === 0) {
            paths.push(nextPath);
            return;
        }

        for (const childNode of node.evolves_to) {
            walkChain(childNode, nextPath);
        }
    };

    walkChain(dto.chain, []);
    return paths;
};

// English: Creates an empty TypeMatchupGroups container with initialized arrays
// Español: Crea un contenedor TypeMatchupGroups vacío con arreglos inicializados
export const createEmptyTypeMatchups = (): TypeMatchupGroups => ({
    superWeak: [],
    weak: [],
    normal: [],
    resistant: [],
    superResistant: [],
    immune: [],
});

// English: Initializes a neutral 1x damage multiplier map covering all 18 canonical attacking types
// Español: Inicializa un mapa de multiplicadores neutrales 1x cubriendo los 18 tipos atacantes canónicos
const createNeutralDamageMultipliers = (): Record<PokemonTypeName, number> => {
    return ALL_POKEMON_TYPES.reduce<Record<PokemonTypeName, number>>(
        (accumulator, typeName) => {
            accumulator[typeName] = MULTIPLIER_NORMAL;
            return accumulator;
        },
        {} as Record<PokemonTypeName, number>
    );
};

// English: Groups finalized damage multipliers into the 6 defensive effectiveness buckets
// Español: Agrupa los multiplicadores finales de daño en los 6 grupos de efectividad defensiva
const bucketDamageMultipliers = (
    damageMultipliers: Readonly<Record<PokemonTypeName, number>>
): TypeMatchupGroups => {
    const groups = createEmptyTypeMatchups();

    for (const attackingType of ALL_POKEMON_TYPES) {
        const multiplier = damageMultipliers[attackingType];

        if (multiplier === MULTIPLIER_SUPER_WEAK) {
            groups.superWeak.push(attackingType);
        } else if (multiplier === MULTIPLIER_WEAK) {
            groups.weak.push(attackingType);
        } else if (multiplier === MULTIPLIER_NORMAL) {
            groups.normal.push(attackingType);
        } else if (multiplier === MULTIPLIER_RESISTANT) {
            groups.resistant.push(attackingType);
        } else if (multiplier === MULTIPLIER_SUPER_RESISTANT) {
            groups.superResistant.push(attackingType);
        } else if (multiplier === MULTIPLIER_IMMUNE) {
            groups.immune.push(attackingType);
        }
    }

    return groups;
};

// English: Synchronously computes combined defensive type matchups from the static Gen VI–IX 18x18 chart (0 HTTP calls)
// Español: Calcula síncronamente las defensas combinadas desde la matriz estática 18x18 Gen VI–IX (0 llamadas HTTP)
export const calculateStaticTypeMatchups = (
    types: readonly PokemonTypeName[]
): TypeMatchupGroups => {
    const uniqueTypes: PokemonTypeName[] = [];
    const seenTypes = new Set<PokemonTypeName>();

    for (const typeName of types) {
        if (isCanonicalPokemonType(typeName) && !seenTypes.has(typeName)) {
            seenTypes.add(typeName);
            uniqueTypes.push(typeName);
        }
    }

    if (uniqueTypes.length === 0) {
        return createEmptyTypeMatchups();
    }

    const damageMultipliers = createNeutralDamageMultipliers();

    for (const defendingType of uniqueTypes) {
        const relations = STATIC_TYPE_DEFENSE_CHART[defendingType];

        for (const sourceType of relations.doubleDamageFrom) {
            damageMultipliers[sourceType] *= DOUBLE_DAMAGE_FACTOR;
        }

        for (const sourceType of relations.halfDamageFrom) {
            damageMultipliers[sourceType] *= HALF_DAMAGE_FACTOR;
        }

        for (const sourceType of relations.noDamageFrom) {
            damageMultipliers[sourceType] *= NO_DAMAGE_FACTOR;
        }
    }

    return bucketDamageMultipliers(damageMultipliers);
};

// English: Calculates combined defensive damage multipliers across all types of a Pokémon from raw PokeAPI DTOs
// Español: Calcula los multiplicadores combinados de daño defensivo para todos los tipos desde DTOs crudos de PokéAPI
export const calculateTypeMatchups = (
    typeRelationsList: readonly TypeRelationsDetailDto[]
): TypeMatchupGroups => {
    if (typeRelationsList.length === 0) {
        return createEmptyTypeMatchups();
    }

    const damageMultipliers = createNeutralDamageMultipliers();

    for (const typeDetail of typeRelationsList) {
        const { double_damage_from, half_damage_from, no_damage_from } =
            typeDetail.damage_relations;

        for (const source of double_damage_from) {
            if (isCanonicalPokemonType(source.name)) {
                damageMultipliers[source.name] *= DOUBLE_DAMAGE_FACTOR;
            }
        }

        for (const source of half_damage_from) {
            if (isCanonicalPokemonType(source.name)) {
                damageMultipliers[source.name] *= HALF_DAMAGE_FACTOR;
            }
        }

        for (const source of no_damage_from) {
            if (isCanonicalPokemonType(source.name)) {
                damageMultipliers[source.name] *= NO_DAMAGE_FACTOR;
            }
        }
    }

    return bucketDamageMultipliers(damageMultipliers);
};

// English: Returns a finite number as-is or null when absent or non-finite
// Español: Devuelve un número finito tal cual o null cuando está ausente o no es finito
const toFiniteNumberOrNull = (value: number | null | undefined): number | null => {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

// English: Returns a finite number as-is or 0 when absent or non-finite
// Español: Devuelve un número finito tal cual o 0 cuando está ausente o no es finito
const toFiniteNumberOrZero = (value: number | null | undefined): number => {
    return typeof value === 'number' && Number.isFinite(value)
        ? value
        : DEFAULT_NUMERIC_MECHANIC;
};

// English: Resolves the localized move display name from dto.names with Title Case fallback
// Español: Resuelve el nombre localizado del movimiento desde dto.names con respaldo en Title Case
const resolveLocalizedMoveDetailName = (
    dto: MoveDetailDto,
    languageChain: readonly string[]
): string => {
    const names = dto.names ?? [];
    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = names.find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });

        if (matched) {
            return matched.name.trim();
        }
    }

    return formatMoveFallbackLabel(dto.name);
};

// English: Selects the most recent cleaned flavor text entry by highest version_group numeric ID
// Español: Selecciona la descripción limpia más reciente según el mayor ID numérico de version_group
const pickLatestMoveFlavorFromCandidates = (
    entries: readonly MoveFlavorTextEntryDto[]
): string => {
    let bestText = '';
    let bestVersionGroupId = -1;

    for (const entry of entries) {
        const cleaned = sanitizeFlavorText(entry.flavor_text);
        if (cleaned.length === 0) {
            continue;
        }

        const versionGroupUrl = entry.version_group?.url ?? '';
        const groupId = extractResourceIdFromUrl(versionGroupUrl) ?? -1;

        if (bestText.length === 0 || groupId >= bestVersionGroupId) {
            bestVersionGroupId = groupId;
            bestText = cleaned;
        }
    }

    return bestText;
};

// English: Resolves the latest official move flavor text following the PokeAPI language fallback chain
// Español: Resuelve la descripción oficial más reciente del movimiento siguiendo la cadena de idiomas de PokéAPI
const resolveLatestMoveFlavorText = (
    entries: readonly MoveFlavorTextEntryDto[],
    languageChain: readonly string[]
): string => {
    if (entries.length === 0) {
        return '';
    }

    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matchingEntries = entries.filter((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate;
        });

        const selected = pickLatestMoveFlavorFromCandidates(matchingEntries);
        if (selected.length > 0) {
            return selected;
        }
    }

    return pickLatestMoveFlavorFromCandidates(entries);
};

// English: Formats a raw PokeAPI effect entry by preferring short_effect, substituting $effect_chance, and cleaning whitespace
// Español: Formatea una entrada cruda de efecto priorizando short_effect, sustituyendo $effect_chance y limpiando espacios
const formatMoveEffectEntry = (
    entry: MoveEffectEntryDto,
    effectChance: number | null | undefined
): string => {
    const rawText =
        entry.short_effect.trim().length > 0 ? entry.short_effect : entry.effect;
    const substituted =
        typeof effectChance === 'number' && Number.isFinite(effectChance)
            ? rawText.replace(EFFECT_CHANCE_PLACEHOLDER_REGEX, String(effectChance))
            : rawText;

    return sanitizeFlavorText(substituted);
};

// English: Finds the first non-empty formatted effect description matching an ordered list of language codes
// Español: Encuentra la primera descripción de efecto formateada no vacía que coincida con una lista ordenada de idiomas
const findFirstMoveEffectForLanguages = (
    entries: readonly MoveEffectEntryDto[],
    languages: readonly string[],
    effectChance: number | null | undefined
): string | null => {
    for (const candidateLang of languages) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        for (const entry of entries) {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            if (entryLang !== normalizedCandidate) {
                continue;
            }

            const formatted = formatMoveEffectEntry(entry, effectChance);
            if (formatted.length > 0) {
                return formatted;
            }
        }
    }

    return null;
};

// English: Resolves effectText strictly in the active language (or falls back only when no official description exists)
// Español: Resuelve effectText estrictamente en el idioma activo (o usa respaldo solo si no existe descripción oficial)
const resolveMoveEffectText = (
    entries: readonly MoveEffectEntryDto[],
    effectChance: number | null | undefined,
    preferredLanguage: string,
    hasDescription: boolean
): string | null => {
    if (entries.length === 0) {
        return null;
    }

    const normalizedLanguage = normalizeDetailLanguage(preferredLanguage);
    const languageChain = getPokeApiLanguageChain(normalizedLanguage);
    const activeLanguageCodes =
        normalizedLanguage === FALLBACK_LANGUAGE_CODE
            ? [FALLBACK_LANGUAGE_CODE]
            : languageChain.filter(
                  (code) => code.trim().toLowerCase() !== FALLBACK_LANGUAGE_CODE
              );

    const activeMatch = findFirstMoveEffectForLanguages(
        entries,
        activeLanguageCodes,
        effectChance
    );
    if (activeMatch !== null) {
        return activeMatch;
    }

    // English: Prevent mixing English effect text into non-English languages when an official flavor description exists
    // Español: Evita mezclar texto de efecto en inglés dentro de otros idiomas cuando ya existe descripción oficial
    if (hasDescription) {
        return null;
    }

    const chainFallback = findFirstMoveEffectForLanguages(
        entries,
        languageChain,
        effectChance
    );
    if (chainFallback !== null) {
        return chainFallback;
    }

    for (const entry of entries) {
        const formatted = formatMoveEffectEntry(entry, effectChance);
        if (formatted.length > 0) {
            return formatted;
        }
    }

    return null;
};

// English: Extracts structured combat mechanics from a raw MoveDetailDto normalizing sentinel values
// Español: Extrae las mecánicas de combate estructuradas desde un MoveDetailDto crudo normalizando valores centinela
const extractMoveMechanics = (dto: MoveDetailDto): MoveMechanicsDetail => {
    const normalizedTarget = dto.target?.name?.trim().toLowerCase() ?? '';
    const target = normalizedTarget.length > 0 ? normalizedTarget : null;

    const generationUrl = dto.generation?.url?.trim() ?? '';
    const generationNumber =
        generationUrl.length > 0 ? extractResourceIdFromUrl(generationUrl) : null;

    const meta = dto.meta ?? null;
    const rawAilment = meta?.ailment?.name?.trim().toLowerCase() ?? '';
    const ailment =
        rawAilment.length > 0 &&
        rawAilment !== NO_AILMENT_SLUG &&
        rawAilment !== UNKNOWN_AILMENT_SLUG
            ? rawAilment
            : null;

    const statChanges: MoveStatChangeItem[] = [];
    for (const item of dto.stat_changes ?? []) {
        const rawStatName = item.stat?.name?.trim().toLowerCase() ?? '';
        const statKey = MOVE_STAT_KEY_MAP[rawStatName];
        if (
            statKey &&
            typeof item.change === 'number' &&
            Number.isFinite(item.change) &&
            item.change !== DEFAULT_NUMERIC_MECHANIC
        ) {
            statChanges.push({
                statKey,
                change: item.change,
            });
        }
    }

    return {
        target,
        generationNumber,
        ailment,
        ailmentChance:
            ailment !== null
                ? toFiniteNumberOrZero(meta?.ailment_chance)
                : DEFAULT_NUMERIC_MECHANIC,
        flinchChance: toFiniteNumberOrZero(meta?.flinch_chance),
        critRate: toFiniteNumberOrZero(meta?.crit_rate),
        drain: toFiniteNumberOrZero(meta?.drain),
        healing: toFiniteNumberOrZero(meta?.healing),
        minHits: toFiniteNumberOrNull(meta?.min_hits),
        maxHits: toFiniteNumberOrNull(meta?.max_hits),
        minTurns: toFiniteNumberOrNull(meta?.min_turns),
        maxTurns: toFiniteNumberOrNull(meta?.max_turns),
        statChanges,
        statChance: toFiniteNumberOrZero(meta?.stat_chance),
    };
};

// English: Maps a raw PokeAPI GET /move/{slug} DTO into a localized flat camelCase PokemonMoveDetail model
// Español: Mapea un DTO crudo de GET /move/{slug} de PokéAPI a un modelo plano localizado PokemonMoveDetail en camelCase
export const apiToPokemonMoveDetail = (
    dto: MoveDetailDto,
    preferredLanguage: string = FALLBACK_LANGUAGE_CODE
): PokemonMoveDetail => {
    const slug = dto.name.trim().toLowerCase();
    const languageChain = getPokeApiLanguageChain(preferredLanguage);

    const rawType = dto.type?.name?.trim().toLowerCase() ?? '';
    const type = isCanonicalPokemonType(rawType) ? rawType : null;

    const rawDamageClass = dto.damage_class?.name?.trim().toLowerCase() ?? '';
    const damageClass = isPokemonMoveDamageClass(rawDamageClass) ? rawDamageClass : null;

    const description = resolveLatestMoveFlavorText(
        dto.flavor_text_entries ?? [],
        languageChain
    );
    const effectText = resolveMoveEffectText(
        dto.effect_entries ?? [],
        dto.effect_chance,
        preferredLanguage,
        description.length > 0
    );

    return {
        id: dto.id,
        slug,
        name: resolveLocalizedMoveDetailName(dto, languageChain),
        type,
        damageClass,
        power: toFiniteNumberOrNull(dto.power),
        accuracy: toFiniteNumberOrNull(dto.accuracy),
        pp: toFiniteNumberOrNull(dto.pp),
        priority: toFiniteNumberOrZero(dto.priority),
        description,
        effectText,
        mechanics: extractMoveMechanics(dto),
    };
};

// English: Adapts GraphQL v1beta2 ability rows into a slug-to-localized-name dictionary using case-insensitive priority
// Español: Adapta filas GraphQL v1beta2 de habilidades en un diccionario slug-a-nombre localizado con prioridad case-insensitive
export const adaptGraphQlAbilityNamesToMap = (
    rows: readonly AbilityGraphQlRowDto[],
    languageChain: readonly string[]
): Record<string, string> => {
    const abilityNamesMap: Record<string, string> = {};

    for (const row of rows) {
        const slug = row.name?.trim().toLowerCase();
        if (!slug || !Array.isArray(row.abilitynames) || row.abilitynames.length === 0) {
            continue;
        }

        for (const candidateLang of languageChain) {
            const normalizedCandidate = candidateLang.trim().toLowerCase();
            const matched = row.abilitynames.find((entry) => {
                const entryLang = entry.language?.name?.trim().toLowerCase();
                return entryLang === normalizedCandidate && entry.name.trim().length > 0;
            });

            if (matched) {
                abilityNamesMap[slug] = matched.name.trim();
                break;
            }
        }
    }

    return abilityNamesMap;
};

// English: Combines extracted ability slots with localized GraphQL names falling back to Title Case labels
// Español: Combina slots de habilidades extraídos con nombres localizados de GraphQL usando respaldo Title Case
export const resolveEnrichedPokemonAbilities = (
    slots: readonly PokemonAbilitySlot[],
    abilityNamesMap?: Readonly<Record<string, string>>
): PokemonAbilitySummary[] => {
    return slots.map((slot) => {
        const localized = abilityNamesMap?.[slot.slug]?.trim();
        return {
            slug: slot.slug,
            name:
                localized && localized.length > 0
                    ? localized
                    : formatMoveFallbackLabel(slot.slug),
            isHidden: slot.isHidden,
            slot: slot.slot,
        };
    });
};

// English: Resolves the localized ability display name from dto.names with Title Case fallback
// Español: Resuelve el nombre localizado de la habilidad desde dto.names con respaldo en Title Case
const resolveLocalizedAbilityDetailName = (
    dto: AbilityDetailDto,
    languageChain: readonly string[]
): string => {
    const names = dto.names ?? [];
    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = names.find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });

        if (matched) {
            return matched.name.trim();
        }
    }

    return formatMoveFallbackLabel(dto.name);
};

// English: Maps a raw PokeAPI GET /ability/{slug} DTO into a localized flat camelCase PokemonAbilityDetail model
// Español: Mapea un DTO crudo de GET /ability/{slug} de PokéAPI a un modelo plano localizado PokemonAbilityDetail
export const apiToPokemonAbilityDetail = (
    dto: AbilityDetailDto,
    preferredLanguage: string = FALLBACK_LANGUAGE_CODE
): PokemonAbilityDetail => {
    const slug = dto.name.trim().toLowerCase();
    const languageChain = getPokeApiLanguageChain(preferredLanguage);

    const generationUrl = dto.generation?.url?.trim() ?? '';
    const generationNumber =
        generationUrl.length > 0 ? extractResourceIdFromUrl(generationUrl) : null;

    const description = resolveLatestMoveFlavorText(
        dto.flavor_text_entries ?? [],
        languageChain
    );
    const effectText = resolveMoveEffectText(
        dto.effect_entries ?? [],
        null,
        preferredLanguage,
        description.length > 0
    );

    return {
        id: dto.id,
        slug,
        name: resolveLocalizedAbilityDetailName(dto, languageChain),
        generationNumber,
        description,
        effectText,
    };
};
