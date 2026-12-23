import {
    calculateStaticTypeMatchups,
    computeDefensiveSolidityScore,
    formatPokeApiSlugToTitleCase,
    getOfficialArtworkUrl,
    getSpriteUrl,
    isCanonicalPokemonType,
    normalizePokeApiLanguage,
    sanitizePokeApiText,
} from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type {
    CompareGraphQlLocalizedNameDto,
    CompareGraphQlPokemonRowDto,
    CompareGraphQlSpeciesNameDto,
    CompareRestPokemonDto,
    CompareRestSpeciesDto,
} from '../types/compare.dto';
import type {
    ComparePokemonAbility,
    ComparePokemonEntry,
    ComparePokemonStats,
    CompareSpecialKind,
    CompareStatKey,
} from '../types/compare.types';

// English: Unit conversion divisors for PokeAPI measurements (decimeters to meters, hectograms to kilograms)
// Español: Divisores de conversión de unidades para medidas de PokéAPI (decímetros a metros, hectogramos a kilogramos)
const DECIMETERS_PER_METER = 10;
const HECTOGRAMS_PER_KILOGRAM = 10;

// English: PokeAPI ID threshold starting at which entries represent alternate forms (e.g., Mega, Alola, Galar)
// Español: Umbral de ID de PokéAPI a partir del cual las entradas representan formas alternas (Mega, Alola, Galar)
const ALTERNATE_FORM_ID_THRESHOLD = 10_000;

// English: Default English language code used to detect whether fallback Title Case ability labels are already localized
// Español: Código de idioma inglés usado para detectar si etiquetas Title Case de habilidades ya están localizadas
const ENGLISH_LANGUAGE_CODE = 'en';

// English: Mapping from PokeAPI kebab-case stat slugs to flat camelCase CompareStatKey keys
// Español: Mapeo desde slugs de estadísticas en kebab-case de PokéAPI a claves planas CompareStatKey
const STAT_SLUG_TO_KEY: Readonly<Record<string, CompareStatKey>> = {
    hp: 'hp',
    attack: 'attack',
    defense: 'defense',
    'special-attack': 'specialAttack',
    'special-defense': 'specialDefense',
    speed: 'speed',
};

// English: Structural snapshot matching detail-v7 cached payloads for zero-coupling cache hydration
// Español: Instantánea estructural compatible con entradas cacheadas detail-v7 para hidratación sin acoplamiento
export interface CachedPokemonDetailSnapshot {
    readonly id: number;
    readonly name: string;
    readonly localizedName?: string;
    readonly genus?: string;
    readonly specialKind?: CompareSpecialKind | null;
    readonly heightInMeters: number;
    readonly weightInKg: number;
    readonly artworkUrl?: string;
    readonly types: readonly PokemonTypeName[];
    readonly stats: readonly {
        readonly key: CompareStatKey;
        readonly value: number;
    }[];
    readonly totalStats: number;
    readonly abilities?: readonly {
        readonly slug: string;
        readonly isHidden: boolean;
        readonly slot: number;
    }[];
}

// English: Result of adapting a cached detail-v7 snapshot indicating whether abilities are fully localized
// Español: Resultado de adaptar una instantánea detail-v7 indicando si las habilidades están localizadas al 100%
export interface CachedDetailAdaptationResult {
    readonly entry: ComparePokemonEntry;
    readonly hasCompleteLocalizedAbilities: boolean;
}

// English: Resolves the first non-empty localized name from GraphQL name entries following language priority
// Español: Resuelve el primer nombre localizado no vacío desde entradas GraphQL siguiendo la prioridad de idiomas
const resolveLocalizedGraphQlName = (
    entries: readonly CompareGraphQlLocalizedNameDto[] | null | undefined,
    languageChain: readonly string[]
): string | null => {
    const safeEntries = entries ?? [];
    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = safeEntries.find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });

        if (matched) {
            return sanitizePokeApiText(matched.name);
        }
    }

    return null;
};

// English: Resolves localized species name and genus from GraphQL pokemonspeciesnames rows
// Español: Resuelve nombre localizado y categoría (genus) de especie desde filas pokemonspeciesnames de GraphQL
const resolveGraphQlSpeciesIdentity = (
    entries: readonly CompareGraphQlSpeciesNameDto[] | null | undefined,
    languageChain: readonly string[]
): { speciesName: string | null; genus: string } => {
    const safeEntries = entries ?? [];
    let speciesName: string | null = null;
    let genus = '';

    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        for (const entry of safeEntries) {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            if (entryLang !== normalizedCandidate) {
                continue;
            }

            if (speciesName === null) {
                const cleanedName = sanitizePokeApiText(entry.name ?? '');
                if (cleanedName.length > 0) {
                    speciesName = cleanedName;
                }
            }

            if (genus.length === 0) {
                const cleanedGenus = sanitizePokeApiText(entry.genus ?? '');
                if (cleanedGenus.length > 0) {
                    genus = cleanedGenus;
                }
            }
        }

        if (speciesName !== null && genus.length > 0) {
            break;
        }
    }

    return { speciesName, genus };
};

// English: Formats an alternate form display name preserving localized species name plus readable form suffix
// Español: Formatea el nombre visible de una forma alterna preservando el nombre localizado más su sufijo legible
const buildLocalizedDisplayName = (
    pokemonId: number,
    detailSlug: string,
    speciesSlug: string,
    localizedSpeciesName: string | null
): string => {
    if (!localizedSpeciesName) {
        return formatPokeApiSlugToTitleCase(detailSlug);
    }

    const normalizedDetail = detailSlug.trim().toLowerCase();
    const normalizedSpecies = speciesSlug.trim().toLowerCase();
    const isAlternateForm =
        pokemonId >= ALTERNATE_FORM_ID_THRESHOLD ||
        (normalizedSpecies.length > 0 && normalizedDetail !== normalizedSpecies);

    if (
        isAlternateForm &&
        normalizedSpecies.length > 0 &&
        normalizedDetail.startsWith(`${normalizedSpecies}-`)
    ) {
        const formSuffix = normalizedDetail.slice(normalizedSpecies.length + 1);
        const formattedSuffix = formatPokeApiSlugToTitleCase(formSuffix);
        if (formattedSuffix.length > 0) {
            return `${localizedSpeciesName} (${formattedSuffix})`;
        }
    }

    return localizedSpeciesName;
};

// English: Resolves special species classification using strict Mythical -> Legendary -> Baby precedence
// Español: Resuelve la clasificación especial de especie con precedencia estricta Singular -> Legendario -> Bebé
const resolveSpecialKind = (flags?: {
    is_mythical?: boolean;
    is_legendary?: boolean;
    is_baby?: boolean;
} | null): CompareSpecialKind | null => {
    if (flags?.is_mythical === true) {
        return 'mythical';
    }
    if (flags?.is_legendary === true) {
        return 'legendary';
    }
    if (flags?.is_baby === true) {
        return 'baby';
    }
    return null;
};

// English: Builds a complete ComparePokemonStats map, BST total, and defensive bulk score
// Español: Construye un mapa completo ComparePokemonStats, el total BST y el puntaje de resistencia (Bulk)
const buildStatsMetrics = (
    pairs: readonly { key: CompareStatKey; value: number }[]
): { stats: ComparePokemonStats; totalStats: number; bulkScore: number } => {
    const mutableStats: Record<CompareStatKey, number> = {
        hp: 0,
        attack: 0,
        defense: 0,
        specialAttack: 0,
        specialDefense: 0,
        speed: 0,
    };

    for (const item of pairs) {
        const safeValue =
            typeof item.value === 'number' && Number.isFinite(item.value) && item.value >= 0
                ? Math.trunc(item.value)
                : 0;
        mutableStats[item.key] = safeValue;
    }

    const totalStats =
        mutableStats.hp +
        mutableStats.attack +
        mutableStats.defense +
        mutableStats.specialAttack +
        mutableStats.specialDefense +
        mutableStats.speed;

    const bulkScore =
        mutableStats.hp + mutableStats.defense + mutableStats.specialDefense;

    return {
        stats: mutableStats,
        totalStats,
        bulkScore,
    };
};

// English: Deduplicates and orders abilities placing normal abilities before hidden abilities by ascending slot
// Español: Deduplica y ordena habilidades colocando normales antes que ocultas por slot ascendente
const normalizeAbilities = (
    candidates: readonly ComparePokemonAbility[]
): ComparePokemonAbility[] => {
    const sorted = [...candidates].sort((first, second) => {
        const hiddenDelta = Number(first.isHidden) - Number(second.isHidden);
        if (hiddenDelta !== 0) {
            return hiddenDelta;
        }
        return first.slot - second.slot;
    });

    const unique: ComparePokemonAbility[] = [];
    const seenSlugs = new Set<string>();
    for (const item of sorted) {
        if (item.slug.length === 0 || seenSlugs.has(item.slug)) {
            continue;
        }
        seenSlugs.add(item.slug);
        unique.push(item);
    }

    return unique;
};

// English: Adapts a minimal GraphQL v1beta2 Pokémon row into a complete ComparePokemonEntry
// Español: Adapta una fila mínima de Pokémon de GraphQL v1beta2 en un ComparePokemonEntry completo
export const adaptGraphQlPokemonToCompareEntry = (
    row: CompareGraphQlPokemonRowDto,
    languageChain: readonly string[]
): ComparePokemonEntry => {
    const slug = row.name.trim().toLowerCase();
    const types: PokemonTypeName[] = [];
    const seenTypes = new Set<PokemonTypeName>();

    const sortedTypes = [...(row.pokemontypes ?? [])].sort(
        (first, second) => first.slot - second.slot
    );
    for (const slotItem of sortedTypes) {
        const rawType = slotItem.type?.name?.trim().toLowerCase() ?? '';
        if (isCanonicalPokemonType(rawType) && !seenTypes.has(rawType)) {
            seenTypes.add(rawType);
            types.push(rawType);
        }
    }

    const statPairs: Array<{ key: CompareStatKey; value: number }> = [];
    for (const statItem of row.pokemonstats ?? []) {
        const statSlug = statItem.stat?.name?.trim().toLowerCase() ?? '';
        const statKey = STAT_SLUG_TO_KEY[statSlug];
        if (statKey) {
            statPairs.push({ key: statKey, value: statItem.base_stat });
        }
    }

    const { stats, totalStats, bulkScore } = buildStatsMetrics(statPairs);
    const matchups = calculateStaticTypeMatchups(types);
    const defensiveSolidityScore = computeDefensiveSolidityScore(matchups);

    const abilityCandidates: ComparePokemonAbility[] = [];
    for (const abilitySlot of row.pokemonabilities ?? []) {
        const abilitySlug = abilitySlot.ability?.name?.trim().toLowerCase() ?? '';
        if (abilitySlug.length === 0) {
            continue;
        }
        const localizedAbilityName =
            resolveLocalizedGraphQlName(
                abilitySlot.ability?.abilitynames,
                languageChain
            ) ?? formatPokeApiSlugToTitleCase(abilitySlug);

        abilityCandidates.push({
            slug: abilitySlug,
            name: localizedAbilityName,
            isHidden: Boolean(abilitySlot.is_hidden),
            slot: abilitySlot.slot,
        });
    }

    const { speciesName, genus } = resolveGraphQlSpeciesIdentity(
        row.pokemonspecy?.pokemonspeciesnames,
        languageChain
    );
    const localizedName = buildLocalizedDisplayName(
        row.id,
        slug,
        row.pokemonspecy?.name ?? '',
        speciesName
    );

    return {
        id: row.id,
        slug,
        name: row.name,
        localizedName,
        genus,
        specialKind: resolveSpecialKind(row.pokemonspecy),
        heightInMeters: row.height / DECIMETERS_PER_METER,
        weightInKg: row.weight / HECTOGRAMS_PER_KILOGRAM,
        artworkUrl: getOfficialArtworkUrl(row.id, false),
        spriteUrl: getSpriteUrl(row.id),
        types,
        stats,
        totalStats,
        bulkScore,
        defensiveSolidityScore,
        abilities: normalizeAbilities(abilityCandidates),
        source: 'graphql',
    };
};

// English: Adapts REST /pokemon/{id} and optional /pokemon-species/{speciesId} payloads into a ComparePokemonEntry
// Español: Adapta respuestas REST /pokemon/{id} y /pokemon-species/{speciesId} opcional a un ComparePokemonEntry
export const adaptRestPokemonToCompareEntry = (
    detailDto: CompareRestPokemonDto,
    speciesDto: CompareRestSpeciesDto | undefined,
    languageChain: readonly string[]
): ComparePokemonEntry => {
    const slug = detailDto.name.trim().toLowerCase();
    const types: PokemonTypeName[] = [];
    const seenTypes = new Set<PokemonTypeName>();

    const sortedTypes = [...(detailDto.types ?? [])].sort(
        (first, second) => first.slot - second.slot
    );
    for (const slotItem of sortedTypes) {
        const rawType = slotItem.type?.name?.trim().toLowerCase() ?? '';
        if (isCanonicalPokemonType(rawType) && !seenTypes.has(rawType)) {
            seenTypes.add(rawType);
            types.push(rawType);
        }
    }

    const statPairs: Array<{ key: CompareStatKey; value: number }> = [];
    for (const statItem of detailDto.stats ?? []) {
        const statSlug = statItem.stat?.name?.trim().toLowerCase() ?? '';
        const statKey = STAT_SLUG_TO_KEY[statSlug];
        if (statKey) {
            statPairs.push({ key: statKey, value: statItem.base_stat });
        }
    }

    const { stats, totalStats, bulkScore } = buildStatsMetrics(statPairs);
    const matchups = calculateStaticTypeMatchups(types);
    const defensiveSolidityScore = computeDefensiveSolidityScore(matchups);

    const abilityCandidates: ComparePokemonAbility[] = [];
    for (const abilitySlot of detailDto.abilities ?? []) {
        const abilitySlug = abilitySlot.ability?.name?.trim().toLowerCase() ?? '';
        if (abilitySlug.length === 0) {
            continue;
        }
        abilityCandidates.push({
            slug: abilitySlug,
            name: formatPokeApiSlugToTitleCase(abilitySlug),
            isHidden: Boolean(abilitySlot.is_hidden),
            slot: abilitySlot.slot,
        });
    }

    let localizedSpeciesName: string | null = null;
    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = (speciesDto?.names ?? []).find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });
        if (matched) {
            localizedSpeciesName = sanitizePokeApiText(matched.name);
            break;
        }
    }

    let genus = '';
    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = (speciesDto?.genera ?? []).find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.genus.trim().length > 0;
        });
        if (matched) {
            genus = sanitizePokeApiText(matched.genus);
            break;
        }
    }

    const localizedName = buildLocalizedDisplayName(
        detailDto.id,
        slug,
        speciesDto?.name ?? detailDto.species?.name ?? '',
        localizedSpeciesName
    );

    return {
        id: detailDto.id,
        slug,
        name: detailDto.name,
        localizedName,
        genus,
        specialKind: resolveSpecialKind(speciesDto),
        heightInMeters: detailDto.height / DECIMETERS_PER_METER,
        weightInKg: detailDto.weight / HECTOGRAMS_PER_KILOGRAM,
        artworkUrl: getOfficialArtworkUrl(detailDto.id, false),
        spriteUrl: getSpriteUrl(detailDto.id),
        types,
        stats,
        totalStats,
        bulkScore,
        defensiveSolidityScore,
        abilities: normalizeAbilities(abilityCandidates),
        source: 'rest-fallback',
    };
};

// English: Hydrates a ComparePokemonEntry from a cached detail-v7 snapshot preserving full Track 1 & Track 2 metadata
// Español: Hidrata un ComparePokemonEntry desde caché detail-v7 conservando metadatos completos de Track 1 y Track 2
export const adaptCachedDetailToCompareEntry = (
    cachedDetail: CachedPokemonDetailSnapshot | undefined,
    cachedAbilityNamesMap?: Readonly<Record<string, string>>,
    language: string = ENGLISH_LANGUAGE_CODE
): CachedDetailAdaptationResult | null => {
    if (!cachedDetail || typeof cachedDetail.id !== 'number' || cachedDetail.id <= 0) {
        return null;
    }

    const normalizedLanguage = normalizePokeApiLanguage(language);
    const slug = cachedDetail.name.trim().toLowerCase();
    const { stats, totalStats, bulkScore } = buildStatsMetrics(cachedDetail.stats);
    const matchups = calculateStaticTypeMatchups(cachedDetail.types);
    const defensiveSolidityScore = computeDefensiveSolidityScore(matchups);

    const rawAbilities = cachedDetail.abilities ?? [];
    let allAbilitiesLocalized = true;
    const abilityCandidates: ComparePokemonAbility[] = rawAbilities.map((slot) => {
        const abilitySlug = slot.slug.trim().toLowerCase();
        const localized = cachedAbilityNamesMap?.[abilitySlug]?.trim();
        const hasLocalizedMatch = Boolean(localized && localized.length > 0);
        if (!hasLocalizedMatch && normalizedLanguage !== ENGLISH_LANGUAGE_CODE) {
            allAbilitiesLocalized = false;
        }

        return {
            slug: abilitySlug,
            name: hasLocalizedMatch
                ? (localized as string)
                : formatPokeApiSlugToTitleCase(abilitySlug),
            isHidden: Boolean(slot.isHidden),
            slot: slot.slot,
        };
    });

    const entry: ComparePokemonEntry = {
        id: cachedDetail.id,
        slug,
        name: cachedDetail.name,
        localizedName:
            cachedDetail.localizedName && cachedDetail.localizedName.trim().length > 0
                ? cachedDetail.localizedName.trim()
                : formatPokeApiSlugToTitleCase(slug),
        genus: cachedDetail.genus?.trim() ?? '',
        specialKind: cachedDetail.specialKind ?? null,
        heightInMeters: cachedDetail.heightInMeters,
        weightInKg: cachedDetail.weightInKg,
        artworkUrl:
            cachedDetail.artworkUrl && cachedDetail.artworkUrl.trim().length > 0
                ? cachedDetail.artworkUrl.trim()
                : getOfficialArtworkUrl(cachedDetail.id, false),
        spriteUrl: getSpriteUrl(cachedDetail.id),
        types: cachedDetail.types,
        stats,
        totalStats: cachedDetail.totalStats > 0 ? cachedDetail.totalStats : totalStats,
        bulkScore,
        defensiveSolidityScore,
        abilities: normalizeAbilities(abilityCandidates),
        source: 'detail-cache',
    };

    return {
        entry,
        hasCompleteLocalizedAbilities: allAbilitiesLocalized,
    };
};
