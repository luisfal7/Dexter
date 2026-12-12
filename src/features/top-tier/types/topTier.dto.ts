import type { NamedApiResource } from '@/shared/types';

// English: Raw PokeAPI paginated response DTO for listing Pokémon entries
// Español: DTO crudo de respuesta paginada de PokéAPI para listar entradas de Pokémon
export interface TopTierPokemonListResponseDto {
    count: number;
    next: string | null;
    previous: string | null;
    results: NamedApiResource[];
}

// English: Raw PokeAPI stat entry in snake_case used to compute total base stats
// Español: Entrada cruda de estadística en snake_case de PokéAPI usada para calcular el total de stats base
export interface TopTierStatDto {
    base_stat: number;
    stat: NamedApiResource;
}

// English: Raw PokeAPI type slot wrapper on a Pokémon detail payload
// Español: Envoltorio crudo de slot de tipo en la respuesta de detalle de Pokémon
export interface TopTierTypeSlotDto {
    slot: number;
    type: NamedApiResource;
}

// English: Raw PokeAPI detail DTO containing fields required to build a Top Tier ranking entry
// Español: DTO crudo de detalle de PokéAPI con los campos necesarios para construir una entrada del ranking Top Tier
export interface TopTierPokemonDetailDto {
    id: number;
    name: string;
    stats: TopTierStatDto[];
    types: TopTierTypeSlotDto[];
}
