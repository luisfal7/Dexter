import type { PokemonTypeName } from '@/shared/types';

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

// English: Canonical camelCase item attribute keys aligned with i18n keys under items.attributes
// Español: Claves canónicas en camelCase de atributos de objeto alineadas con el diccionario items.attributes
export type ItemAttributeKey =
    | 'countable'
    | 'consumable'
    | 'usableOverworld'
    | 'usableInBattle'
    | 'holdable'
    | 'holdablePassive'
    | 'holdableActive'
    | 'underground';

// English: Canonical move damage category exposed for moves taught by TM/HM items
// Español: Categoría canónica de daño expuesta para los movimientos enseñados por objetos MT/MO
export type ItemMoveDamageClass = 'physical' | 'special' | 'status';

// English: Localized move metadata resolved on demand for TM/HM/TR machine items
// Español: Metadatos localizados del movimiento resueltos bajo demanda para objetos MT/MO/DT
export interface ItemMachineInfo {
    readonly moveSlug: string;
    readonly moveName: string;
    readonly type: PokemonTypeName | null;
    readonly damageClass: ItemMoveDamageClass | null;
    readonly power: number | null;
    readonly accuracy: number | null;
    readonly pp: number | null;
}

// English: Deduplicated wild Pokémon entry capable of holding a given item, ordered by highest rarity
// Español: Entrada deduplicada de Pokémon salvaje capaz de portar un objeto, ordenada por mayor rareza
export interface ItemHeldByPokemon {
    readonly pokemonId: number;
    readonly slug: string;
    readonly name: string;
    readonly maxRarity: number;
    readonly spriteUrl: string;
}

// English: Flat camelCase domain model representing the on-demand detail of an item or TM/HM
// Español: Modelo de dominio plano en camelCase que representa el detalle bajo demanda de un objeto o MT/MO
export interface ItemDetail {
    readonly id: number;
    readonly slug: string;
    readonly name: string;
    readonly rawCategory: string;
    readonly cost: number;
    readonly spriteUrl: string | null;
    readonly description: string;
    readonly effectText: string | null;
    readonly attributes: readonly ItemAttributeKey[];
    readonly machineInfo: ItemMachineInfo | null;
    readonly heldByPokemon: readonly ItemHeldByPokemon[];
}
