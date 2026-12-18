import type { NamedApiResource } from '@/shared/types';

// English: Raw PokeAPI type slot wrapper on a Pokémon detail response
// Español: Envoltorio crudo de slot de tipo en la respuesta de detalle de Pokémon de PokéAPI
export interface PokemonTypeSlotDto {
    slot: number;
    type: NamedApiResource;
}

// English: Raw PokeAPI base stat entry in snake_case
// Español: Entrada cruda de estadística base en snake_case de PokéAPI
export interface PokemonStatDto {
    base_stat: number;
    effort: number;
    stat: NamedApiResource;
}

// English: Raw PokeAPI move entry on a Pokémon detail response
// Español: Entrada cruda de movimiento en la respuesta de detalle de Pokémon de PokéAPI
export interface PokemonMoveDto {
    move: NamedApiResource;
}

// English: Raw PokeAPI sprites payload containing official artwork references
// Español: Carga cruda de sprites de PokéAPI que contiene referencias a ilustraciones oficiales
export interface PokemonSpritesDto {
    front_default: string | null;
    other?: {
        'official-artwork'?: {
            front_default: string | null;
            front_shiny?: string | null;
        };
    };
}

// English: Raw PokeAPI DTO returned by GET /pokemon/{idOrName}
// Español: DTO crudo de PokéAPI devuelto por GET /pokemon/{idOrName}
export interface PokemonDetailDto {
    id: number;
    name: string;
    height: number;
    weight: number;
    species?: NamedApiResource | null;
    types: PokemonTypeSlotDto[];
    stats: PokemonStatDto[];
    moves: PokemonMoveDto[];
    sprites: PokemonSpritesDto;
}

// English: Raw PokeAPI localized Pokédex flavor text entry
// Español: Entrada cruda de descripción localizada de Pokédex en PokéAPI
export interface FlavorTextEntryDto {
    flavor_text: string;
    language: NamedApiResource;
    version: NamedApiResource;
}

// English: Raw PokeAPI DTO returned by GET /pokemon-species/{idOrName}
// Español: DTO crudo de PokéAPI devuelto por GET /pokemon-species/{idOrName}
export interface PokemonSpeciesDto {
    id: number;
    name: string;
    flavor_text_entries: FlavorTextEntryDto[];
    evolution_chain: {
        url: string;
    } | null;
}

// English: Raw PokeAPI evolution condition details in snake_case
// Español: Detalles crudos de condición de evolución en snake_case de PokéAPI
export interface EvolutionDetailDto {
    min_level: number | null;
    item: NamedApiResource | null;
    trigger: NamedApiResource | null;
    min_happiness: number | null;
    min_affection: number | null;
    min_beauty: number | null;
    held_item: NamedApiResource | null;
    known_move: NamedApiResource | null;
    known_move_type: NamedApiResource | null;
    location: NamedApiResource | null;
    time_of_day: string;
    needs_overworld_rain: boolean;
    relative_physical_stats: number | null;
    gender: number | null;
    party_species: NamedApiResource | null;
    party_type: NamedApiResource | null;
    trade_species: NamedApiResource | null;
    turn_upside_down: boolean;
}

// English: Raw recursive node inside a PokeAPI evolution chain tree
// Español: Nodo recursivo crudo dentro de un árbol de cadena evolutiva de PokéAPI
export interface EvolutionChainNodeDto {
    species: NamedApiResource;
    evolution_details: EvolutionDetailDto[];
    evolves_to: EvolutionChainNodeDto[];
    is_baby: boolean;
}

// English: Raw PokeAPI DTO returned by GET /evolution-chain/{id}
// Español: DTO crudo de PokéAPI devuelto por GET /evolution-chain/{id}
export interface EvolutionChainResponseDto {
    id: number;
    chain: EvolutionChainNodeDto;
}

// English: Raw PokeAPI defensive damage relations for an elemental type
// Español: Relaciones crudas de daño defensivo de PokéAPI para un tipo elemental
export interface TypeDamageRelationsDto {
    double_damage_from: NamedApiResource[];
    half_damage_from: NamedApiResource[];
    no_damage_from: NamedApiResource[];
}

// English: Raw PokeAPI DTO returned by GET /type/{name} for defensive matchup computation
// Español: DTO crudo de PokéAPI devuelto por GET /type/{name} para calcular enfrentamientos defensivos
export interface TypeRelationsDetailDto {
    id: number;
    name: string;
    damage_relations: TypeDamageRelationsDto;
}
