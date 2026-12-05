// English: Base CDN URL for official PokeAPI sprite and item artwork assets
// Español: URL base del CDN oficial de sprites e ilustraciones de objetos de PokéAPI
const POKEAPI_SPRITES_BASE_URL =
    'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites';

// English: Builds the high-resolution official artwork URL for a Pokémon (normal or shiny variant)
// Español: Construye la URL de la ilustración oficial en alta resolución de un Pokémon (variante normal o shiny)
export const getOfficialArtworkUrl = (id: number | string, isShiny: boolean = false): string => {
    const shinySegment = isShiny ? 'shiny/' : '';
    return `${POKEAPI_SPRITES_BASE_URL}/pokemon/other/official-artwork/${shinySegment}${id}.png`;
};

// English: Builds the lightweight standard front sprite URL for a Pokémon (used in compact lists and search)
// Español: Construye la URL del sprite frontal estándar ligero de un Pokémon (usado en listas compactas y búsqueda)
export const getSpriteUrl = (id: number | string): string => {
    return `${POKEAPI_SPRITES_BASE_URL}/pokemon/${id}.png`;
};

// English: Builds the sprite URL for an in-game Pokémon item (e.g., "poke-ball")
// Español: Construye la URL del sprite de un objeto del juego Pokémon (ej. "poke-ball")
export const getItemSpriteUrl = (itemName: string): string => {
    return `${POKEAPI_SPRITES_BASE_URL}/items/${itemName}.png`;
};
