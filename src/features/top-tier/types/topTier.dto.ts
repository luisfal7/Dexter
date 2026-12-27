import type { NamedApiResource } from '@/shared/types';

// English: Raw PokeAPI GraphQL v1beta2 stat entry verified against the live schema (pokemonstats)
// Español: Entrada cruda de estadística de PokéAPI GraphQL v1beta2 verificada contra el esquema en vivo (pokemonstats)
export interface TopTierGraphQlStatDto {
    stat_id: number;
    base_stat: number;
}

// English: Raw PokeAPI GraphQL v1beta2 type relation entry verified against the live schema (pokemontypes)
// Español: Entrada cruda de relación de tipo de PokéAPI GraphQL v1beta2 verificada contra el esquema en vivo (pokemontypes)
export interface TopTierGraphQlTypeSlotDto {
    type: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 Pokémon row containing only minimal ranking fields
// Español: Fila cruda de Pokémon en PokéAPI GraphQL v1beta2 con solo los campos mínimos para el ranking
export interface TopTierGraphQlPokemonDto {
    id: number;
    name: string;
    pokemonstats: TopTierGraphQlStatDto[];
    pokemontypes: TopTierGraphQlTypeSlotDto[];
}

// English: Raw GraphQL error descriptor returned when query execution reports schema or server errors
// Español: Descriptor crudo de error GraphQL devuelto cuando la ejecución reporta errores de esquema o servidor
export interface TopTierGraphQlErrorDto {
    message: string;
}

// English: Raw PokeAPI GraphQL v1beta2 response envelope for the Top Tier catalog query
// Español: Envoltorio crudo de respuesta de PokéAPI GraphQL v1beta2 para la consulta del catálogo Top Tier
export interface TopTierGraphQlResponseDto {
    data?: {
        pokemon?: TopTierGraphQlPokemonDto[];
    } | null;
    errors?: TopTierGraphQlErrorDto[];
}

// English: Raw PokeAPI REST paginated response DTO used by the bounded fallback strategy
// Español: DTO crudo de respuesta paginada REST de PokéAPI usado por la estrategia de respaldo acotado
export interface TopTierPokemonListResponseDto {
    count: number;
    next: string | null;
    previous: string | null;
    results: NamedApiResource[];
}

// English: Raw PokeAPI REST stat entry in snake_case used by the fallback adapter
// Español: Entrada cruda de estadística REST en snake_case de PokéAPI usada por el adaptador de respaldo
export interface TopTierStatDto {
    base_stat: number;
    stat: NamedApiResource;
}

// English: Raw PokeAPI REST type slot wrapper on a Pokémon detail payload
// Español: Envoltorio crudo de slot de tipo REST en la respuesta de detalle de Pokémon
export interface TopTierTypeSlotDto {
    slot: number;
    type: NamedApiResource;
}

// English: Raw PokeAPI REST detail DTO containing fields required for the Top Tier fallback
// Español: DTO crudo de detalle REST de PokéAPI con los campos necesarios para el respaldo de Top Tier
export interface TopTierPokemonDetailDto {
    id: number;
    name: string;
    stats: TopTierStatDto[];
    types: TopTierTypeSlotDto[];
}
