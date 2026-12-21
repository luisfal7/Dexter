import {
    extractPokeApiResourceId,
    formatPokeApiSlugToTitleCase,
    sanitizePokeApiText,
} from '@/shared/api';
import type {
    EncounterGraphQlRowDto,
    EncounterLocalizedNameDto,
    PokemonRestEncounterDto,
} from '../types/pokemonDetail.dto';
import type {
    PokemonEncounterCondition,
    PokemonEncounterConditionKey,
    PokemonEncounterEntry,
    PokemonEncounterMethodKey,
    PokemonEncountersResult,
    PokemonEncountersSource,
    PokemonVersionEncounterGroup,
} from '../types/pokemonDetail.types';

// English: Upper bound applied when summing encounter slot chances into a single consolidated probability
// Español: Límite superior aplicado al sumar probabilidades de slots en una sola probabilidad consolidada
const MAX_ENCOUNTER_CHANCE_PERCENT = 100;

// English: Default sentinel value when an encounter chance is absent during sorting
// Español: Valor centinela predeterminado cuando falta la probabilidad de encuentro al ordenar
const MISSING_CHANCE_SORT_VALUE = -1;

// English: Regex removing the technical trailing "-area" suffix from raw PokeAPI location-area slugs
// Español: Regex que elimina el sufijo técnico "-area" de slugs crudos de location-area de PokéAPI
const TRAILING_AREA_SLUG_REGEX = /-area$/i;

// English: Regex removing redundant trailing " area" wording from display location labels
// Español: Regex que elimina la palabra redundante final " area" en etiquetas de ubicación
const TRAILING_AREA_LABEL_REGEX = /\s+area$/i;

// English: Regex detecting negative sentinel condition slugs indicating the absence of a special trigger
// Español: Regex que detecta slugs centinela negativos que indican ausencia de condición especial
const NEGATIVE_SENTINEL_CONDITION_REGEX = /(?:-(?:no|off|none)|-not-[a-z0-9-]+)$/i;

// English: Explicit set of known negative sentinel condition slugs filtered out to keep encounter rows clean
// Español: Conjunto explícito de slugs centinela negativos descartados para mantener limpias las filas de encuentro
const NEGATIVE_SENTINEL_CONDITION_SET: ReadonlySet<string> = new Set<string>([
    'swarm-no',
    'radar-off',
    'radio-off',
    'slot2-none',
    'other-none',
    'story-progress-none',
    'tv-option-none',
    'item-none',
    'great-marsh-daily-slot-none',
    'bug-catching-contest-no',
    'backlot-not-mentioned',
]);

// English: Mapping from the 16 canonical PokeAPI encounter method slugs to camelCase i18n keys
// Español: Mapeo desde los 16 slugs canónicos de métodos de encuentro de PokéAPI a claves i18n en camelCase
const ENCOUNTER_METHOD_KEY_MAP: Readonly<Record<string, PokemonEncounterMethodKey>> = {
    walk: 'walk',
    'old-rod': 'oldRod',
    'good-rod': 'goodRod',
    'super-rod': 'superRod',
    surf: 'surf',
    'rock-smash': 'rockSmash',
    headbutt: 'headbutt',
    'dark-grass': 'darkGrass',
    'grass-spots': 'grassSpots',
    'cave-spots': 'caveSpots',
    'bridge-spots': 'bridgeSpots',
    'surf-spots': 'surfSpots',
    'super-rod-spots': 'superRodSpots',
    gift: 'gift',
    'gift-egg': 'giftEgg',
    'only-one': 'onlyOne',
};

// English: Mapping from the 11 canonical active encounter condition slugs to camelCase i18n keys
// Español: Mapeo desde los 11 slugs canónicos de condiciones activas de encuentro a claves i18n en camelCase
const ENCOUNTER_CONDITION_KEY_MAP: Readonly<
    Record<string, PokemonEncounterConditionKey>
> = {
    'time-morning': 'timeMorning',
    'time-day': 'timeDay',
    'time-night': 'timeNight',
    'season-spring': 'seasonSpring',
    'season-summer': 'seasonSummer',
    'season-autumn': 'seasonAutumn',
    'season-winter': 'seasonWinter',
    'swarm-yes': 'swarmYes',
    'radar-on': 'radarOn',
    'radio-hoenn': 'radioHoenn',
    'radio-sinnoh': 'radioSinnoh',
};

// English: Static fallback mapping from PokeAPI game version slugs to generation numbers for REST fallback sorting
// Español: Mapeo estático de respaldo desde slugs de edición de PokéAPI a número de generación para ordenamiento REST
const VERSION_GENERATION_BY_SLUG: Readonly<Record<string, number>> = {
    red: 1,
    blue: 1,
    yellow: 1,
    'red-japan': 1,
    'green-japan': 1,
    'blue-japan': 1,
    gold: 2,
    silver: 2,
    crystal: 2,
    ruby: 3,
    sapphire: 3,
    emerald: 3,
    firered: 3,
    leafgreen: 3,
    colosseum: 3,
    xd: 3,
    diamond: 4,
    pearl: 4,
    platinum: 4,
    heartgold: 4,
    soulsilver: 4,
    black: 5,
    white: 5,
    'black-2': 5,
    'white-2': 5,
    x: 6,
    y: 6,
    'omega-ruby': 6,
    'alpha-sapphire': 6,
    sun: 7,
    moon: 7,
    'ultra-sun': 7,
    'ultra-moon': 7,
    'lets-go-pikachu': 7,
    'lets-go-eevee': 7,
    sword: 8,
    shield: 8,
    'the-isle-of-armor': 8,
    'the-crown-tundra': 8,
    'brilliant-diamond': 8,
    'shining-pearl': 8,
    'legends-arceus': 8,
    scarlet: 9,
    violet: 9,
    'the-teal-mask': 9,
    'the-indigo-disk': 9,
    'legends-za': 9,
};

// English: Intermediate normalized encounter record shared by GraphQL and REST adapters before consolidation
// Español: Registro intermedio normalizado compartido por los adaptadores GraphQL y REST antes de consolidar
export interface RawEncounterRecord {
    readonly versionId: number;
    readonly versionSlug: string;
    readonly versionName: string;
    readonly generationNumber: number | null;
    readonly locationAreaSlug: string;
    readonly locationName: string;
    readonly methodSlug: string;
    readonly methodFallbackLabel: string;
    readonly minLevel: number;
    readonly maxLevel: number;
    readonly chance: number;
    readonly maxChanceFallback: number;
    readonly conditions: readonly {
        readonly slug: string;
        readonly fallbackLabel: string;
    }[];
}

// English: Internal mutable accumulator used while merging fragmented encounter slots
// Español: Acumulador mutable interno usado al fusionar slots fragmentados de encuentro
interface ConsolidatedBucketAccumulator {
    readonly id: string;
    readonly versionId: number;
    readonly versionSlug: string;
    readonly versionName: string;
    readonly generationNumber: number | null;
    readonly locationAreaSlug: string;
    readonly locationName: string;
    readonly methodSlug: string;
    readonly methodKey: PokemonEncounterMethodKey | null;
    readonly methodFallbackLabel: string;
    minLevel: number;
    maxLevel: number;
    chanceSum: number;
    maxChanceFallback: number;
    readonly conditions: readonly PokemonEncounterCondition[];
}

// English: Localized name match carrying its priority rank inside the requested PokeAPI language chain
// Español: Coincidencia de nombre localizado con su rango de prioridad dentro de la cadena de idiomas de PokéAPI
interface LocalizedNameMatch {
    readonly name: string;
    readonly rank: number;
}

// English: Resolves the highest-priority non-empty localized name along with its language chain rank
// Español: Resuelve el nombre localizado no vacío de mayor prioridad junto con su rango en la cadena de idiomas
const resolveLocalizedNameWithRank = (
    names: readonly EncounterLocalizedNameDto[] | null | undefined,
    languageChain: readonly string[]
): LocalizedNameMatch | null => {
    const safeNames = names ?? [];
    for (let rank = 0; rank < languageChain.length; rank += 1) {
        const normalizedCandidate = languageChain[rank].trim().toLowerCase();
        const matched = safeNames.find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });

        if (matched) {
            return {
                name: sanitizePokeApiText(matched.name),
                rank,
            };
        }
    }

    return null;
};

// English: Returns true when a condition slug only denotes the absence of a special encounter condition
// Español: Devuelve true cuando un slug de condición solo indica ausencia de una condición especial de encuentro
export const isSentinelNegativeCondition = (rawSlug: string): boolean => {
    const normalized = rawSlug.trim().toLowerCase();
    if (normalized.length === 0) {
        return true;
    }

    return (
        NEGATIVE_SENTINEL_CONDITION_SET.has(normalized) ||
        NEGATIVE_SENTINEL_CONDITION_REGEX.test(normalized)
    );
};

// English: Strips the technical "-area" suffix and formats a location-area slug into a clean readable label
// Español: Retira el sufijo técnico "-area" y formatea un slug de location-area en una etiqueta natural legible
const formatLocationAreaSlug = (locationAreaSlug: string): string => {
    const trimmed = locationAreaSlug.trim().toLowerCase();
    const withoutArea = trimmed.replace(TRAILING_AREA_SLUG_REGEX, '');
    const baseSlug = withoutArea.length > 0 ? withoutArea : trimmed;
    return formatPokeApiSlugToTitleCase(baseSlug);
};

// English: Builds a clean natural location name prioritizing localized GraphQL location and distinct sub-area names
// Español: Construye un nombre natural de ubicación priorizando el nombre localizado y el sub-área distinta de GraphQL
export const formatEncounterLocationName = (
    locationAreaSlug: string,
    localizedLocationMatch?: LocalizedNameMatch | null,
    localizedAreaMatch?: LocalizedNameMatch | null
): string => {
    const cleanedLocation = localizedLocationMatch?.name
        ? localizedLocationMatch.name.replace(TRAILING_AREA_LABEL_REGEX, '').trim()
        : '';
    const cleanedArea = localizedAreaMatch?.name
        ? localizedAreaMatch.name.replace(TRAILING_AREA_LABEL_REGEX, '').trim()
        : '';

    if (cleanedLocation.length > 0) {
        const canCombineArea =
            cleanedArea.length > 0 &&
            localizedAreaMatch !== null &&
            localizedAreaMatch !== undefined &&
            localizedLocationMatch !== null &&
            localizedLocationMatch !== undefined &&
            localizedAreaMatch.rank <= localizedLocationMatch.rank;

        if (canCombineArea) {
            const lowerLoc = cleanedLocation.toLowerCase();
            const lowerArea = cleanedArea.toLowerCase();
            if (lowerArea !== lowerLoc) {
                if (lowerArea.includes(lowerLoc)) {
                    return cleanedArea;
                }
                return `${cleanedLocation} (${cleanedArea})`;
            }
        }

        return cleanedLocation;
    }

    if (cleanedArea.length > 0) {
        return cleanedArea;
    }

    return formatLocationAreaSlug(locationAreaSlug);
};

// English: Sanitizes a finite positive integer level or returns 1 as safe fallback
// Español: Sanea un nivel entero positivo finito o devuelve 1 como respaldo seguro
const toSafeLevel = (value: number | null | undefined): number => {
    return typeof value === 'number' && Number.isFinite(value) && value >= 1
        ? Math.trunc(value)
        : 1;
};

// English: Sanitizes a non-negative finite encounter chance or returns 0
// Español: Sanea una probabilidad de encuentro finita no negativa o devuelve 0
const toSafeChance = (value: number | null | undefined): number => {
    return typeof value === 'number' && Number.isFinite(value) && value > 0
        ? value
        : 0;
};

// English: Creates an empty encounters result for species with no wild encounters
// Español: Crea un resultado vacío de encuentros para especies que no aparecen en estado salvaje
export const createEmptyEncountersResult = (
    source: PokemonEncountersSource = 'graphql'
): PokemonEncountersResult => ({
    groups: [],
    totalEditions: 0,
    totalLocations: 0,
    source,
});

// English: Consolidates fragmented raw encounter slots, filters negative sentinels, and groups by game edition
// Español: Consolida slots fragmentados de encuentro, filtra centinelas negativos y agrupa por edición del juego
export const consolidatePokemonEncounters = (
    records: readonly RawEncounterRecord[],
    source: PokemonEncountersSource
): PokemonEncountersResult => {
    if (records.length === 0) {
        return createEmptyEncountersResult(source);
    }

    const bucketMap = new Map<string, ConsolidatedBucketAccumulator>();

    for (const record of records) {
        const versionSlug = record.versionSlug.trim().toLowerCase();
        const locationAreaSlug = record.locationAreaSlug.trim().toLowerCase();
        const methodSlug = record.methodSlug.trim().toLowerCase();
        if (
            versionSlug.length === 0 ||
            locationAreaSlug.length === 0 ||
            methodSlug.length === 0
        ) {
            continue;
        }

        // English: Keep only active special conditions, deduplicated and sorted alphabetically by slug
        // Español: Conserva solo condiciones especiales activas, deduplicadas y ordenadas alfabéticamente por slug
        const activeConditionsBySlug = new Map<string, PokemonEncounterCondition>();
        for (const rawCondition of record.conditions) {
            const condSlug = rawCondition.slug.trim().toLowerCase();
            if (
                isSentinelNegativeCondition(condSlug) ||
                activeConditionsBySlug.has(condSlug)
            ) {
                continue;
            }

            const cleanedLabel = rawCondition.fallbackLabel.trim();
            activeConditionsBySlug.set(condSlug, {
                slug: condSlug,
                conditionKey: ENCOUNTER_CONDITION_KEY_MAP[condSlug] ?? null,
                fallbackLabel:
                    cleanedLabel.length > 0
                        ? cleanedLabel
                        : formatPokeApiSlugToTitleCase(condSlug),
            });
        }

        const sortedConditions = Array.from(activeConditionsBySlug.values()).sort(
            (first, second) => first.slug.localeCompare(second.slug)
        );
        const conditionSignature = sortedConditions.map((item) => item.slug).join('|');
        const compositeKey = `${versionSlug}::${locationAreaSlug}::${methodSlug}::${conditionSignature}`;

        const minLevel = toSafeLevel(record.minLevel);
        const maxLevel = Math.max(minLevel, toSafeLevel(record.maxLevel));
        const chance = toSafeChance(record.chance);
        const maxChanceFallback = toSafeChance(record.maxChanceFallback);

        const existing = bucketMap.get(compositeKey);
        if (existing) {
            existing.minLevel = Math.min(existing.minLevel, minLevel);
            existing.maxLevel = Math.max(existing.maxLevel, maxLevel);
            existing.chanceSum += chance;
            if (maxChanceFallback > existing.maxChanceFallback) {
                existing.maxChanceFallback = maxChanceFallback;
            }
            continue;
        }

        const methodFallback = record.methodFallbackLabel.trim();
        bucketMap.set(compositeKey, {
            id: compositeKey,
            versionId: record.versionId,
            versionSlug,
            versionName: record.versionName,
            generationNumber: record.generationNumber,
            locationAreaSlug,
            locationName: record.locationName,
            methodSlug,
            methodKey: ENCOUNTER_METHOD_KEY_MAP[methodSlug] ?? null,
            methodFallbackLabel:
                methodFallback.length > 0
                    ? methodFallback
                    : formatPokeApiSlugToTitleCase(methodSlug),
            minLevel,
            maxLevel,
            chanceSum: chance,
            maxChanceFallback,
            conditions: sortedConditions,
        });
    }

    // English: Group consolidated encounter entries by game version slug
    // Español: Agrupa las entradas consolidadas de encuentro por slug de edición del juego
    const groupsByVersion = new Map<
        string,
        {
            versionId: number;
            versionSlug: string;
            versionName: string;
            generationNumber: number | null;
            entries: PokemonEncounterEntry[];
        }
    >();

    for (const bucket of bucketMap.values()) {
        const resolvedChance =
            bucket.chanceSum > 0
                ? Math.min(MAX_ENCOUNTER_CHANCE_PERCENT, Math.round(bucket.chanceSum))
                : bucket.maxChanceFallback > 0
                  ? Math.min(
                        MAX_ENCOUNTER_CHANCE_PERCENT,
                        Math.round(bucket.maxChanceFallback)
                    )
                  : null;

        const entry: PokemonEncounterEntry = {
            id: bucket.id,
            locationAreaSlug: bucket.locationAreaSlug,
            locationName: bucket.locationName,
            methodSlug: bucket.methodSlug,
            methodKey: bucket.methodKey,
            methodFallbackLabel: bucket.methodFallbackLabel,
            minLevel: bucket.minLevel,
            maxLevel: bucket.maxLevel,
            chance: resolvedChance,
            conditions: bucket.conditions,
        };

        const existingGroup = groupsByVersion.get(bucket.versionSlug);
        if (existingGroup) {
            existingGroup.entries.push(entry);
        } else {
            groupsByVersion.set(bucket.versionSlug, {
                versionId: bucket.versionId,
                versionSlug: bucket.versionSlug,
                versionName: bucket.versionName,
                generationNumber: bucket.generationNumber,
                entries: [entry],
            });
        }
    }

    // English: Sort locations inside each edition by highest capture chance desc, then location name asc
    // Español: Ordena ubicaciones en cada edición por mayor probabilidad desc y luego nombre ascendente
    const groups: PokemonVersionEncounterGroup[] = Array.from(
        groupsByVersion.values()
    ).map((group) => {
        group.entries.sort((first, second) => {
            const firstChance = first.chance ?? MISSING_CHANCE_SORT_VALUE;
            const secondChance = second.chance ?? MISSING_CHANCE_SORT_VALUE;
            if (firstChance !== secondChance) {
                return secondChance - firstChance;
            }

            const nameDelta = first.locationName.localeCompare(second.locationName);
            if (nameDelta !== 0) {
                return nameDelta;
            }

            return first.methodSlug.localeCompare(second.methodSlug);
        });

        return {
            versionId: group.versionId,
            versionSlug: group.versionSlug,
            versionName: group.versionName,
            generationNumber: group.generationNumber,
            entries: group.entries,
        };
    });

    // English: Sort editions newest generation first (generationNumber desc, then versionId asc; unknown gens last by versionId desc)
    // Español: Ordena ediciones por generación más reciente primero (generationNumber desc, versionId asc; desconocidas al final)
    groups.sort((first, second) => {
        if (first.generationNumber !== null && second.generationNumber !== null) {
            if (first.generationNumber !== second.generationNumber) {
                return second.generationNumber - first.generationNumber;
            }
            return first.versionId - second.versionId;
        }
        if (first.generationNumber !== null) {
            return -1;
        }
        if (second.generationNumber !== null) {
            return 1;
        }
        return second.versionId - first.versionId;
    });

    const totalLocations = groups.reduce((sum, group) => sum + group.entries.length, 0);

    return {
        groups,
        totalEditions: groups.length,
        totalLocations,
        source,
    };
};

// English: Adapts raw GraphQL v1beta2 encounter rows into localized consolidated game-edition groups
// Español: Adapta filas crudas de encuentros de GraphQL v1beta2 en grupos consolidados y localizados por edición
export const adaptGraphQlEncounters = (
    rows: readonly EncounterGraphQlRowDto[],
    languageChain: readonly string[]
): PokemonEncountersResult => {
    const rawRecords: RawEncounterRecord[] = [];

    for (const row of rows) {
        const version = row.version;
        const locationArea = row.locationarea;
        const slot = row.encounterslot;
        const method = slot?.encountermethod;

        if (!version || !locationArea || !method) {
            continue;
        }

        const versionSlug = version.name.trim().toLowerCase();
        const versionMatch = resolveLocalizedNameWithRank(
            version.versionnames,
            languageChain
        );
        const versionName =
            versionMatch?.name ?? formatPokeApiSlugToTitleCase(versionSlug);

        const rawGenId = version.versiongroup?.generation_id;
        const generationNumber =
            typeof rawGenId === 'number' && Number.isFinite(rawGenId) && rawGenId > 0
                ? rawGenId
                : (VERSION_GENERATION_BY_SLUG[versionSlug] ?? null);

        const locationMatch = resolveLocalizedNameWithRank(
            locationArea.location?.locationnames,
            languageChain
        );
        const areaMatch = resolveLocalizedNameWithRank(
            locationArea.locationareanames,
            languageChain
        );
        const locationName = formatEncounterLocationName(
            locationArea.name,
            locationMatch,
            areaMatch
        );

        const methodSlug = method.name.trim().toLowerCase();
        const methodMatch = resolveLocalizedNameWithRank(
            method.encountermethodnames,
            languageChain
        );
        const methodFallbackLabel =
            methodMatch?.name ?? formatPokeApiSlugToTitleCase(methodSlug);

        const conditions: Array<{ slug: string; fallbackLabel: string }> = [];
        for (const condMap of row.encounterconditionvaluemaps ?? []) {
            const condValue = condMap.encounterconditionvalue;
            if (!condValue) {
                continue;
            }
            const condSlug = condValue.name.trim().toLowerCase();
            const condMatch = resolveLocalizedNameWithRank(
                condValue.encounterconditionvaluenames,
                languageChain
            );
            conditions.push({
                slug: condSlug,
                fallbackLabel:
                    condMatch?.name ?? formatPokeApiSlugToTitleCase(condSlug),
            });
        }

        rawRecords.push({
            versionId: version.id,
            versionSlug,
            versionName,
            generationNumber,
            locationAreaSlug: locationArea.name,
            locationName,
            methodSlug,
            methodFallbackLabel,
            minLevel: row.min_level,
            maxLevel: row.max_level,
            chance: toSafeChance(slot?.rarity),
            maxChanceFallback: 0,
            conditions,
        });
    }

    return consolidatePokemonEncounters(rawRecords, 'graphql');
};

// English: Adapts raw REST GET /pokemon/{id}/encounters payloads through the shared consolidation pipeline
// Español: Adapta respuestas crudas REST GET /pokemon/{id}/encounters usando el mismo pipeline de consolidación
export const adaptRestEncounters = (
    rows: readonly PokemonRestEncounterDto[]
): PokemonEncountersResult => {
    const rawRecords: RawEncounterRecord[] = [];

    for (const areaEntry of rows) {
        const locationAreaSlug = areaEntry.location_area?.name?.trim().toLowerCase() ?? '';
        if (locationAreaSlug.length === 0) {
            continue;
        }

        const locationName = formatEncounterLocationName(locationAreaSlug);

        for (const versionDetail of areaEntry.version_details ?? []) {
            const versionSlug = versionDetail.version?.name?.trim().toLowerCase() ?? '';
            if (versionSlug.length === 0) {
                continue;
            }

            const versionId =
                extractPokeApiResourceId(versionDetail.version.url) ?? 0;
            const versionName = formatPokeApiSlugToTitleCase(versionSlug);
            const generationNumber = VERSION_GENERATION_BY_SLUG[versionSlug] ?? null;
            const maxChanceFallback = toSafeChance(versionDetail.max_chance);

            for (const detail of versionDetail.encounter_details ?? []) {
                const methodSlug = detail.method?.name?.trim().toLowerCase() ?? '';
                if (methodSlug.length === 0) {
                    continue;
                }

                const conditions = (detail.condition_values ?? []).map((cond) => {
                    const condSlug = cond.name.trim().toLowerCase();
                    return {
                        slug: condSlug,
                        fallbackLabel: formatPokeApiSlugToTitleCase(condSlug),
                    };
                });

                rawRecords.push({
                    versionId,
                    versionSlug,
                    versionName,
                    generationNumber,
                    locationAreaSlug,
                    locationName,
                    methodSlug,
                    methodFallbackLabel: formatPokeApiSlugToTitleCase(methodSlug),
                    minLevel: detail.min_level,
                    maxLevel: detail.max_level,
                    chance: toSafeChance(detail.chance),
                    maxChanceFallback,
                    conditions,
                });
            }
        }
    }

    return consolidatePokemonEncounters(rawRecords, 'rest-fallback');
};
