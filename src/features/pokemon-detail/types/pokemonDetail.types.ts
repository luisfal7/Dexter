import type { PokemonTypeName } from '@/shared/types';

// English: Normalized camelCase stat keys aligned with i18n dictionary keys under pokemonDetail.stats
// Español: Claves normalizadas en camelCase para estadísticas alineadas con el diccionario i18n en pokemonDetail.stats
export type PokemonStatKey =
    | 'hp'
    | 'attack'
    | 'defense'
    | 'specialAttack'
    | 'specialDefense'
    | 'speed';

// English: Flat camelCase domain model representing a single Pokémon base stat
// Español: Modelo de dominio plano en camelCase que representa una estadística base de Pokémon
export interface PokemonStatItem {
    key: PokemonStatKey;
    name: string;
    value: number;
}

// English: Semantic sprite gallery category used for localized compositional labels
// Español: Categoría semántica de la galería de sprites usada para etiquetas localizadas composicionales
export type PokemonSpriteCategory =
    | 'classic'
    | 'default'
    | 'animated'
    | 'home'
    | 'officialArtwork';

// English: Semantic sprite variant identifying orientation, shiny status, and gender differences
// Español: Variante semántica de sprite que identifica orientación, estado shiny y diferencias de género
export type PokemonSpriteVariant =
    | 'front'
    | 'back'
    | 'shiny'
    | 'shinyBack'
    | 'female'
    | 'femaleBack'
    | 'shinyFemale'
    | 'shinyFemaleBack';

// English: Flat camelCase domain item representing a single curated sprite in the Quick Preview gallery
// Español: Elemento de dominio plano en camelCase que representa un sprite curado en la galería Quick Preview
export interface PokemonSpriteItem {
    readonly id: string;
    readonly url: string;
    readonly category: PokemonSpriteCategory;
    readonly variant: PokemonSpriteVariant;
    readonly generationNumber?: number;
    readonly gameTag?: string;
    readonly isAnimated: boolean;
}

// English: Flat camelCase domain model representing full Pokémon detail information
// Español: Modelo de dominio plano en camelCase que representa el detalle completo de un Pokémon
export interface PokemonDetail {
    id: number;
    name: string;
    localizedName: string;
    heightInMeters: number;
    weightInKg: number;
    description: string;
    types: PokemonTypeName[];
    stats: PokemonStatItem[];
    totalStats: number;
    moveSlugs: string[];
    moves: string[];
    artworkUrl: string;
    shinyArtworkUrl: string;
    classicSpriteUrl: string;
    sprites: PokemonSpriteItem[];
    cryUrl: string | null;
    evolutionChainUrl: string | null;
}

// English: Normalized time-of-day identifiers aligned with i18n keys under pokemonDetail.evolution.triggers.timeOfDay
// Español: Identificadores normalizados de momento del día alineados con las claves i18n en pokemonDetail.evolution.triggers.timeOfDay
export type EvolutionTimeOfDay = 'day' | 'night' | 'dusk' | 'fullMoon';

// English: Structured, i18n-ready evolution trigger metadata without hardcoded UI copy
// Español: Metadatos estructurados de gatillos de evolución listos para i18n sin textos de UI hardcodeados
export type EvolutionTriggerCondition =
    | { kind: 'level'; level: number }
    | { kind: 'useItem'; item: string }
    | { kind: 'trade' }
    | { kind: 'tradeFor'; species: string }
    | { kind: 'happiness'; value: number }
    | { kind: 'affection'; value: number }
    | { kind: 'beauty'; value: number }
    | { kind: 'holdItem'; item: string }
    | { kind: 'knowsMove'; move: string }
    | { kind: 'knowsMoveType'; type: string }
    | { kind: 'location'; location: string }
    | { kind: 'timeOfDay'; timeOfDay: EvolutionTimeOfDay }
    | { kind: 'inRain' }
    | { kind: 'atkGtDef' }
    | { kind: 'defGtAtk' }
    | { kind: 'atkEqDef' }
    | { kind: 'female' }
    | { kind: 'male' }
    | { kind: 'withSpecies'; species: string }
    | { kind: 'withType'; type: string }
    | { kind: 'turnUpsideDown' }
    | { kind: 'custom'; label: string };

// English: Flat camelCase domain model representing a single stage inside an evolution path
// Español: Modelo de dominio plano en camelCase que representa una etapa dentro de una ruta evolutiva
export interface EvolutionStage {
    id: number;
    name: string;
    artworkUrl: string;
    shinyArtworkUrl: string;
    triggers: EvolutionTriggerCondition[][];
}

// English: Defensive type effectiveness buckets grouped by damage multiplier
// Español: Grupos de efectividad defensiva de tipos clasificados por multiplicador de daño
export interface TypeMatchupGroups {
    superWeak: PokemonTypeName[];
    weak: PokemonTypeName[];
    normal: PokemonTypeName[];
    resistant: PokemonTypeName[];
    superResistant: PokemonTypeName[];
    immune: PokemonTypeName[];
}
