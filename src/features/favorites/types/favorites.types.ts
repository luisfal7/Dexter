import type { FavoritePokemon, PokemonTypeName } from '@/shared/types';

// English: Section key identifying a canonical elemental type group or fallback 'unknown' group
// Español: Clave de sección que identifica un grupo de tipo elemental canónico o el grupo de respaldo 'unknown'
export type FavoriteGroupKey = PokemonTypeName | 'unknown';

// English: Grouped and sorted collection of favorite Pokémon sharing the same primary elemental type
// Español: Colección agrupada y ordenada de Pokémon favoritos que comparten el mismo tipo elemental primario
export interface FavoriteTypeGroup {
    type: FavoriteGroupKey;
    items: FavoritePokemon[];
}
