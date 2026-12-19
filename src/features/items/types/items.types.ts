// English: Curated 7-bucket taxonomy classifying playable PokeAPI items, TMs/HMs, and berries
// Español: Taxonomía curada de 7 categorías que clasifica objetos jugables, MTs/MOs y bayas de PokéAPI
export type ItemCategoryBucket =
    | 'berries'
    | 'pokeballs'
    | 'heldBattle'
    | 'evolution'
    | 'medicine'
    | 'machines'
    | 'other';

// English: Active category filter value exposed to the Items catalog bar (All plus 7 curated buckets)
// Español: Valor de filtro de categoría activo expuesto a la barra del catálogo de Objetos (Todos más 7 categorías)
export type ItemCategoryFilter = 'all' | ItemCategoryBucket;

// English: Origin indicator distinguishing full GraphQL catalog hydration from bounded REST fallback
// Español: Indicador de origen que distingue la carga completa vía GraphQL del respaldo acotado REST
export type ItemCatalogSource = 'graphql' | 'rest-fallback';

// English: Flat camelCase domain model representing a single entry in the Items & Berries catalog
// Español: Modelo de dominio plano en camelCase que representa una entrada del catálogo de Objetos y Bayas
export interface ItemCatalogEntry {
    readonly id: number;
    readonly slug: string;
    readonly name: string;
    readonly categoryBucket: ItemCategoryBucket;
    readonly rawCategory: string;
    readonly cost: number;
    readonly spriteUrl: string | null;
    readonly isBerry: boolean;
    readonly berryId: number | null;
    readonly berrySlug: string | null;
    readonly isMachine: boolean;
    readonly searchNormalizedName: string;
    readonly searchNormalizedSlug: string;
}

// English: Complete catalog payload returned by items services including partial/fallback metadata
// Español: Carga completa de catálogo devuelta por los servicios de objetos incluyendo metadatos de respaldo parcial
export interface ItemsCatalogResult {
    readonly items: readonly ItemCatalogEntry[];
    readonly totalCount: number;
    readonly isPartial: boolean;
    readonly source: ItemCatalogSource;
}

// English: Precomputed item counts keyed by every category filter tab
// Español: Conteos precalculados de objetos indexados por cada pestaña de filtro de categoría
export type ItemCategoryCounts = Readonly<Record<ItemCategoryFilter, number>>;
