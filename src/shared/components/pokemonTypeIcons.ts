import { MaterialCommunityIcons } from '@expo/vector-icons';
import { isPokemonTypeKey, type PokemonTypeKey } from '@/shared/theme';

// English: Strict glyph name type derived from MaterialCommunityIcons
// Español: Tipo estricto de nombre de glifo derivado de MaterialCommunityIcons
export type PokemonTypeIconName = keyof typeof MaterialCommunityIcons.glyphMap;

// English: Exhaustive mapping of every Pokémon type to its visual vector icon
// Español: Mapeo exhaustivo de cada tipo Pokémon a su icono vectorial visual
export const POKEMON_TYPE_ICONS: Record<PokemonTypeKey, PokemonTypeIconName> = {
  fire: 'fire',
  water: 'water',
  electric: 'flash',
  grass: 'leaf',
  ice: 'snowflake',
  fighting: 'boxing-glove',
  poison: 'skull',
  ground: 'terrain',
  flying: 'feather',
  psychic: 'eye-outline',
  bug: 'ladybug',
  rock: 'cube',
  ghost: 'ghost',
  dragon: 'snake',
  steel: 'nut',
  fairy: 'star-four-points',
  normal: 'circle-outline',
  dark: 'moon-waning-crescent',
};

// English: Fallback icon used when an unknown Pokémon type is provided
// Español: Icono de respaldo utilizado cuando se proporciona un tipo Pokémon desconocido
export const DEFAULT_TYPE_ICON: PokemonTypeIconName = 'help';

// English: Safely resolves a MaterialCommunityIcons glyph name for any Pokémon type string
// Español: Resuelve de forma segura un nombre de glifo de MaterialCommunityIcons para cualquier cadena de tipo Pokémon
export const getPokemonTypeIcon = (type: string): PokemonTypeIconName => {
  const normalizedType = type.trim().toLowerCase();
  if (isPokemonTypeKey(normalizedType)) {
    return POKEMON_TYPE_ICONS[normalizedType];
  }
  return DEFAULT_TYPE_ICON;
};
