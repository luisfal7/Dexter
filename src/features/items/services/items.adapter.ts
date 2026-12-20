import {
    extractPokeApiResourceId,
    formatPokeApiSlugToTitleCase,
    getItemSpriteUrl,
    getPokeApiLanguageChain,
    getSpriteUrl,
    normalizePokeApiLanguage,
    normalizeSearchText,
    sanitizePokeApiText,
} from '@/shared/api';
import type { PokemonTypeName } from '@/shared/types';
import type {
    BerryDetailDto,
    ItemDetailDto,
    ItemEffectEntryDto,
    ItemFlavorTextEntryDto,
    ItemGraphQlLocalizedNameDto,
    ItemGraphQlRowDto,
    ItemGraphQlSpriteRowDto,
    ItemHeldByPokemonDto,
    ItemLocalizedNameEntryDto,
    ItemMachineRefDto,
    MoveDetailSummaryDto,
    RestNamedResourceListResponseDto,
} from '../types/items.dto';
import type {
    BerryFirmnessKey,
    BerryFlavorItem,
    BerryFlavorKey,
    BerryProfile,
    ItemAttributeKey,
    ItemCatalogEntry,
    ItemCategoryBucket,
    ItemCategoryCounts,
    ItemCategoryFilter,
    ItemDetail,
    ItemHeldByPokemon,
    ItemMachineInfo,
    ItemMoveDamageClass,
    ItemsCatalogResult,
} from '../types/items.types';

// English: Base CDN URL used to normalize legacy relative /media/sprites/... paths into absolute HTTPS URLs
// Español: URL base del CDN usada para normalizar rutas relativas /media/sprites/... a URLs absolutas HTTPS
const POKEAPI_SPRITES_CDN_ROOT =
    'https://raw.githubusercontent.com/PokeAPI/sprites/master';
const LEGACY_MEDIA_SPRITES_PREFIX = '/media/sprites/';
const RELATIVE_SPRITES_PREFIX = '/sprites/';

// English: Internal/broken PokeAPI item categories excluded from the playable encyclopedia catalog
// Español: Categorías internas/rotas de objetos en PokéAPI excluidas de la enciclopedia jugable
const EXCLUDED_ITEM_CATEGORIES: ReadonlySet<string> = new Set<string>([
    'unused',
    'data-cards',
    'miracle-shooter',
]);

// English: Category sets driving deterministic mapping into the 7 curated encyclopedia buckets
// Español: Conjuntos de categorías que guían el mapeo determinista hacia las 7 categorías curadas
const POKEBALL_CATEGORIES: ReadonlySet<string> = new Set<string>([
    'standard-balls',
    'special-balls',
    'apricorn-balls',
]);

const MEDICINE_CATEGORIES: ReadonlySet<string> = new Set<string>([
    'healing',
    'status-cures',
    'revival',
    'pp-recovery',
    'vitamins',
    'nature-mints',
]);

const HELD_BATTLE_CATEGORIES: ReadonlySet<string> = new Set<string>([
    'held-items',
    'choice',
    'bad-held-items',
    'effort-training',
    'training',
    'type-enhancement',
    'species-specific',
    'plates',
    'memories',
    'jewels',
    'z-crystals',
    'mega-stones',
    'stat-boosts',
    'flutes',
]);

// English: Regex parsing TM/HM/TR machine slugs into prefix and numeric index for natural sorting
// Español: Regex que analiza slugs de MT/MO/DT en prefijo e índice numérico para ordenamiento natural
const MACHINE_SLUG_REGEX = /^(tm|hm|tr)(\d+)$/i;

// English: Natural prefix ordering placing TMs first, followed by HMs, TRs, and other machines
// Español: Orden natural de prefijos colocando MTs primero, luego MOs, DTs y otras máquinas
const MACHINE_PREFIX_RANK: Readonly<Record<string, number>> = {
    tm: 0,
    hm: 1,
    tr: 2,
};
const FALLBACK_MACHINE_PREFIX_RANK = 3;

// English: Search relevance tier constants ordering exact, prefix, word-start, and substring matches
// Español: Constantes de relevancia de búsqueda ordenando coincidencia exacta, prefijo, inicio de palabra y subcadena
const RELEVANCE_EXACT = 0;
const RELEVANCE_PREFIX = 1;
const RELEVANCE_WORD_START = 2;
const RELEVANCE_SUBSTRING = 3;
const RELEVANCE_NO_MATCH = -1;

// English: Synthetic ID offset applied only to REST fallback berries outside the first 200 items page
// Español: Desplazamiento sintético de ID aplicado solo a bayas del respaldo REST fuera de los primeros 200 objetos
const REST_FALLBACK_BERRY_ID_OFFSET = 100_000;

// English: Default zero cost for items without purchase price or not sold in shops
// Español: Costo cero predeterminado para objetos sin precio de compra o no disponibles en tiendas
const DEFAULT_ITEM_COST = 0;

// English: Default fallback language code for item detail localization
// Español: Código de idioma de respaldo predeterminado para localización del detalle de objetos
const FALLBACK_LANGUAGE_CODE = 'en';

// English: Placeholder flavor strings returned by PokéAPI on incomplete entries (e.g. Legends Z-A TMs)
// Español: Cadenas placeholder devueltas por PokéAPI en entradas incompletas (ej. MTs en Legends Z-A)
const PLACEHOLDER_FLAVOR_TEXTS: ReadonlySet<string> = new Set<string>(['n/a']);

// English: Mapping from the 8 canonical PokeAPI item attribute slugs to camelCase ItemAttributeKey values
// Español: Mapeo desde los 8 slugs canónicos de atributos de objeto en PokéAPI a claves ItemAttributeKey en camelCase
const ITEM_ATTRIBUTE_KEY_MAP: Readonly<Record<string, ItemAttributeKey>> = {
    countable: 'countable',
    consumable: 'consumable',
    'usable-overworld': 'usableOverworld',
    'usable-in-battle': 'usableInBattle',
    holdable: 'holdable',
    'holdable-passive': 'holdablePassive',
    'holdable-active': 'holdableActive',
    underground: 'underground',
};

// English: Canonical set of the 18 elemental types used to validate TM/HM taught move types
// Español: Conjunto canónico de los 18 tipos elementales usado para validar el tipo del movimiento de una MT/MO
const CANONICAL_POKEMON_TYPE_SET: ReadonlySet<string> = new Set<string>([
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
    'dark',
    'steel',
    'fairy',
]);

// English: Canonical set of move damage classes used to validate TM/HM move metadata
// Español: Conjunto canónico de clases de daño de movimientos usado para validar metadatos de MT/MO
const MOVE_DAMAGE_CLASS_SET: ReadonlySet<string> = new Set<string>([
    'physical',
    'special',
    'status',
]);

// English: Verified HM disk sprite types available (200 OK) on the official PokeAPI sprites CDN
// Español: Tipos de disco HM verificados disponibles (200 OK) en el CDN oficial de sprites de PokéAPI
const VERIFIED_HM_DISK_TYPES: ReadonlySet<PokemonTypeName> = new Set<PokemonTypeName>([
    'normal',
    'water',
    'flying',
    'fighting',
]);

// English: Middle-dot separator joining a machine code with its localized move name
// Español: Separador de punto medio que une el código de una máquina con el nombre localizado del movimiento
const MACHINE_DISPLAY_SEPARATOR = ' · ';

// English: PokeAPI berries mature across 4 equal growth stages (totalHours = growth_time * 4)
// Español: Las bayas de PokéAPI maduran en 4 etapas iguales (horasTotales = growth_time * 4)
const BERRY_GROWTH_STAGE_COUNT = 4;

// English: Mapping from the 5 canonical PokeAPI berry firmness slugs to camelCase BerryFirmnessKey values
// Español: Mapeo desde los 5 slugs canónicos de firmeza de bayas en PokéAPI a claves BerryFirmnessKey en camelCase
const BERRY_FIRMNESS_KEY_MAP: Readonly<Record<string, BerryFirmnessKey>> = {
    'very-soft': 'verySoft',
    soft: 'soft',
    hard: 'hard',
    'very-hard': 'veryHard',
    'super-hard': 'superHard',
};

// English: Canonical display ordering for the 5 official berry flavor potencies
// Español: Orden canónico de presentación para las 5 potencias oficiales de sabor de bayas
const CANONICAL_BERRY_FLAVORS: readonly BerryFlavorKey[] = [
    'spicy',
    'dry',
    'sweet',
    'bitter',
    'sour',
];

// English: Default zero value for sanitized non-negative berry metrics
// Español: Valor cero predeterminado para métricas no negativas saneadas de bayas
const DEFAULT_NON_NEGATIVE_METRIC = 0;

// English: Parsed sort descriptor for natural TM/HM/TR ordering
// Español: Descriptor de ordenamiento analizado para orden natural de TM/HM/TR
interface MachineSortKey {
    readonly prefixRank: number;
    readonly numberValue: number;
}

// English: Normalizes a raw PokeAPI sprite URL (absolute or legacy /media/sprites/ path) to HTTPS or null
// Español: Normaliza una URL cruda de sprite de PokéAPI (absoluta o /media/sprites/) a HTTPS o null
export const normalizeItemSpriteUrl = (
    rawUrl: string | null | undefined
): string | null => {
    if (typeof rawUrl !== 'string') {
        return null;
    }

    const trimmed = rawUrl.trim();
    if (trimmed.length === 0) {
        return null;
    }

    if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
        return trimmed;
    }

    if (trimmed.startsWith(LEGACY_MEDIA_SPRITES_PREFIX)) {
        const relativeAssetPath = trimmed.slice(LEGACY_MEDIA_SPRITES_PREFIX.length);
        return relativeAssetPath.length > 0
            ? `${POKEAPI_SPRITES_CDN_ROOT}/sprites/${relativeAssetPath}`
            : null;
    }

    if (trimmed.startsWith(RELATIVE_SPRITES_PREFIX)) {
        return `${POKEAPI_SPRITES_CDN_ROOT}${trimmed}`;
    }

    return null;
};

// English: Safely reads the default sprite URL from GraphQL itemsprites jsonb rows (object or JSON string)
// Español: Lee de forma segura la URL default desde filas jsonb de itemsprites en GraphQL (objeto o cadena JSON)
export const extractGraphQlItemSpriteUrl = (
    spriteRows: readonly ItemGraphQlSpriteRowDto[] | null | undefined
): string | null => {
    if (!Array.isArray(spriteRows) || spriteRows.length === 0) {
        return null;
    }

    for (const row of spriteRows) {
        const rawSprites = row?.sprites;
        if (!rawSprites) {
            continue;
        }

        if (typeof rawSprites === 'string') {
            try {
                const parsed: unknown = JSON.parse(rawSprites);
                if (
                    typeof parsed === 'object' &&
                    parsed !== null &&
                    'default' in parsed
                ) {
                    const candidate = (parsed as { default?: unknown }).default;
                    if (typeof candidate === 'string') {
                        const normalized = normalizeItemSpriteUrl(candidate);
                        if (normalized !== null) {
                            return normalized;
                        }
                    }
                }
            } catch {
                // English: Ignore malformed sprite JSON payloads and continue checking remaining rows
                // Español: Ignora cargas JSON de sprites malformadas y continúa revisando el resto
            }
            continue;
        }

        const normalized = normalizeItemSpriteUrl(rawSprites.default);
        if (normalized !== null) {
            return normalized;
        }
    }

    return null;
};

// English: Classifies a PokeAPI item into one of the 7 curated encyclopedia category buckets
// Español: Clasifica un objeto de PokéAPI en una de las 7 categorías curadas de la enciclopedia
export const classifyItemCategoryBucket = (
    rawCategory: string,
    pocket: string,
    berryId: number | null
): ItemCategoryBucket => {
    if (berryId !== null) {
        return 'berries';
    }

    const normalizedCategory = rawCategory.trim().toLowerCase();
    const normalizedPocket = pocket.trim().toLowerCase();

    if (
        normalizedPocket === 'pokeballs' ||
        POKEBALL_CATEGORIES.has(normalizedCategory)
    ) {
        return 'pokeballs';
    }

    if (normalizedCategory === 'evolution') {
        return 'evolution';
    }

    if (
        normalizedPocket === 'medicine' ||
        MEDICINE_CATEGORIES.has(normalizedCategory)
    ) {
        return 'medicine';
    }

    if (normalizedPocket === 'machines' || normalizedCategory === 'all-machines') {
        return 'machines';
    }

    if (
        normalizedPocket === 'battle' ||
        HELD_BATTLE_CATEGORIES.has(normalizedCategory)
    ) {
        return 'heldBattle';
    }

    return 'other';
};

// English: Formats a fallback display name preserving uppercase TM/HM/TR codes and Title Case for other slugs
// Español: Formatea un nombre de respaldo preservando códigos TM/HM/TR en mayúsculas y Title Case en el resto
const formatItemFallbackName = (slug: string): string => {
    if (MACHINE_SLUG_REGEX.test(slug)) {
        return slug.toUpperCase();
    }
    return formatPokeApiSlugToTitleCase(slug);
};

// English: Formats a TM/HM/TR display label combining code and move name without dangling separators
// Español: Formatea la etiqueta de una MT/MO/DT combinando código y movimiento sin separadores huérfanos
export const formatMachineDisplayName = (
    baseName: string,
    moveName: string | null | undefined
): string => {
    const trimmedBase = baseName.trim();
    const trimmedMove = typeof moveName === 'string' ? moveName.trim() : '';

    if (trimmedMove.length === 0) {
        return trimmedBase;
    }

    if (trimmedBase.length === 0) {
        return trimmedMove;
    }

    return `${trimmedBase}${MACHINE_DISPLAY_SEPARATOR}${trimmedMove}`;
};

// English: Resolves a verified colored disk sprite URL for a TM/HM/TR by elemental type without 404s
// Español: Resuelve una URL verificada de disco coloreado para MT/MO/DT por tipo elemental sin errores 404
export const resolveMachineDiskSpriteUrl = (
    slug: string,
    moveType: PokemonTypeName | null,
    fallbackSpriteUrl: string | null = null
): string | null => {
    if (moveType === null || !isCanonicalPokemonType(moveType)) {
        return normalizeItemSpriteUrl(fallbackSpriteUrl);
    }

    const match = MACHINE_SLUG_REGEX.exec(slug.trim());
    const prefix = match?.[1]?.toLowerCase() ?? '';

    if (prefix === 'hm' && VERIFIED_HM_DISK_TYPES.has(moveType)) {
        return getItemSpriteUrl(`hm-${moveType}`);
    }

    // English: All 18 tm-{type}.png assets are verified 200 OK on CDN and serve as fallback for TRs and uncolored HMs
    // Español: Los 18 recursos tm-{type}.png están verificados 200 OK en el CDN y respaldan TRs y HMs sin variante propia
    return getItemSpriteUrl(`tm-${moveType}`);
};

// English: Resolves the first non-empty localized name from GraphQL localized name rows following language priority
// Español: Resuelve el primer nombre localizado no vacío desde filas GraphQL siguiendo la prioridad de idiomas
const resolveGraphQlLocalizedName = (
    names: readonly ItemGraphQlLocalizedNameDto[] | null | undefined,
    languageChain: readonly string[]
): string | null => {
    const safeNames = names ?? [];
    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = safeNames.find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });

        if (matched) {
            return matched.name.trim();
        }
    }

    return null;
};

// English: Resolves the localized item display name from GraphQL itemnames following the language chain
// Español: Resuelve el nombre localizado del objeto desde itemnames de GraphQL siguiendo la cadena de idiomas
const resolveGraphQlItemName = (
    row: ItemGraphQlRowDto,
    languageChain: readonly string[]
): string => {
    return (
        resolveGraphQlLocalizedName(row.itemnames, languageChain) ??
        formatItemFallbackName(row.name)
    );
};

// English: Resolves item purchase cost from GraphQL itemprices or legacy cost field, defaulting to 0
// Español: Resuelve el precio de compra desde itemprices de GraphQL o campo cost, con valor 0 por defecto
const resolveGraphQlItemCost = (row: ItemGraphQlRowDto): number => {
    const latestPrice = row.itemprices?.[0]?.purchase_price;
    if (typeof latestPrice === 'number' && Number.isFinite(latestPrice) && latestPrice > 0) {
        return latestPrice;
    }

    if (typeof row.cost === 'number' && Number.isFinite(row.cost) && row.cost > 0) {
        return row.cost;
    }

    return DEFAULT_ITEM_COST;
};

// English: Parses a machine slug into a natural sort key (TM -> HM -> TR, then integer index)
// Español: Analiza un slug de máquina en clave de orden natural (TM -> HM -> TR, luego índice entero)
const parseMachineSortKey = (slug: string): MachineSortKey => {
    const match = MACHINE_SLUG_REGEX.exec(slug);
    if (!match?.[1] || !match?.[2]) {
        return {
            prefixRank: FALLBACK_MACHINE_PREFIX_RANK,
            numberValue: Number.MAX_SAFE_INTEGER,
        };
    }

    const prefix = match[1].toLowerCase();
    const parsedNumber = Number.parseInt(match[2], 10);

    return {
        prefixRank: MACHINE_PREFIX_RANK[prefix] ?? FALLBACK_MACHINE_PREFIX_RANK,
        numberValue: Number.isNaN(parsedNumber) ? Number.MAX_SAFE_INTEGER : parsedNumber,
    };
};

// English: Compares two machine items in natural TM/HM/TR numerical order (e.g., TM01 < TM02 < TM10)
// Español: Compara dos máquinas en orden numérico natural TM/HM/TR (ej., TM01 < TM02 < TM10)
const compareMachineItems = (
    first: ItemCatalogEntry,
    second: ItemCatalogEntry
): number => {
    const firstKey = parseMachineSortKey(first.slug);
    const secondKey = parseMachineSortKey(second.slug);

    if (firstKey.prefixRank !== secondKey.prefixRank) {
        return firstKey.prefixRank - secondKey.prefixRank;
    }
    if (firstKey.numberValue !== secondKey.numberValue) {
        return firstKey.numberValue - secondKey.numberValue;
    }
    return first.id - second.id;
};

// English: Compares two berry items by canonical berryId ascending with item ID tie-break
// Español: Compara dos bayas por berryId canónico ascendente con desempate por ID de objeto
const compareBerryItems = (
    first: ItemCatalogEntry,
    second: ItemCatalogEntry
): number => {
    const firstBerryId = first.berryId ?? Number.MAX_SAFE_INTEGER;
    const secondBerryId = second.berryId ?? Number.MAX_SAFE_INTEGER;
    if (firstBerryId !== secondBerryId) {
        return firstBerryId - secondBerryId;
    }
    return first.id - second.id;
};

// English: Builds a normalized search slug replacing hyphens with spaces for accent/separator-tolerant search
// Español: Construye un slug normalizado de búsqueda reemplazando guiones por espacios para búsqueda tolerante
const buildNormalizedSearchSlug = (slug: string): string => {
    return normalizeSearchText(slug.replace(/-/g, ' '));
};

// English: Adapts GraphQL v1beta2 item rows into a clean, noise-filtered ItemsCatalogResult
// Español: Adapta filas GraphQL v1beta2 de objetos en un ItemsCatalogResult limpio y libre de ruido
export const adaptGraphQlItemsCatalog = (
    rows: readonly ItemGraphQlRowDto[],
    languageChain: readonly string[]
): ItemsCatalogResult => {
    const items: ItemCatalogEntry[] = [];
    const seenIds = new Set<number>();

    for (const row of rows) {
        const slug = row.name?.trim().toLowerCase() ?? '';
        if (slug.length === 0 || seenIds.has(row.id)) {
            continue;
        }

        const rawCategory = row.itemcategory?.name?.trim().toLowerCase() ?? 'other';
        if (EXCLUDED_ITEM_CATEGORIES.has(rawCategory)) {
            continue;
        }

        seenIds.add(row.id);

        const pocket = row.itemcategory?.itempocket?.name?.trim().toLowerCase() ?? '';
        const primaryBerry = row.berries?.[0] ?? null;
        const berryId =
            primaryBerry && typeof primaryBerry.id === 'number' && Number.isFinite(primaryBerry.id)
                ? primaryBerry.id
                : null;
        const berrySlug =
            primaryBerry && primaryBerry.name.trim().length > 0
                ? primaryBerry.name.trim().toLowerCase()
                : null;

        const categoryBucket = classifyItemCategoryBucket(rawCategory, pocket, berryId);
        const isMachine = categoryBucket === 'machines';
        const baseName = resolveGraphQlItemName(row, languageChain);
        const rawSpriteUrl = extractGraphQlItemSpriteUrl(row.itemsprites);

        const latestMachineMove = isMachine ? (row.machines?.[0]?.move ?? null) : null;
        const rawMoveSlug = latestMachineMove?.name?.trim().toLowerCase() ?? '';
        const machineMoveSlug = rawMoveSlug.length > 0 ? rawMoveSlug : null;

        const rawMoveType = latestMachineMove?.type?.name?.trim().toLowerCase() ?? '';
        const machineMoveType = isCanonicalPokemonType(rawMoveType) ? rawMoveType : null;

        const machineMoveName =
            machineMoveSlug !== null
                ? (resolveGraphQlLocalizedName(
                      latestMachineMove?.movenames,
                      languageChain
                  ) ?? formatPokeApiSlugToTitleCase(machineMoveSlug))
                : null;

        const displayName = isMachine
            ? formatMachineDisplayName(baseName, machineMoveName)
            : baseName;

        const spriteUrl = isMachine
            ? resolveMachineDiskSpriteUrl(slug, machineMoveType, rawSpriteUrl)
            : rawSpriteUrl;

        const searchableSlugSource =
            machineMoveSlug !== null ? `${slug} ${machineMoveSlug}` : slug;

        items.push({
            id: row.id,
            slug,
            name: displayName,
            categoryBucket,
            rawCategory,
            cost: resolveGraphQlItemCost(row),
            spriteUrl,
            isBerry: berryId !== null,
            berryId,
            berrySlug,
            isMachine,
            machineMoveSlug,
            machineMoveName,
            machineMoveType,
            searchNormalizedName: normalizeSearchText(displayName),
            searchNormalizedSlug: buildNormalizedSearchSlug(searchableSlugSource),
        });
    }

    items.sort((first, second) => first.id - second.id);

    return {
        items,
        totalCount: items.length,
        isPartial: false,
        source: 'graphql',
    };
};

// English: Heuristically classifies an item slug during bounded REST fallback when category metadata is absent
// Español: Clasifica heurísticamente un slug de objeto en el respaldo REST acotado cuando falta la categoría
const inferRestFallbackCategory = (
    slug: string,
    isBerry: boolean
): ItemCategoryBucket => {
    if (isBerry) {
        return 'berries';
    }
    if (MACHINE_SLUG_REGEX.test(slug)) {
        return 'machines';
    }
    if (slug.endsWith('-ball')) {
        return 'pokeballs';
    }
    if (slug.endsWith('-stone')) {
        return 'evolution';
    }
    if (
        slug.includes('potion') ||
        slug.includes('revive') ||
        slug.includes('heal') ||
        slug.includes('elixir') ||
        slug.includes('ether') ||
        slug.includes('antidote')
    ) {
        return 'medicine';
    }
    return 'other';
};

// English: Adapts bounded REST /berry and /item paginated lists into a resilient partial fallback catalog
// Español: Adapta listas paginadas REST /berry y /item en un catálogo parcial de respaldo resiliente
export const adaptRestFallbackItemsCatalog = (
    berriesResponse: RestNamedResourceListResponseDto,
    itemsResponse: RestNamedResourceListResponseDto
): ItemsCatalogResult => {
    const berryByItemSlug = new Map<string, { berryId: number; berrySlug: string }>();

    for (const resource of berriesResponse.results ?? []) {
        const berrySlug = resource.name?.trim().toLowerCase() ?? '';
        const berryId = extractPokeApiResourceId(resource.url);
        if (berrySlug.length === 0 || berryId === null) {
            continue;
        }
        berryByItemSlug.set(`${berrySlug}-berry`, { berryId, berrySlug });
    }

    const items: ItemCatalogEntry[] = [];
    const seenSlugs = new Set<string>();

    for (const resource of itemsResponse.results ?? []) {
        const slug = resource.name?.trim().toLowerCase() ?? '';
        const itemId = extractPokeApiResourceId(resource.url);
        if (slug.length === 0 || itemId === null || seenSlugs.has(slug)) {
            continue;
        }

        seenSlugs.add(slug);
        const berryMeta = berryByItemSlug.get(slug) ?? null;
        const isBerry = berryMeta !== null;
        const categoryBucket = inferRestFallbackCategory(slug, isBerry);
        const name = formatItemFallbackName(slug);

        items.push({
            id: itemId,
            slug,
            name,
            categoryBucket,
            rawCategory: isBerry ? 'berries' : 'other',
            cost: DEFAULT_ITEM_COST,
            spriteUrl: getItemSpriteUrl(slug),
            isBerry,
            berryId: berryMeta?.berryId ?? null,
            berrySlug: berryMeta?.berrySlug ?? null,
            isMachine: categoryBucket === 'machines',
            machineMoveSlug: null,
            machineMoveName: null,
            machineMoveType: null,
            searchNormalizedName: normalizeSearchText(name),
            searchNormalizedSlug: buildNormalizedSearchSlug(slug),
        });
    }

    // English: Guarantee every canonical berry from /berry?limit=100 is present even if beyond the first 200 items
    // Español: Garantiza que cada baya canónica de /berry?limit=100 esté presente aunque supere los primeros 200 objetos
    for (const [itemSlug, berryMeta] of berryByItemSlug.entries()) {
        if (seenSlugs.has(itemSlug)) {
            continue;
        }

        seenSlugs.add(itemSlug);
        const name = formatItemFallbackName(itemSlug);

        items.push({
            id: REST_FALLBACK_BERRY_ID_OFFSET + berryMeta.berryId,
            slug: itemSlug,
            name,
            categoryBucket: 'berries',
            rawCategory: 'berries',
            cost: DEFAULT_ITEM_COST,
            spriteUrl: getItemSpriteUrl(itemSlug),
            isBerry: true,
            berryId: berryMeta.berryId,
            berrySlug: berryMeta.berrySlug,
            isMachine: false,
            machineMoveSlug: null,
            machineMoveName: null,
            machineMoveType: null,
            searchNormalizedName: normalizeSearchText(name),
            searchNormalizedSlug: buildNormalizedSearchSlug(itemSlug),
        });
    }

    items.sort((first, second) => first.id - second.id);

    const reportedTotal =
        typeof itemsResponse.count === 'number' && Number.isFinite(itemsResponse.count)
            ? itemsResponse.count
            : items.length;

    return {
        items,
        totalCount: Math.max(reportedTotal, items.length),
        isPartial: true,
        source: 'rest-fallback',
    };
};

// English: Computes search relevance rank against pre-normalized item name and slug (lower is better)
// Español: Calcula el nivel de relevancia frente al nombre y slug prenormalizados (menor es mejor)
const computeSearchRelevance = (
    item: ItemCatalogEntry,
    normalizedQuery: string
): number => {
    const name = item.searchNormalizedName;
    const slug = item.searchNormalizedSlug;

    if (name === normalizedQuery || slug === normalizedQuery) {
        return RELEVANCE_EXACT;
    }

    if (name.startsWith(normalizedQuery) || slug.startsWith(normalizedQuery)) {
        return RELEVANCE_PREFIX;
    }

    const wordToken = ` ${normalizedQuery}`;
    if (name.includes(wordToken) || slug.includes(wordToken)) {
        return RELEVANCE_WORD_START;
    }

    if (name.includes(normalizedQuery) || slug.includes(normalizedQuery)) {
        return RELEVANCE_SUBSTRING;
    }

    return RELEVANCE_NO_MATCH;
};

// English: Filters items by category and accent/case-insensitive search query with deterministic ordering (< 1 ms)
// Español: Filtra objetos por categoría y búsqueda sin acentos/mayúsculas con orden determinista (< 1 ms)
export const filterAndSearchItems = (
    items: readonly ItemCatalogEntry[],
    category: ItemCategoryFilter = 'all',
    query: string = ''
): ItemCatalogEntry[] => {
    const normalizedQuery = normalizeSearchText(query.replace(/-/g, ' '));
    const hasQuery = normalizedQuery.length > 0;

    if (!hasQuery) {
        const filtered =
            category === 'all'
                ? [...items]
                : items.filter((item) => item.categoryBucket === category);

        if (category === 'berries') {
            return filtered.sort(compareBerryItems);
        }

        if (category === 'machines') {
            return filtered.sort(compareMachineItems);
        }

        return filtered;
    }

    const scoredMatches: Array<{ item: ItemCatalogEntry; relevance: number }> = [];

    for (const item of items) {
        if (category !== 'all' && item.categoryBucket !== category) {
            continue;
        }

        const relevance = computeSearchRelevance(item, normalizedQuery);
        if (relevance !== RELEVANCE_NO_MATCH) {
            scoredMatches.push({ item, relevance });
        }
    }

    scoredMatches.sort((first, second) => {
        if (first.relevance !== second.relevance) {
            return first.relevance - second.relevance;
        }

        if (category === 'berries') {
            return compareBerryItems(first.item, second.item);
        }

        if (category === 'machines') {
            return compareMachineItems(first.item, second.item);
        }

        return first.item.id - second.item.id;
    });

    return scoredMatches.map((entry) => entry.item);
};

// English: Counts catalog items across All and every curated category bucket in a single O(n) pass
// Español: Cuenta los objetos del catálogo en Todos y cada categoría curada en una sola pasada O(n)
export const countItemsByCategory = (
    items: readonly ItemCatalogEntry[]
): ItemCategoryCounts => {
    const counts: Record<ItemCategoryFilter, number> = {
        all: items.length,
        berries: 0,
        pokeballs: 0,
        heldBattle: 0,
        evolution: 0,
        medicine: 0,
        machines: 0,
        other: 0,
    };

    for (const item of items) {
        counts[item.categoryBucket] += 1;
    }

    return counts;
};

// English: Type guard verifying whether a raw string is one of the 18 canonical Pokémon elemental types
// Español: Type guard que verifica si una cadena cruda pertenece a los 18 tipos elementales canónicos
const isCanonicalPokemonType = (value: string): value is PokemonTypeName => {
    return CANONICAL_POKEMON_TYPE_SET.has(value);
};

// English: Type guard verifying whether a raw string is one of the 3 canonical move damage classes
// Español: Type guard que verifica si una cadena cruda es una de las 3 clases de daño canónicas
const isItemMoveDamageClass = (value: string): value is ItemMoveDamageClass => {
    return MOVE_DAMAGE_CLASS_SET.has(value);
};

// English: Returns a finite number as-is or null when absent or non-finite
// Español: Devuelve un número finito tal cual o null cuando está ausente o no es finito
const toFiniteNumberOrNull = (value: number | null | undefined): number | null => {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

// English: Resolves a localized display name from REST names[] entries following the language chain
// Español: Resuelve un nombre localizado desde entradas names[] de REST siguiendo la cadena de idiomas
const resolveLocalizedRestName = (
    names: readonly ItemLocalizedNameEntryDto[] | null | undefined,
    fallbackSlug: string,
    languageChain: readonly string[]
): string => {
    const safeNames = names ?? [];
    for (const candidateLang of languageChain) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        const matched = safeNames.find((entry) => {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            return entryLang === normalizedCandidate && entry.name.trim().length > 0;
        });

        if (matched) {
            return matched.name.trim();
        }
    }

    return formatItemFallbackName(fallbackSlug);
};

// English: Selects the most recent meaningful item flavor description reading entry.text by highest version_group ID
// Español: Selecciona la descripción más reciente del objeto leyendo entry.text por mayor ID de version_group
const pickLatestItemFlavorFromCandidates = (
    entries: readonly ItemFlavorTextEntryDto[]
): string => {
    let bestText = '';
    let bestVersionGroupId = -1;

    for (const entry of entries) {
        const cleaned = sanitizePokeApiText(entry.text ?? '');
        if (
            cleaned.length === 0 ||
            PLACEHOLDER_FLAVOR_TEXTS.has(cleaned.toLowerCase())
        ) {
            continue;
        }

        const versionGroupUrl = entry.version_group?.url ?? '';
        const groupId = extractPokeApiResourceId(versionGroupUrl) ?? -1;

        if (bestText.length === 0 || groupId >= bestVersionGroupId) {
            bestVersionGroupId = groupId;
            bestText = cleaned;
        }
    }

    return bestText;
};

// English: Resolves the latest official item flavor description (entry.text) following the PokeAPI language chain
// Español: Resuelve la descripción oficial más reciente del objeto (entry.text) siguiendo la cadena de idiomas
const resolveLatestItemFlavorText = (
    entries: readonly ItemFlavorTextEntryDto[],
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

        const selected = pickLatestItemFlavorFromCandidates(matchingEntries);
        if (selected.length > 0) {
            return selected;
        }
    }

    return pickLatestItemFlavorFromCandidates(entries);
};

// English: Formats a single item effect entry preferring short_effect over effect and cleaning whitespace
// Español: Formatea una entrada de efecto de objeto priorizando short_effect sobre effect y limpiando espacios
const formatItemEffectEntry = (entry: ItemEffectEntryDto): string => {
    const rawText =
        entry.short_effect.trim().length > 0 ? entry.short_effect : entry.effect;
    return sanitizePokeApiText(rawText);
};

// English: Finds the first non-empty formatted item effect text matching an ordered list of language codes
// Español: Encuentra el primer texto de efecto formateado no vacío que coincida con una lista ordenada de idiomas
const findFirstItemEffectForLanguages = (
    entries: readonly ItemEffectEntryDto[],
    languages: readonly string[]
): string | null => {
    for (const candidateLang of languages) {
        const normalizedCandidate = candidateLang.trim().toLowerCase();
        for (const entry of entries) {
            const entryLang = entry.language?.name?.trim().toLowerCase();
            if (entryLang !== normalizedCandidate) {
                continue;
            }

            const formatted = formatItemEffectEntry(entry);
            if (formatted.length > 0) {
                return formatted;
            }
        }
    }

    return null;
};

// English: Resolves effectText strictly in the active language (falling back only when official description is empty)
// Español: Resuelve effectText estrictamente en el idioma activo (usando respaldo solo si description está vacía)
const resolveItemEffectText = (
    entries: readonly ItemEffectEntryDto[],
    preferredLanguage: string,
    hasDescription: boolean
): string | null => {
    if (entries.length === 0) {
        return null;
    }

    const normalizedLanguage = normalizePokeApiLanguage(preferredLanguage);
    const languageChain = getPokeApiLanguageChain(normalizedLanguage);
    const activeLanguageCodes =
        normalizedLanguage === FALLBACK_LANGUAGE_CODE
            ? [FALLBACK_LANGUAGE_CODE]
            : languageChain.filter(
                  (code) => code.trim().toLowerCase() !== FALLBACK_LANGUAGE_CODE
              );

    const activeMatch = findFirstItemEffectForLanguages(entries, activeLanguageCodes);
    if (activeMatch !== null) {
        return activeMatch;
    }

    // English: Prevent leaking English effect text into non-English languages when an official flavor description exists
    // Español: Evita filtrar texto de efecto en inglés en otros idiomas cuando ya existe descripción oficial
    if (hasDescription) {
        return null;
    }

    const chainFallback = findFirstItemEffectForLanguages(entries, languageChain);
    if (chainFallback !== null) {
        return chainFallback;
    }

    for (const entry of entries) {
        const formatted = formatItemEffectEntry(entry);
        if (formatted.length > 0) {
            return formatted;
        }
    }

    return null;
};

// English: Resolves item cost supporting both legacy REST cost and modern REST prices[] by latest version_group
// Español: Resuelve el precio del objeto soportando tanto cost legacy como prices[] moderno por último version_group
const resolveItemDetailCost = (dto: ItemDetailDto): number => {
    if (typeof dto.cost === 'number' && Number.isFinite(dto.cost) && dto.cost > 0) {
        return dto.cost;
    }

    let bestPrice = DEFAULT_ITEM_COST;
    let bestVersionGroupId = -1;

    for (const priceEntry of dto.prices ?? []) {
        const candidatePrice = priceEntry.purchase_price;
        if (
            typeof candidatePrice !== 'number' ||
            !Number.isFinite(candidatePrice) ||
            candidatePrice <= 0
        ) {
            continue;
        }

        const groupId = priceEntry.version_group?.url
            ? (extractPokeApiResourceId(priceEntry.version_group.url) ?? -1)
            : -1;

        if (bestPrice === DEFAULT_ITEM_COST || groupId >= bestVersionGroupId) {
            bestVersionGroupId = groupId;
            bestPrice = candidatePrice;
        }
    }

    return bestPrice;
};

// English: Selects the most recent /machine/{id} URL from dto.machines by highest numeric version_group ID
// Español: Selecciona la URL /machine/{id} más reciente desde dto.machines según el mayor ID numérico de version_group
export const selectLatestMachineUrl = (
    machines: readonly ItemMachineRefDto[] | null | undefined
): string | null => {
    if (!Array.isArray(machines) || machines.length === 0) {
        return null;
    }

    let bestUrl: string | null = null;
    let bestVersionGroupId = -1;

    for (const entry of machines) {
        const machineUrl = entry.machine?.url?.trim() ?? '';
        if (machineUrl.length === 0) {
            continue;
        }

        const versionGroupUrl = entry.version_group?.url ?? '';
        const groupId = extractPokeApiResourceId(versionGroupUrl) ?? -1;

        if (bestUrl === null || groupId >= bestVersionGroupId) {
            bestVersionGroupId = groupId;
            bestUrl = machineUrl;
        }
    }

    return bestUrl;
};

// English: Adapts a raw GET /move/{slug} summary into a localized ItemMachineInfo block for TM/HM cards
// Español: Adapta un resumen crudo de GET /move/{slug} en un bloque ItemMachineInfo localizado para tarjetas MT/MO
export const adaptMoveSummaryToMachineInfo = (
    moveDto: MoveDetailSummaryDto,
    languageChain: readonly string[]
): ItemMachineInfo => {
    const moveSlug = moveDto.name.trim().toLowerCase();
    const rawType = moveDto.type?.name?.trim().toLowerCase() ?? '';
    const type = isCanonicalPokemonType(rawType) ? rawType : null;

    const rawDamageClass = moveDto.damage_class?.name?.trim().toLowerCase() ?? '';
    const damageClass = isItemMoveDamageClass(rawDamageClass) ? rawDamageClass : null;

    return {
        moveSlug,
        moveName: resolveLocalizedRestName(moveDto.names, moveSlug, languageChain),
        type,
        damageClass,
        power: toFiniteNumberOrNull(moveDto.power),
        accuracy: toFiniteNumberOrNull(moveDto.accuracy),
        pp: toFiniteNumberOrNull(moveDto.pp),
    };
};

// English: Deduplicates wild Pokémon holders by pokemonId keeping highest rarity and sorting by rarity desc then ID asc
// Español: Deduplica Pokémon salvajes portadores por pokemonId conservando mayor rareza y ordenando por rareza desc e ID asc
export const extractHeldByPokemon = (
    entries: readonly ItemHeldByPokemonDto[] | null | undefined
): ItemHeldByPokemon[] => {
    if (!Array.isArray(entries) || entries.length === 0) {
        return [];
    }

    const holderById = new Map<number, ItemHeldByPokemon>();

    for (const entry of entries) {
        const slug = entry.pokemon?.name?.trim().toLowerCase() ?? '';
        const pokemonId = entry.pokemon?.url
            ? extractPokeApiResourceId(entry.pokemon.url)
            : null;
        if (slug.length === 0 || pokemonId === null) {
            continue;
        }

        let entryMaxRarity = 0;
        for (const versionDetail of entry.version_details ?? []) {
            if (
                typeof versionDetail.rarity === 'number' &&
                Number.isFinite(versionDetail.rarity) &&
                versionDetail.rarity > entryMaxRarity
            ) {
                entryMaxRarity = versionDetail.rarity;
            }
        }

        const existing = holderById.get(pokemonId);
        if (!existing || entryMaxRarity > existing.maxRarity) {
            holderById.set(pokemonId, {
                pokemonId,
                slug,
                name: formatPokeApiSlugToTitleCase(slug),
                maxRarity: entryMaxRarity,
                spriteUrl: getSpriteUrl(pokemonId),
            });
        }
    }

    return Array.from(holderById.values()).sort((first, second) => {
        if (first.maxRarity !== second.maxRarity) {
            return second.maxRarity - first.maxRarity;
        }
        return first.pokemonId - second.pokemonId;
    });
};

// English: Sanitizes a numeric metric returning a non-negative finite number or 0
// Español: Sanea una métrica numérica devolviendo un número finito no negativo o 0
const toNonNegativeFiniteNumber = (value: number | null | undefined): number => {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0
        ? value
        : DEFAULT_NON_NEGATIVE_METRIC;
};

// English: Maps a raw PokeAPI GET /berry/{id} DTO into a structured BerryProfile with 4-stage growth and 5 canonical flavors
// Español: Mapea un DTO crudo GET /berry/{id} de PokéAPI a un BerryProfile estructurado con 4 etapas y 5 sabores canónicos
export const apiToBerryProfile = (dto: BerryDetailDto): BerryProfile => {
    const growthTimeHoursPerStage = toNonNegativeFiniteNumber(dto.growth_time);
    const totalGrowthHours = growthTimeHoursPerStage * BERRY_GROWTH_STAGE_COUNT;

    const rawFirmness = dto.firmness?.name?.trim().toLowerCase() ?? '';
    const firmness = BERRY_FIRMNESS_KEY_MAP[rawFirmness] ?? null;

    const rawNaturalGiftType = dto.natural_gift_type?.name?.trim().toLowerCase() ?? '';
    const naturalGiftType = isCanonicalPokemonType(rawNaturalGiftType)
        ? rawNaturalGiftType
        : null;

    const potencyByFlavor = new Map<string, number>();
    for (const entry of dto.flavors ?? []) {
        const flavorSlug = entry.flavor?.name?.trim().toLowerCase() ?? '';
        if (flavorSlug.length > 0) {
            potencyByFlavor.set(flavorSlug, toNonNegativeFiniteNumber(entry.potency));
        }
    }

    const flavors: BerryFlavorItem[] = CANONICAL_BERRY_FLAVORS.map((flavor) => ({
        flavor,
        potency: potencyByFlavor.get(flavor) ?? DEFAULT_NON_NEGATIVE_METRIC,
    }));

    return {
        id: dto.id,
        slug: dto.name.trim().toLowerCase(),
        growthTimeHoursPerStage,
        totalGrowthHours,
        maxHarvest: toNonNegativeFiniteNumber(dto.max_harvest),
        firmness,
        sizeMm: toNonNegativeFiniteNumber(dto.size),
        smoothness: toNonNegativeFiniteNumber(dto.smoothness),
        naturalGiftType,
        naturalGiftPower: toNonNegativeFiniteNumber(dto.natural_gift_power),
        flavors,
    };
};

// English: Maps a raw PokeAPI GET /item/{slug} DTO with optional TM/HM info and BerryProfile into a localized ItemDetail
// Español: Mapea un DTO crudo GET /item/{slug} con datos opcionales de MT/MO y BerryProfile a un ItemDetail localizado
export const apiToItemDetail = (
    dto: ItemDetailDto,
    preferredLanguage: string = FALLBACK_LANGUAGE_CODE,
    machineInfo: ItemMachineInfo | null = null,
    berryProfile: BerryProfile | null = null
): ItemDetail => {
    const slug = dto.name.trim().toLowerCase();
    const languageChain = getPokeApiLanguageChain(preferredLanguage);

    const description = resolveLatestItemFlavorText(
        dto.flavor_text_entries ?? [],
        languageChain
    );
    const effectText = resolveItemEffectText(
        dto.effect_entries ?? [],
        preferredLanguage,
        description.length > 0
    );

    const attributes: ItemAttributeKey[] = [];
    const seenAttributes = new Set<ItemAttributeKey>();
    for (const rawAttribute of dto.attributes ?? []) {
        const attrSlug = rawAttribute.name?.trim().toLowerCase() ?? '';
        const mappedKey = ITEM_ATTRIBUTE_KEY_MAP[attrSlug];
        if (mappedKey && !seenAttributes.has(mappedKey)) {
            seenAttributes.add(mappedKey);
            attributes.push(mappedKey);
        }
    }

    const baseName = resolveLocalizedRestName(dto.names, slug, languageChain);
    const rawSpriteUrl = normalizeItemSpriteUrl(dto.sprites?.default);
    const displayName =
        machineInfo !== null
            ? formatMachineDisplayName(baseName, machineInfo.moveName)
            : baseName;
    const spriteUrl =
        machineInfo !== null
            ? resolveMachineDiskSpriteUrl(slug, machineInfo.type, rawSpriteUrl)
            : rawSpriteUrl;

    return {
        id: dto.id,
        slug,
        name: displayName,
        rawCategory: dto.category?.name?.trim().toLowerCase() ?? 'other',
        cost: resolveItemDetailCost(dto),
        spriteUrl,
        description,
        effectText,
        attributes,
        machineInfo,
        heldByPokemon: extractHeldByPokemon(dto.held_by_pokemon),
        berryProfile,
    };
};
