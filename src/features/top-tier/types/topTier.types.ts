import type { PokemonTypeName, TopTierCardPalette } from '@/shared/types';

// English: Re-exported shared horizontal Top Tier card palette contract for feature consumers
// Español: Re-exportación del contrato compartido de paleta horizontal Top Tier para consumidores del feature
export type { TopTierCardPalette };

// English: Supported sort directions for the Top Tier stats ranking
// Español: Direcciones de ordenamiento soportadas para el ranking de estadísticas Top Tier
export type TopTierSortOrder = 'desc' | 'asc';

// English: Supported individual and combined base-stat ranking metrics in Top Tier
// Español: Métricas de ranking de estadísticas base individuales y total soportadas en Top Tier
export type TopTierStatMetric =
    | 'total'
    | 'hp'
    | 'attack'
    | 'defense'
    | 'spAtk'
    | 'spDef'
    | 'speed';

// English: Canonical display order of the 7 Top Tier ranking metric chips
// Español: Orden canónico de visualización de los 7 chips de métricas de ranking en Top Tier
export const ORDERED_TOP_TIER_METRICS: readonly TopTierStatMetric[] = [
    'total',
    'hp',
    'attack',
    'defense',
    'spAtk',
    'spDef',
    'speed',
] as const;

// English: Immutable flat map of the 6 individual Pokémon base stats for instant multi-stat ranking
// Español: Mapa plano inmutable con las 6 estadísticas base individuales para ranking multi-stat instantáneo
export interface TopTierBaseStats {
    readonly hp: number;
    readonly attack: number;
    readonly defense: number;
    readonly spAtk: number;
    readonly spDef: number;
    readonly speed: number;
}

// English: Origin data transport that produced the loaded Top Tier catalog
// Español: Transporte de datos de origen que produjo el catálogo Top Tier cargado
export type TopTierDataSource = 'graphql' | 'rest-fallback';

// English: Flat camelCase domain model representing a Pokémon entry in the multi-stat Top Tier ranking
// Español: Modelo de dominio plano en camelCase que representa un Pokémon en el ranking multi-stat Top Tier
export interface TopTierPokemon {
    id: number;
    name: string;
    displayName: string;
    imageUrl: string;
    types: PokemonTypeName[];
    totalStats: number;
    stats: TopTierBaseStats;
}

// English: Complete or fallback Top Tier catalog result returned by the data service
// Español: Resultado completo o de respaldo del catálogo Top Tier devuelto por el servicio de datos
export interface TopTierCatalogResult {
    items: TopTierPokemon[];
    totalCount: number;
    isPartial: boolean;
    source: TopTierDataSource;
}
