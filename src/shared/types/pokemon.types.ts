// English: Union of all 18 canonical Pokémon elemental type identifiers
// Español: Unión de los 18 identificadores canónicos de tipos elementales Pokémon
export type PokemonTypeName =
    | 'normal'
    | 'fire'
    | 'water'
    | 'electric'
    | 'grass'
    | 'ice'
    | 'fighting'
    | 'poison'
    | 'ground'
    | 'flying'
    | 'psychic'
    | 'bug'
    | 'rock'
    | 'ghost'
    | 'dragon'
    | 'dark'
    | 'steel'
    | 'fairy';

// English: Generic named resource reference returned by PokeAPI endpoints
// Español: Referencia genérica de recurso con nombre devuelta por los endpoints de PokéAPI
export interface NamedApiResource {
    name: string;
    url: string;
}

// English: Flat camelCase domain summary representing a Pokémon across lists, search, and favorites
// Español: Modelo de dominio plano en camelCase que representa a un Pokémon en listas, búsqueda y favoritos
export interface PokemonSummary {
    id: number;
    name: string;
    imageUrl: string;
}

// English: Persisted favorite Pokémon domain model enriched with elemental types and total base stats
// Español: Modelo de dominio de Pokémon favorito persistido enriquecido con tipos elementales y estadísticas totales
export interface FavoritePokemon extends PokemonSummary {
    types: PokemonTypeName[];
    totalStats: number | null;
}
