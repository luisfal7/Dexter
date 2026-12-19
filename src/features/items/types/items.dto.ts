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
