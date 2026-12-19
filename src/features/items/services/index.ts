// English: Internal barrel export for items feature services and adapters
// Español: Barrel interno de exportación para los servicios y adaptadores del feature items
export {
    adaptGraphQlItemsCatalog,
    adaptRestFallbackItemsCatalog,
    classifyItemCategoryBucket,
    countItemsByCategory,
    extractGraphQlItemSpriteUrl,
    filterAndSearchItems,
    normalizeItemSpriteUrl,
} from './items.adapter';
export {
    ITEMS_CATALOG_STALE_TIME_MS,
    fetchItemsCatalog,
    fetchItemsCatalogFallbackViaRest,
    fetchItemsCatalogViaGraphQl,
} from './items.service';
