import type { PokemonTypeName } from '@/shared/types';

// English: Supported sort directions for the Top Tier stats ranking
// Español: Direcciones de ordenamiento soportadas para el ranking de estadísticas Top Tier
export type TopTierSortOrder = 'desc' | 'asc';

// English: Origin data transport that produced the loaded Top Tier catalog
// Español: Transporte de datos de origen que produjo el catálogo Top Tier cargado
export type TopTierDataSource = 'graphql' | 'rest-fallback';

// English: Flat camelCase domain model representing a Pokémon entry in the Top Tier ranking
// Español: Modelo de dominio plano en camelCase que representa un Pokémon en el ranking Top Tier
export interface TopTierPokemon {
    id: number;
    name: string;
    imageUrl: string;
    types: PokemonTypeName[];
    totalStats: number;
}

// English: Complete or fallback Top Tier catalog result returned by the data service
// Español: Resultado completo o de respaldo del catálogo Top Tier devuelto por el servicio de datos
export interface TopTierCatalogResult {
    items: TopTierPokemon[];
    totalCount: number;
    isPartial: boolean;
    source: TopTierDataSource;
}
