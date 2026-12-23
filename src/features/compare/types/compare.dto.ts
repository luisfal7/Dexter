import type { NamedApiResource } from '@/shared/types';

// English: Raw PokeAPI GraphQL v1beta2 localized name entry shared by ability names
// Español: Entrada cruda de nombre localizado en PokéAPI GraphQL v1beta2 para nombres de habilidades
export interface CompareGraphQlLocalizedNameDto {
    name: string;
    language: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 species name row carrying both localized name and genus
// Español: Fila cruda de nombre de especie en PokéAPI GraphQL v1beta2 con nombre localizado y género (genus)
export interface CompareGraphQlSpeciesNameDto {
    name: string;
    genus: string;
    language: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 type slot entry on a Pokémon row
// Español: Entrada cruda de slot de tipo en una fila de Pokémon de PokéAPI GraphQL v1beta2
export interface CompareGraphQlTypeSlotDto {
    slot: number;
    type: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 base stat entry on a Pokémon row
// Español: Entrada cruda de estadística base en una fila de Pokémon de PokéAPI GraphQL v1beta2
export interface CompareGraphQlStatDto {
    base_stat: number;
    stat: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 ability slot with nested localized abilitynames
// Español: Slot crudo de habilidad en PokéAPI GraphQL v1beta2 con abilitynames localizados anidados
export interface CompareGraphQlAbilitySlotDto {
    is_hidden: boolean;
    slot: number;
    ability: {
        name: string;
        abilitynames: CompareGraphQlLocalizedNameDto[];
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 species metadata attached to a Pokémon row
// Español: Metadatos crudos de especie en PokéAPI GraphQL v1beta2 adjuntos a una fila de Pokémon
export interface CompareGraphQlSpeciesDto {
    name: string;
    is_legendary: boolean;
    is_mythical: boolean;
    is_baby: boolean;
    pokemonspeciesnames: CompareGraphQlSpeciesNameDto[];
}

// English: Minimal PokeAPI GraphQL v1beta2 Pokémon row (~1.5 KB) powering Compare Track 1 and Track 2
// Español: Fila mínima de Pokémon en PokéAPI GraphQL v1beta2 (~1.5 KB) que alimenta Track 1 y Track 2 de Compare
export interface CompareGraphQlPokemonRowDto {
    id: number;
    name: string;
    height: number;
    weight: number;
    pokemontypes: CompareGraphQlTypeSlotDto[];
    pokemonstats: CompareGraphQlStatDto[];
    pokemonabilities: CompareGraphQlAbilitySlotDto[];
    pokemonspecy: CompareGraphQlSpeciesDto | null;
}

// English: Raw GraphQL error descriptor returned when a compare query reports schema or execution errors
// Español: Descriptor crudo de error GraphQL devuelto cuando una consulta de comparativa reporta errores
export interface CompareGraphQlErrorDto {
    message: string;
}

// English: Raw PokeAPI GraphQL v1beta2 response envelope for a single compare Pokémon lookup
// Español: Envoltorio crudo de respuesta de PokéAPI GraphQL v1beta2 para la consulta de un Pokémon en comparativa
export interface CompareGraphQlResponseDto {
    data?: {
        pokemon?: CompareGraphQlPokemonRowDto[];
    } | null;
    errors?: CompareGraphQlErrorDto[];
}

// English: Raw PokeAPI REST Pokémon detail payload used as automatic fallback when GraphQL fails
// Español: Respuesta cruda REST de detalle de Pokémon usada como respaldo automático si falla GraphQL
export interface CompareRestPokemonDto {
    id: number;
    name: string;
    height: number;
    weight: number;
    species?: NamedApiResource | null;
    types: Array<{
        slot: number;
        type: NamedApiResource;
    }>;
    stats: Array<{
        base_stat: number;
        stat: NamedApiResource;
    }>;
    abilities?: Array<{
        is_hidden: boolean;
        slot: number;
        ability: NamedApiResource;
    }>;
}

// English: Raw PokeAPI REST localized species name entry for REST fallback
// Español: Entrada cruda REST de nombre localizado de especie para respaldo REST
export interface CompareRestSpeciesNameDto {
    name: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI REST localized species genus entry for REST fallback
// Español: Entrada cruda REST de categoría/genus localizado de especie para respaldo REST
export interface CompareRestSpeciesGenusDto {
    genus: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI REST Pokémon species payload used as automatic fallback when GraphQL fails
// Español: Respuesta cruda REST de especie Pokémon usada como respaldo automático si falla GraphQL
export interface CompareRestSpeciesDto {
    id: number;
    name: string;
    is_legendary?: boolean;
    is_mythical?: boolean;
    is_baby?: boolean;
    names?: CompareRestSpeciesNameDto[];
    genera?: CompareRestSpeciesGenusDto[];
}
