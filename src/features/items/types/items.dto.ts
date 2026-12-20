import type { NamedApiResource } from '@/shared/types';

// English: Raw PokeAPI GraphQL v1beta2 localized item name entry
// Español: Entrada cruda de nombre localizado de objeto en PokéAPI GraphQL v1beta2
export interface ItemGraphQlLocalizedNameDto {
    name: string;
    language: {
        name: string;
    } | null;
}

// English: Raw PokeAPI GraphQL v1beta2 item price entry exposing purchase_price per version group
// Español: Entrada cruda de precio de objeto en PokéAPI GraphQL v1beta2 con purchase_price por grupo de versiones
export interface ItemGraphQlPriceDto {
    purchase_price: number | null;
}

// English: Raw PokeAPI GraphQL v1beta2 item category and parent pocket reference
// Español: Referencia cruda de categoría de objeto y bolsillo padre en PokéAPI GraphQL v1beta2
export interface ItemGraphQlCategoryDto {
    name: string;
    itempocket: {
        name: string;
    } | null;
}

// English: Parsed jsonb payload stored inside itemsprites.sprites
// Español: Carga jsonb parseada almacenada dentro de itemsprites.sprites
export interface ItemGraphQlSpritesPayloadDto {
    default?: string | null;
}

// English: Raw PokeAPI GraphQL v1beta2 sprite wrapper row (supports object or serialized jsonb string)
// Español: Fila cruda envoltorio de sprites en PokéAPI GraphQL v1beta2 (admite objeto o cadena jsonb serializada)
export interface ItemGraphQlSpriteRowDto {
    sprites: ItemGraphQlSpritesPayloadDto | string | null;
}

// English: Raw PokeAPI GraphQL v1beta2 berry linkage entry returned inside item.berries
// Español: Entrada cruda de enlace a baya devuelta dentro de item.berries en PokéAPI GraphQL v1beta2
export interface ItemGraphQlBerryRefDto {
    id: number;
    name: string;
}

// English: Raw PokeAPI GraphQL v1beta2 move summary attached to a machine row inside the items catalog query
// Español: Resumen crudo de movimiento en PokéAPI GraphQL v1beta2 asociado a una máquina en el catálogo de objetos
export interface ItemGraphQlMachineMoveDto {
    name: string;
    type: {
        name: string;
    } | null;
    movenames: ItemGraphQlLocalizedNameDto[];
}

// English: Raw PokeAPI GraphQL v1beta2 latest machine entry linking a TM/HM item to its taught move
// Español: Entrada cruda de última máquina en PokéAPI GraphQL v1beta2 vinculando una MT/MO a su movimiento
export interface ItemGraphQlMachineRefDto {
    version_group_id: number;
    move: ItemGraphQlMachineMoveDto | null;
}

// English: Raw PokeAPI GraphQL v1beta2 item catalog row covering all ~2,200 items in 1 POST
// Español: Fila cruda de catálogo de objetos en PokéAPI GraphQL v1beta2 cubriendo ~2,200 objetos en 1 POST
export interface ItemGraphQlRowDto {
    id: number;
    name: string;
    cost?: number | null;
    itemprices?: ItemGraphQlPriceDto[];
    itemcategory: ItemGraphQlCategoryDto | null;
    itemnames: ItemGraphQlLocalizedNameDto[];
    itemsprites: ItemGraphQlSpriteRowDto[];
    berries: ItemGraphQlBerryRefDto[];
    machines?: ItemGraphQlMachineRefDto[];
}

// English: Raw GraphQL error descriptor returned when the items catalog query fails
// Español: Descriptor crudo de error GraphQL devuelto cuando falla la consulta del catálogo de objetos
export interface ItemsCatalogGraphQlErrorDto {
    message: string;
}

// English: Raw PokeAPI GraphQL v1beta2 response envelope for the items catalog query
// Español: Envoltorio crudo de respuesta de PokéAPI GraphQL v1beta2 para la consulta del catálogo de objetos
export interface ItemsCatalogGraphQlResponseDto {
    data?: {
        item?: ItemGraphQlRowDto[];
    } | null;
    errors?: ItemsCatalogGraphQlErrorDto[];
}

// English: Raw PokeAPI REST paginated resource list envelope used for bounded fallback loading
// Español: Envoltorio crudo de lista paginada REST de PokéAPI usado para carga de respaldo acotada
export interface RestNamedResourceListResponseDto {
    count: number;
    results: NamedApiResource[];
}

// English: Raw PokeAPI localized item flavor text entry (uses "text" instead of "flavor_text")
// Español: Entrada cruda de descripción localizada de objeto en PokéAPI (usa "text" en lugar de "flavor_text")
export interface ItemFlavorTextEntryDto {
    text: string;
    language: NamedApiResource;
    version_group: NamedApiResource;
}

// English: Raw PokeAPI localized item effect entry returned inside GET /item/{slug}
// Español: Entrada cruda de efecto localizado de objeto devuelta dentro de GET /item/{slug}
export interface ItemEffectEntryDto {
    effect: string;
    short_effect: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI per-version rarity record inside held_by_pokemon
// Español: Registro crudo de rareza por versión dentro de held_by_pokemon en PokéAPI
export interface ItemHeldByVersionDetailDto {
    rarity: number;
    version: NamedApiResource;
}

// English: Raw PokeAPI wild Pokémon holder entry returned inside GET /item/{slug}
// Español: Entrada cruda de Pokémon salvaje portador devuelta dentro de GET /item/{slug}
export interface ItemHeldByPokemonDto {
    pokemon: NamedApiResource;
    version_details: ItemHeldByVersionDetailDto[];
}

// English: Raw PokeAPI machine reference linking a TM/HM item to a version-specific /machine/{id} endpoint
// Español: Referencia cruda de máquina en PokéAPI vinculando una MT/MO al endpoint /machine/{id} por versión
export interface ItemMachineRefDto {
    machine: {
        url: string;
    };
    version_group: NamedApiResource;
}

// English: Raw PokeAPI REST item price entry exposing purchase_price and version_group
// Español: Entrada cruda de precio REST en PokéAPI con purchase_price y version_group
export interface ItemRestPriceDto {
    purchase_price: number | null;
    sell_price?: number | null;
    version_group?: NamedApiResource | null;
}

// English: Raw PokeAPI localized name entry returned inside REST /item/{slug} and /move/{slug}
// Español: Entrada cruda de nombre localizado devuelta dentro de REST /item/{slug} y /move/{slug}
export interface ItemLocalizedNameEntryDto {
    name: string;
    language: NamedApiResource;
}

// English: Raw PokeAPI DTO returned by GET /item/{slug} for on-demand Item Detail Card loading
// Español: DTO crudo de PokéAPI devuelto por GET /item/{slug} para carga bajo demanda de Item Detail Card
export interface ItemDetailDto {
    id: number;
    name: string;
    cost?: number | null;
    prices?: ItemRestPriceDto[];
    category: NamedApiResource | null;
    attributes: NamedApiResource[];
    names: ItemLocalizedNameEntryDto[];
    flavor_text_entries: ItemFlavorTextEntryDto[];
    effect_entries: ItemEffectEntryDto[];
    sprites: {
        default?: string | null;
    } | null;
    held_by_pokemon: ItemHeldByPokemonDto[];
    machines: ItemMachineRefDto[];
}

// English: Raw PokeAPI DTO returned by GET /machine/{id} linking a TM/HM to its taught move
// Español: DTO crudo de PokéAPI devuelto por GET /machine/{id} vinculando una MT/MO con el movimiento enseñado
export interface MachineDetailDto {
    id: number;
    item: NamedApiResource;
    move: NamedApiResource;
    version_group: NamedApiResource;
}

// English: Minimal raw PokeAPI DTO returned by GET /move/{slug} needed to enrich TM/HM items
// Español: DTO crudo mínimo de PokéAPI devuelto por GET /move/{slug} para enriquecer objetos MT/MO
export interface MoveDetailSummaryDto {
    id: number;
    name: string;
    power: number | null;
    accuracy: number | null;
    pp: number | null;
    type: NamedApiResource | null;
    damage_class: NamedApiResource | null;
    names: ItemLocalizedNameEntryDto[];
}

// English: Raw PokeAPI flavor potency entry returned inside GET /berry/{id}
// Español: Entrada cruda de potencia de sabor devuelta dentro de GET /berry/{id} en PokéAPI
export interface BerryFlavorMapDto {
    potency: number;
    flavor: NamedApiResource;
}

// English: Raw PokeAPI DTO returned by GET /berry/{id} for parallel Berry Profile hydration
// Español: DTO crudo de PokéAPI devuelto por GET /berry/{id} para hidratación paralela del Perfil de Baya
export interface BerryDetailDto {
    id: number;
    name: string;
    growth_time: number;
    max_harvest: number;
    natural_gift_power: number;
    size: number;
    smoothness: number;
    soil_dryness?: number;
    firmness: NamedApiResource | null;
    flavors: BerryFlavorMapDto[];
    natural_gift_type: NamedApiResource | null;
}
