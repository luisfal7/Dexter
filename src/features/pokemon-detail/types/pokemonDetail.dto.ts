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

// English: Raw PokeAPI version-group learn detail for a Pokémon move
// Español: Detalle crudo de aprendizaje por version_group para un movimiento Pokémon en PokéAPI
export interface PokemonMoveVersionGroupDetailDto {
    level_learned_at: number;
    move_learn_method: NamedApiResource;
    version_group: NamedApiResource;
}

// English: Raw PokeAPI move entry on a Pokémon detail response including learn context
// Español: Entrada cruda de movimiento en la respuesta de detalle de Pokémon incluyendo contexto de aprendizaje
export interface PokemonMoveDto {
    move: NamedApiResource;
    version_group_details?: PokemonMoveVersionGroupDetailDto[];
}

// English: Raw PokeAPI game-version sprite entry supporting front_default and optional front_transparent
// Español: Entrada cruda de sprite por versión de juego en PokéAPI con front_default y front_transparent opcional
export interface PokemonVersionSpriteDto {
    front_default?: string | null;
    front_transparent?: string | null;
}

// English: Raw PokeAPI Generation V Black/White sprite entry including animated GIF references
// Español: Entrada cruda de sprite de Generación V Black/White en PokéAPI con referencias GIF animadas
export interface PokemonBlackWhiteSpriteDto extends PokemonVersionSpriteDto {
    animated?: {
        front_default?: string | null;
        front_shiny?: string | null;
    };
}

// English: Raw PokeAPI Pokémon HOME sprite renders
// Español: Renders crudos de sprites de Pokémon HOME en PokéAPI
export interface PokemonHomeSpritesDto {
    front_default?: string | null;
    front_shiny?: string | null;
    front_female?: string | null;
    front_shiny_female?: string | null;
}

// English: Raw PokeAPI Showdown animated GIF sprite variants
// Español: Variantes crudas de sprites GIF animados de Showdown en PokéAPI
export interface PokemonShowdownSpritesDto {
    front_default?: string | null;
    back_default?: string | null;
    front_shiny?: string | null;
    back_shiny?: string | null;
    front_female?: string | null;
    back_female?: string | null;
    front_shiny_female?: string | null;
    back_shiny_female?: string | null;
}

// English: Raw PokeAPI versioned sprites map covering classic debut generations (Gen I through Gen VII, excluding tiny icons)
// Español: Mapa crudo de sprites por versión de PokéAPI cubriendo generaciones clásicas (Gen I a Gen VII, excluyendo íconos diminutos)
export interface PokemonSpriteVersionsDto {
    'generation-i'?: {
        'red-blue'?: PokemonVersionSpriteDto;
        yellow?: PokemonVersionSpriteDto;
    };
    'generation-ii'?: {
        gold?: PokemonVersionSpriteDto;
        silver?: PokemonVersionSpriteDto;
        crystal?: PokemonVersionSpriteDto;
    };
    'generation-iii'?: {
        'ruby-sapphire'?: PokemonVersionSpriteDto;
        emerald?: PokemonVersionSpriteDto;
        'firered-leafgreen'?: PokemonVersionSpriteDto;
    };
    'generation-iv'?: {
        'diamond-pearl'?: PokemonVersionSpriteDto;
        platinum?: PokemonVersionSpriteDto;
        'heartgold-soulsilver'?: PokemonVersionSpriteDto;
    };
    'generation-v'?: {
        'black-white'?: PokemonBlackWhiteSpriteDto;
    };
    'generation-vi'?: {
        'x-y'?: PokemonVersionSpriteDto;
        'omegaruby-alphasapphire'?: PokemonVersionSpriteDto;
    };
    'generation-vii'?: {
        'ultra-sun-ultra-moon'?: PokemonVersionSpriteDto;
    };
}

// English: Raw PokeAPI sprites payload containing root variants, HOME, Showdown, official artwork, and versioned historical sprites
// Español: Carga cruda de sprites de PokéAPI con variantes raíz, HOME, Showdown, ilustraciones oficiales y sprites históricos por versión
export interface PokemonSpritesDto {
    front_default: string | null;
    back_default?: string | null;
    front_shiny?: string | null;
    back_shiny?: string | null;
    front_female?: string | null;
    back_female?: string | null;
    front_shiny_female?: string | null;
    back_shiny_female?: string | null;
    other?: {
        'official-artwork'?: {
            front_default: string | null;
            front_shiny?: string | null;
        };
        home?: PokemonHomeSpritesDto;
        showdown?: PokemonShowdownSpritesDto;
    };
    versions?: PokemonSpriteVersionsDto;
}

// English: Raw PokeAPI cries payload containing legacy and latest Pokémon audio URLs (.ogg)
// Español: Carga cruda de gritos de PokéAPI con URLs de audio legacy y latest (.ogg)
export interface PokemonCriesDto {
    latest: string | null;
    legacy: string | null;
}

// English: Raw PokeAPI ability slot entry on a Pokémon detail response
// Español: Entrada cruda de slot de habilidad en la respuesta de detalle de Pokémon de PokéAPI
export interface PokemonAbilitySlotDto {
    is_hidden: boolean;
    slot: number;
    ability: NamedApiResource;
}

// English: Raw PokeAPI DTO returned by GET /pokemon/{idOrName}
// Español: DTO crudo de PokéAPI devuelto por GET /pokemon/{idOrName}
export interface PokemonDetailDto {
    id: number;
    name: string;
    height: number;
    weight: number;
    base_experience?: number | null;
    species?: NamedApiResource | null;
    types: PokemonTypeSlotDto[];
    stats: PokemonStatDto[];
    abilities?: PokemonAbilitySlotDto[];
    moves: PokemonMoveDto[];
    sprites: PokemonSpritesDto;
    cries?: PokemonCriesDto | null;
}

// English: Raw PokeAPI localized Pokédex flavor text entry
// Español: Entrada cruda de descripción localizada de Pokédex en PokéAPI
export interface FlavorTextEntryDto {
    flavor_text: string;
    language: NamedApiResource;
    version: NamedApiResource;
}

// English: Raw PokeAPI localized species name entry returned inside /pokemon-species/{id}
// Español: Entrada cruda de nombre localizado de especie devuelta en /pokemon-species/{id}
export interface PokemonSpeciesNameDto {
    name: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI localized species genus/category entry returned inside /pokemon-species/{id}
// Español: Entrada cruda de categoría/género localizado de especie devuelta en /pokemon-species/{id}
export interface PokemonSpeciesGenusDto {
    genus: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI species variety entry linking an alternate form Pokémon resource and default flag
// Español: Entrada cruda de variedad de especie de PokéAPI enlazando una forma alterna de Pokémon y su bandera default
export interface PokemonSpeciesVarietyDto {
    is_default: boolean;
    pokemon: NamedApiResource;
}

// English: Raw PokeAPI DTO returned by GET /pokemon-species/{idOrName}
// Español: DTO crudo de PokéAPI devuelto por GET /pokemon-species/{idOrName}
export interface PokemonSpeciesDto {
    id: number;
    name: string;
    names?: PokemonSpeciesNameDto[];
    genera?: PokemonSpeciesGenusDto[];
    varieties?: PokemonSpeciesVarietyDto[];
    is_legendary?: boolean;
    is_mythical?: boolean;
    is_baby?: boolean;
    capture_rate?: number | null;
    base_happiness?: number | null;
    growth_rate?: NamedApiResource | null;
    gender_rate?: number | null;
    egg_groups?: NamedApiResource[];
    hatch_counter?: number | null;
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

// English: Raw PokeAPI GraphQL v1beta2 localized move name entry
// Español: Entrada cruda de nombre localizado de movimiento en PokéAPI GraphQL v1beta2
export interface MoveLocalizedNameDto {
    name: string;
    language: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 move row mapping a canonical slug to stats, type, damage class, and localized names
// Español: Fila cruda de movimiento en PokéAPI GraphQL v1beta2 con estadísticas, tipo, clase de daño y nombres localizados
export interface MoveGraphQlRowDto {
    name: string;
    power?: number | null;
    accuracy?: number | null;
    pp?: number | null;
    priority?: number | null;
    type?: {
        name: string;
    } | null;
    movedamageclass?: {
        name: string;
    } | null;
    movenames: MoveLocalizedNameDto[];
}

// English: Raw GraphQL error descriptor returned when a move names query reports errors
// Español: Descriptor crudo de error GraphQL devuelto cuando la consulta de nombres de movimientos reporta errores
export interface MoveNamesGraphQlErrorDto {
    message: string;
}

// English: Raw PokeAPI GraphQL v1beta2 response envelope for localized move names
// Español: Envoltorio crudo de respuesta de PokéAPI GraphQL v1beta2 para nombres localizados de movimientos
export interface MoveNamesGraphQlResponseDto {
    data?: {
        move?: MoveGraphQlRowDto[];
    } | null;
    errors?: MoveNamesGraphQlErrorDto[];
}

// English: Raw PokeAPI move metadata block detailing ailments, hits, turns, drain, healing, and chances
// Español: Bloque crudo de metadatos de movimiento en PokéAPI detallando estados, golpes, turnos, drenaje, curación y probabilidades
export interface MoveMetaDto {
    ailment: NamedApiResource | null;
    category?: NamedApiResource | null;
    min_hits: number | null;
    max_hits: number | null;
    min_turns: number | null;
    max_turns: number | null;
    drain: number;
    healing: number;
    crit_rate: number;
    ailment_chance: number;
    flinch_chance: number;
    stat_chance: number;
}

// English: Raw PokeAPI stat stage modification entry returned inside GET /move/{slug}
// Español: Entrada cruda de modificación de etapa de estadística devuelta dentro de GET /move/{slug}
export interface MoveStatChangeDto {
    change: number;
    stat: NamedApiResource;
}

// English: Raw PokeAPI localized flavor description entry tied to a version_group on GET /move/{slug}
// Español: Entrada cruda de descripción localizada vinculada a un version_group en GET /move/{slug}
export interface MoveFlavorTextEntryDto {
    flavor_text: string;
    language: NamedApiResource;
    version_group: NamedApiResource;
}

// English: Raw PokeAPI localized effect description entry supporting $effect_chance placeholders
// Español: Entrada cruda de descripción de efecto localizada que soporta marcadores $effect_chance
export interface MoveEffectEntryDto {
    effect: string;
    short_effect: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI localized move display name entry returned inside GET /move/{slug}
// Español: Entrada cruda de nombre localizado de movimiento devuelta dentro de GET /move/{slug}
export interface MoveDetailNameDto {
    name: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI DTO returned by GET /move/{slug} for on-demand Move Detail Card loading
// Español: DTO crudo de PokéAPI devuelto por GET /move/{slug} para la carga bajo demanda de Move Detail Card
export interface MoveDetailDto {
    id: number;
    name: string;
    power: number | null;
    accuracy: number | null;
    pp: number | null;
    priority: number;
    effect_chance: number | null;
    type: NamedApiResource | null;
    damage_class: NamedApiResource | null;
    target: NamedApiResource | null;
    generation: NamedApiResource | null;
    meta: MoveMetaDto | null;
    stat_changes: MoveStatChangeDto[];
    names: MoveDetailNameDto[];
    flavor_text_entries: MoveFlavorTextEntryDto[];
    effect_entries: MoveEffectEntryDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 localized ability name entry
// Español: Entrada cruda de nombre localizado de habilidad en PokéAPI GraphQL v1beta2
export interface AbilityLocalizedNameDto {
    name: string;
    language: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 ability row mapping a canonical slug to localized abilitynames
// Español: Fila cruda de habilidad en PokéAPI GraphQL v1beta2 mapeando un slug canónico a abilitynames localizados
export interface AbilityGraphQlRowDto {
    name: string;
    abilitynames: AbilityLocalizedNameDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 response envelope for localized ability names
// Español: Envoltorio crudo de respuesta de PokéAPI GraphQL v1beta2 para nombres localizados de habilidades
export interface AbilityNamesGraphQlResponseDto {
    data?: {
        ability?: AbilityGraphQlRowDto[];
    } | null;
    errors?: MoveNamesGraphQlErrorDto[];
}

// English: Raw PokeAPI localized ability effect entry returned inside GET /ability/{slug}
// Español: Entrada cruda de efecto localizado de habilidad devuelta dentro de GET /ability/{slug}
export interface AbilityEffectEntryDto {
    effect: string;
    short_effect: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI localized ability flavor text entry tied to a version_group on GET /ability/{slug}
// Español: Entrada cruda de descripción localizada de habilidad vinculada a un version_group en GET /ability/{slug}
export interface AbilityFlavorTextEntryDto {
    flavor_text: string;
    language: NamedApiResource;
    version_group: NamedApiResource;
}

// English: Raw PokeAPI localized ability display name entry returned inside GET /ability/{slug}
// Español: Entrada cruda de nombre localizado de habilidad devuelta dentro de GET /ability/{slug}
export interface AbilityDetailNameDto {
    name: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI DTO returned by GET /ability/{slug} for on-demand Ability Detail Card loading
// Español: DTO crudo de PokéAPI devuelto por GET /ability/{slug} para la carga bajo demanda de Ability Detail Card
export interface AbilityDetailDto {
    id: number;
    name: string;
    generation: NamedApiResource | null;
    names: AbilityDetailNameDto[];
    flavor_text_entries: AbilityFlavorTextEntryDto[];
    effect_entries: AbilityEffectEntryDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 localized name entry shared by encounter versions, locations, methods, and conditions
// Español: Entrada cruda de nombre localizado en PokéAPI GraphQL v1beta2 para ediciones, zonas, métodos y condiciones
export interface EncounterLocalizedNameDto {
    name: string;
    language: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 game version metadata attached to an encounter row
// Español: Metadatos crudos de edición del juego en PokéAPI GraphQL v1beta2 adjuntos a una fila de encuentro
export interface EncounterGraphQlVersionDto {
    id: number;
    name: string;
    versiongroup: {
        generation_id: number | null;
    } | null;
    versionnames: EncounterLocalizedNameDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 parent location metadata with localized names
// Español: Metadatos crudos de ubicación principal en PokéAPI GraphQL v1beta2 con nombres localizados
export interface EncounterGraphQlLocationDto {
    name: string;
    locationnames: EncounterLocalizedNameDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 location area metadata linking to its parent location
// Español: Metadatos crudos de sub-área de ubicación en PokéAPI GraphQL v1beta2 enlazada a su ubicación principal
export interface EncounterGraphQlLocationAreaDto {
    name: string;
    locationareanames: EncounterLocalizedNameDto[];
    location: EncounterGraphQlLocationDto | null;
}

// English: Raw PokeAPI GraphQL v1beta2 encounter method metadata with optional localized names
// Español: Metadatos crudos de método de encuentro en PokéAPI GraphQL v1beta2 con nombres localizados opcionales
export interface EncounterGraphQlMethodDto {
    name: string;
    encountermethodnames: EncounterLocalizedNameDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 encounter slot carrying rarity weight and method reference
// Español: Slot crudo de encuentro en PokéAPI GraphQL v1beta2 con probabilidad de aparición y referencia de método
export interface EncounterGraphQlSlotDto {
    rarity: number | null;
    encountermethod: EncounterGraphQlMethodDto | null;
}

// English: Raw PokeAPI GraphQL v1beta2 encounter condition value metadata
// Español: Metadatos crudos de valor de condición de encuentro en PokéAPI GraphQL v1beta2
export interface EncounterGraphQlConditionValueDto {
    name: string;
    is_default?: boolean;
    encounterconditionvaluenames: EncounterLocalizedNameDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 mapping entry connecting an encounter to an active condition value
// Español: Entrada cruda de mapeo en PokéAPI GraphQL v1beta2 conectando un encuentro con un valor de condición
export interface EncounterGraphQlConditionMapDto {
    encounterconditionvalue: EncounterGraphQlConditionValueDto | null;
}

// English: Raw PokeAPI GraphQL v1beta2 encounter row returned by encounter(where: { pokemon_id: { _eq: $pokemonId } })
// Español: Fila cruda de encuentro en PokéAPI GraphQL v1beta2 devuelta por encounter filtrado por pokemon_id
export interface EncounterGraphQlRowDto {
    min_level: number;
    max_level: number;
    version: EncounterGraphQlVersionDto | null;
    locationarea: EncounterGraphQlLocationAreaDto | null;
    encounterslot: EncounterGraphQlSlotDto | null;
    encounterconditionvaluemaps: EncounterGraphQlConditionMapDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 response envelope for localized Pokémon encounters
// Español: Envoltorio crudo de respuesta de PokéAPI GraphQL v1beta2 para encuentros localizados de Pokémon
export interface PokemonEncountersGraphQlResponseDto {
    data?: {
        encounter?: EncounterGraphQlRowDto[];
    } | null;
    errors?: MoveNamesGraphQlErrorDto[];
}

// English: Raw PokeAPI REST encounter slot detail returned inside GET /pokemon/{id}/encounters
// Español: Detalle crudo de slot de encuentro REST devuelto dentro de GET /pokemon/{id}/encounters
export interface PokemonRestEncounterDetailDto {
    min_level: number;
    max_level: number;
    chance: number;
    method: NamedApiResource;
    condition_values: NamedApiResource[];
}

// English: Raw PokeAPI REST per-version encounter group returned inside GET /pokemon/{id}/encounters
// Español: Grupo crudo de encuentros por edición REST devuelto dentro de GET /pokemon/{id}/encounters
export interface PokemonRestEncounterVersionDetailDto {
    version: NamedApiResource;
    max_chance: number;
    encounter_details: PokemonRestEncounterDetailDto[];
}

// English: Raw PokeAPI REST location-area encounter entry returned by GET /pokemon/{id}/encounters
// Español: Entrada cruda de encuentro por área de ubicación REST devuelta por GET /pokemon/{id}/encounters
export interface PokemonRestEncounterDto {
    location_area: NamedApiResource;
    version_details: PokemonRestEncounterVersionDetailDto[];
}
