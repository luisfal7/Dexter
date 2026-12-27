import type {
    PokemonCardPalette,
    PokemonColorPair,
    PokemonSummary,
    PokemonTypeName,
} from '@/shared/types';

// English: Shared color pair and card palette types re-exported for Cycle 22 backwards compatibility
// Español: Tipos compartidos de par de colores y paleta re-exportados para retrocompatibilidad del Ciclo 22
export type { PokemonCardPalette, PokemonColorPair };

// English: Starter Pokémon preview metadata inside a generation card
// Español: Metadatos de vista previa de un Pokémon inicial dentro de una tarjeta de generación
export interface GenerationStarter {
    id: number;
    imageUrl: string;
}

// English: Public camelCase domain model representing a Pokémon generation
// Español: Modelo de dominio público en camelCase que representa una generación Pokémon
export interface GenerationInfo {
    id: number;
    name: string;
    region: string;
    starters: readonly GenerationStarter[];
}

// English: Public search result model reusing the flat PokemonSummary contract
// Español: Modelo público de resultado de búsqueda que reutiliza el contrato plano PokemonSummary
export type PokemonSearchResult = PokemonSummary;

// English: Structured search output containing capped results and total match metadata
// Español: Salida estructurada de búsqueda que contiene los resultados limitados y metadatos de coincidencias totales
export interface PokemonSearchOutput {
    items: PokemonSearchResult[];
    totalMatches: number;
    hasMore: boolean;
}

// English: Public domain item representing an elemental Pokémon type in the catalog
// Español: Elemento de dominio público que representa un tipo elemental Pokémon en el catálogo
export interface PokemonTypeCatalogItem {
    name: PokemonTypeName;
}

// English: Filter and mode parameters accepted by the Pokémon list facade hook
// Español: Parámetros de filtrado y modo aceptados por el hook fachada de lista de Pokémon
export interface UsePokemonListParams {
    mode?: 'filtered' | 'national';
    type?: PokemonTypeName | string;
    generation?: number | string;
}
