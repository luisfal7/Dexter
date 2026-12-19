import {
    extractPokeApiResourceId,
    formatPokeApiSlugToTitleCase,
    getItemSpriteUrl,
    normalizeSearchText,
} from '@/shared/api';
import type {
    ItemGraphQlRowDto,
    ItemGraphQlSpriteRowDto,
    RestNamedResourceListResponseDto,
} from '../types/items.dto';
import type {
    ItemCatalogEntry,
    ItemCategoryBucket,
    ItemCategoryCounts,
    ItemCategoryFilter,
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

// English: Resolves the localized item display name from GraphQL itemnames following the language chain
// Español: Resuelve el nombre localizado del objeto desde itemnames de GraphQL siguiendo la cadena de idiomas
const resolveGraphQlItemName = (
    row: ItemGraphQlRowDto,
    languageChain: readonly string[]
): string => {
    const names = row.itemnames ?? [];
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

    return formatItemFallbackName(row.name);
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
        const name = resolveGraphQlItemName(row, languageChain);

        items.push({
            id: row.id,
            slug,
            name,
            categoryBucket,
            rawCategory,
            cost: resolveGraphQlItemCost(row),
            spriteUrl: extractGraphQlItemSpriteUrl(row.itemsprites),
            isBerry: berryId !== null,
            berryId,
            berrySlug,
            isMachine: categoryBucket === 'machines',
            searchNormalizedName: normalizeSearchText(name),
            searchNormalizedSlug: buildNormalizedSearchSlug(slug),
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
