import type { PokemonTypeName } from '@/shared/types';

// English: Supported sort directions for the Top Tier stats ranking
// Español: Direcciones de ordenamiento soportadas para el ranking de estadísticas Top Tier
export type TopTierSortOrder = 'desc' | 'asc';

// English: Flat camelCase domain model representing a Pokémon entry in the Top Tier ranking
// Español: Modelo de dominio plano en camelCase que representa un Pokémon en el ranking Top Tier
export interface TopTierPokemon {
    id: number;
    name: string;
    imageUrl: string;
    types: PokemonTypeName[];
    totalStats: number;
}

// English: Paginated domain page returned by the controlled Top Tier service
// Español: Página de dominio paginada devuelta por el servicio controlado de Top Tier
export interface TopTierPage {
    items: TopTierPokemon[];
    nextOffset: number | null;
    totalCount: number;
}
