import type { NamedApiResource } from '@/shared/types';

// English: Raw PokeAPI response DTO for paginated or full Pokémon lists
// Español: DTO crudo de respuesta de PokéAPI para listas paginadas o completas de Pokémon
export interface PokemonListResponseDto {
    count: number;
    next: string | null;
    previous: string | null;
    results: NamedApiResource[];
}

// English: Raw PokeAPI response DTO for a specific Pokémon generation
// Español: DTO crudo de respuesta de PokéAPI para una generación específica de Pokémon
export interface GenerationDetailDto {
    id: number;
    name: string;
    pokemon_species: NamedApiResource[];
}

// English: Raw PokeAPI slot wrapper inside a type's Pokémon list
// Español: Envoltorio crudo de slot en PokéAPI dentro de la lista de Pokémon de un tipo
export interface TypePokemonSlotDto {
    slot: number;
    pokemon: NamedApiResource;
}

// English: Raw PokeAPI response DTO for a specific elemental type and its Pokémon
// Español: DTO crudo de respuesta de PokéAPI para un tipo elemental específico y sus Pokémon
export interface TypeDetailDto {
    id: number;
    name: string;
    pokemon: TypePokemonSlotDto[];
}

// English: Raw PokeAPI response DTO for listing all Pokémon types
// Español: DTO crudo de respuesta de PokéAPI para listar todos los tipos Pokémon
export interface PokemonTypesListResponseDto {
    count: number;
    results: NamedApiResource[];
}
