import { getOfficialArtworkUrl } from '@/shared/api';
import {
    normalizeAppLanguage,
    type PokemonTypeName,
    type SupportedAppLanguage,
} from '@/shared/types';
import type {
    EvolutionChainNodeDto,
    EvolutionChainResponseDto,
    EvolutionDetailDto,
    FlavorTextEntryDto,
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
    PokemonDetail,
    PokemonStatItem,
    PokemonStatKey,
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

// English: Resolves the earliest historical debut sprite (Gen I -> Gen VII, skipping tiny icons), falling back to front_default and official artwork
// Español: Resuelve el primer sprite histórico de debut (Gen I -> Gen VII, omitiendo íconos diminutos), respaldando en front_default e ilustración oficial
export const resolveClassicSpriteUrl = (detailDto: PokemonDetailDto): string => {
    const versions = detailDto.sprites?.versions;
    const gen1 = versions?.['generation-i'];
    const gen2 = versions?.['generation-ii'];
    const gen3 = versions?.['generation-iii'];
    const gen4 = versions?.['generation-iv'];
    const gen5 = versions?.['generation-v'];
    const gen6 = versions?.['generation-vi'];
    const gen7 = versions?.['generation-vii'];

    const orderedCandidates: readonly (string | null | undefined)[] = [
        gen1?.['red-blue']?.front_transparent,
        gen1?.['red-blue']?.front_default,
        gen1?.yellow?.front_transparent,
        gen1?.yellow?.front_default,
        gen2?.gold?.front_transparent,
        gen2?.gold?.front_default,
        gen2?.silver?.front_transparent,
        gen2?.silver?.front_default,
        gen2?.crystal?.front_transparent,
        gen2?.crystal?.front_default,
        gen3?.['ruby-sapphire']?.front_default,
        gen3?.emerald?.front_default,
        gen3?.['firered-leafgreen']?.front_default,
        gen4?.['diamond-pearl']?.front_default,
        gen4?.platinum?.front_default,
        gen4?.['heartgold-soulsilver']?.front_default,
        gen5?.['black-white']?.front_default,
        gen6?.['x-y']?.front_default,
        gen6?.['omegaruby-alphasapphire']?.front_default,
        gen7?.['ultra-sun-ultra-moon']?.front_default,
        detailDto.sprites?.front_default,
    ];

    return pickFirstNonEmptyUrl(orderedCandidates) ?? getOfficialArtworkUrl(detailDto.id, false);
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

    const moveSlugs = detailDto.moves
        .map((moveItem) => moveItem.move.name.trim().toLowerCase())
        .filter((slug) => slug.length > 0);
    const moves = resolveLocalizedMoveNames(moveSlugs);

    return {
        id: detailDto.id,
        name: detailDto.name,
        localizedName: resolveLocalizedPokemonName(detailDto, speciesDto, preferredLanguage),
        heightInMeters: detailDto.height / DECIMETERS_PER_METER,
        weightInKg: detailDto.weight / HECTOGRAMS_PER_KILOGRAM,
        description: cleanFlavorText(
            speciesDto?.flavor_text_entries ?? [],
            preferredLanguage
        ),
        types,
        stats,
        totalStats,
        moveSlugs,
        moves,
        artworkUrl: getOfficialArtworkUrl(detailDto.id, false),
        shinyArtworkUrl: getOfficialArtworkUrl(detailDto.id, true),
        classicSpriteUrl: resolveClassicSpriteUrl(detailDto),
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

// English: Calculates combined defensive damage multipliers across all types of a Pokémon
// Español: Calcula los multiplicadores combinados de daño defensivo para todos los tipos de un Pokémon
export const calculateTypeMatchups = (
    typeRelationsList: readonly TypeRelationsDetailDto[]
): TypeMatchupGroups => {
    if (typeRelationsList.length === 0) {
        return createEmptyTypeMatchups();
    }

    // English: Initialize every canonical attacking type at 1x neutral damage
    // Español: Inicializa cada tipo atacante canónico con daño neutral 1x
    const damageMultipliers = ALL_POKEMON_TYPES.reduce<Record<PokemonTypeName, number>>(
        (accumulator, typeName) => {
            accumulator[typeName] = MULTIPLIER_NORMAL;
            return accumulator;
        },
        {} as Record<PokemonTypeName, number>
    );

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
