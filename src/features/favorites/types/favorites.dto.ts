// English: Raw PokeAPI GraphQL v1beta2 stat entry for favorite metadata enrichment
// Español: Entrada cruda de estadística de PokéAPI GraphQL v1beta2 para enriquecimiento de favoritos
export interface FavoriteGraphQlStatDto {
    base_stat: number;
}

// English: Raw PokeAPI GraphQL v1beta2 type relation slot for favorite metadata enrichment
// Español: Slot crudo de relación de tipo de PokéAPI GraphQL v1beta2 para enriquecimiento de favoritos
export interface FavoriteGraphQlTypeSlotDto {
    type: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 Pokémon row returned by the batch IDs query
// Español: Fila cruda de Pokémon de PokéAPI GraphQL v1beta2 devuelta por la consulta por lote de IDs
export interface FavoriteGraphQlPokemonDto {
    id: number;
    name: string;
    pokemonstats: FavoriteGraphQlStatDto[];
    pokemontypes: FavoriteGraphQlTypeSlotDto[];
}

// English: Raw GraphQL error descriptor returned when batch enrichment reports server errors
// Español: Descriptor crudo de error GraphQL devuelto cuando el enriquecimiento por lote reporta errores
export interface FavoriteGraphQlErrorDto {
    message: string;
}

// English: Raw PokeAPI GraphQL v1beta2 response envelope for batch favorites enrichment
// Español: Envoltorio crudo de respuesta de PokéAPI GraphQL v1beta2 para enriquecimiento por lote de favoritos
export interface FavoriteGraphQlResponseDto {
    data?: {
        pokemon?: FavoriteGraphQlPokemonDto[];
    } | null;
    errors?: FavoriteGraphQlErrorDto[];
}

// English: Raw PokeAPI REST stat entry used by the automatic REST fallback
// Español: Entrada cruda de estadística REST de PokéAPI usada por el respaldo automático REST
export interface FavoriteRestStatDto {
    base_stat: number;
}

// English: Raw PokeAPI REST type slot entry used by the automatic REST fallback
// Español: Entrada cruda de slot de tipo REST de PokéAPI usada por el respaldo automático REST
export interface FavoriteRestTypeSlotDto {
    slot: number;
    type: {
        name: string;
    };
}

// English: Raw PokeAPI REST detail DTO returned by GET /pokemon/{id} during REST fallback
// Español: DTO crudo de detalle REST de PokéAPI devuelto por GET /pokemon/{id} durante el respaldo REST
export interface FavoriteRestPokemonDetailDto {
    id: number;
    name: string;
    stats: FavoriteRestStatDto[];
    types: FavoriteRestTypeSlotDto[];
}
