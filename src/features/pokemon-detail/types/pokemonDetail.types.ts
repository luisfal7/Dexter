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

// English: Canonical Pokémon move damage category
// Español: Categoría canónica de daño de un movimiento Pokémon
export type PokemonMoveDamageClass = 'physical' | 'special' | 'status';

// English: Normalized learn method bucket used for grouping and filtering Pokémon moves
// Español: Método normalizado de aprendizaje usado para agrupar y filtrar movimientos Pokémon
export type PokemonMoveLearnMethod = 'level-up' | 'machine' | 'egg' | 'tutor' | 'other';

// English: Extracted learn context for a move on a specific Pokémon (latest version_group)
// Español: Contexto de aprendizaje extraído para un movimiento en un Pokémon específico (último version_group)
export interface PokemonMoveLearnEntry {
    readonly slug: string;
    readonly learnMethod: PokemonMoveLearnMethod;
    readonly learnMethods: readonly PokemonMoveLearnMethod[];
    readonly levelLearnedAt: number | null;
}

// English: Cached global move metadata entry resolved from the single GraphQL v1beta2 catalog query
// Español: Entrada global cacheada de metadatos de movimiento resuelta desde la consulta única GraphQL v1beta2
export interface PokemonMoveCatalogEntry {
    readonly slug: string;
    readonly name: string;
    readonly type: PokemonTypeName | null;
    readonly damageClass: PokemonMoveDamageClass | null;
    readonly power: number | null;
    readonly accuracy: number | null;
    readonly pp: number | null;
    readonly priority: number;
}

// English: Enriched flat camelCase move summary displayed in the Moves tab rows and filters
// Español: Resumen enriquecido plano en camelCase de un movimiento mostrado en las filas y filtros de Moves
export interface PokemonMoveSummary {
    readonly slug: string;
    readonly name: string;
    readonly type: PokemonTypeName | null;
    readonly damageClass: PokemonMoveDamageClass | null;
    readonly power: number | null;
    readonly accuracy: number | null;
    readonly pp: number | null;
    readonly priority: number;
    readonly learnMethod: PokemonMoveLearnMethod;
    readonly learnMethods: readonly PokemonMoveLearnMethod[];
    readonly levelLearnedAt: number | null;
}

// English: Normalized camelCase stat keys applicable to move stat stage modifications (base stats plus accuracy and evasion)
// Español: Claves normalizadas en camelCase para cambios de estadísticas en movimientos (stats base más precisión y evasión)
export type MoveStatKey = PokemonStatKey | 'accuracy' | 'evasion';

// English: Flat camelCase domain item representing a single stat stage modification triggered by a move
// Español: Elemento de dominio plano en camelCase que representa una modificación de etapa de estadística de un movimiento
export interface MoveStatChangeItem {
    readonly statKey: MoveStatKey;
    readonly change: number;
}

// English: Structured combat mechanics extracted from GET /move/{slug} for conditional rendering without visual noise
// Español: Mecánicas de combate estructuradas extraídas de GET /move/{slug} para renderizado condicional sin ruido visual
export interface MoveMechanicsDetail {
    readonly target: string | null;
    readonly generationNumber: number | null;
    readonly ailment: string | null;
    readonly ailmentChance: number;
    readonly flinchChance: number;
    readonly critRate: number;
    readonly drain: number;
    readonly healing: number;
    readonly minHits: number | null;
    readonly maxHits: number | null;
    readonly minTurns: number | null;
    readonly maxTurns: number | null;
    readonly statChanges: readonly MoveStatChangeItem[];
    readonly statChance: number;
}

// English: Flat camelCase domain model representing the full on-demand detail of a single Pokémon move
// Español: Modelo de dominio plano en camelCase que representa el detalle completo bajo demanda de un movimiento Pokémon
export interface PokemonMoveDetail {
    readonly id: number;
    readonly slug: string;
    readonly name: string;
    readonly type: PokemonTypeName | null;
    readonly damageClass: PokemonMoveDamageClass | null;
    readonly power: number | null;
    readonly accuracy: number | null;
    readonly pp: number | null;
    readonly priority: number;
    readonly description: string;
    readonly effectText: string | null;
    readonly mechanics: MoveMechanicsDetail;
}

// English: Flat camelCase domain item representing a single EV yield granted upon defeating a Pokémon
// Español: Elemento de dominio plano en camelCase que representa los EVs otorgados al derrotar a un Pokémon
export interface PokemonEvYieldItem {
    readonly statKey: PokemonStatKey;
    readonly value: number;
}

// English: Normalized camelCase growth rate keys aligned with i18n keys under pokemonDetail.training.growthRates
// Español: Claves normalizadas en camelCase para ritmos de crecimiento alineadas con pokemonDetail.training.growthRates
export type PokemonGrowthRateKey =
    | 'slow'
    | 'medium'
    | 'fast'
    | 'mediumSlow'
    | 'slowThenVeryFast'
    | 'fastThenVerySlow';

// English: Normalized camelCase egg group keys aligned with i18n keys under pokemonDetail.breeding.eggGroupNames
// Español: Claves normalizadas en camelCase para grupos huevo alineadas con pokemonDetail.breeding.eggGroupNames
export type PokemonEggGroupKey =
    | 'monster'
    | 'water1'
    | 'bug'
    | 'flying'
    | 'ground'
    | 'fairy'
    | 'plant'
    | 'humanshape'
    | 'water3'
    | 'mineral'
    | 'indeterminate'
    | 'water2'
    | 'ditto'
    | 'dragon'
    | 'noEggs';

// English: Special taxonomic classification badge for Mythical, Legendary, or Baby Pokémon species
// Español: Clasificación taxonómica especial para especies Pokémon Singulares, Legendarias o Bebé
export type PokemonSpeciesSpecialKind = 'legendary' | 'mythical' | 'baby';

// English: Structured training metrics extracted from Pokémon detail and species payloads
// Español: Métricas estructuradas de entrenamiento extraídas de las respuestas de detalle y especie Pokémon
export interface PokemonTrainingProfile {
    readonly evYields: readonly PokemonEvYieldItem[];
    readonly captureRate: number | null;
    readonly captureRatePercent: number | null;
    readonly baseExperience: number | null;
    readonly baseHappiness: number | null;
    readonly growthRate: PokemonGrowthRateKey | null;
}

// English: Structured breeding and gender profile extracted from Pokémon species metadata
// Español: Perfil estructurado de crianza y género extraído de los metadatos de especie Pokémon
export interface PokemonBreedingProfile {
    readonly isGenderless: boolean;
    readonly malePercent: number | null;
    readonly femalePercent: number | null;
    readonly eggGroups: readonly PokemonEggGroupKey[];
    readonly canBreed: boolean;
    readonly hatchCycles: number | null;
    readonly hatchSteps: number | null;
}

// English: Ordered ability slot reference extracted from GET /pokemon/{id} (normal slots before hidden)
// Español: Referencia ordenada de slot de habilidad extraída de GET /pokemon/{id} (normales antes que oculta)
export interface PokemonAbilitySlot {
    readonly slug: string;
    readonly isHidden: boolean;
    readonly slot: number;
}

// English: Enriched flat camelCase ability summary displayed in interactive ability chips on the About tab
// Español: Resumen enriquecido plano en camelCase de una habilidad mostrado en los chips interactivos de About
export interface PokemonAbilitySummary {
    readonly slug: string;
    readonly name: string;
    readonly isHidden: boolean;
    readonly slot: number;
}

// English: Flat camelCase domain model representing the full on-demand detail of a single Pokémon ability
// Español: Modelo de dominio plano en camelCase que representa el detalle completo bajo demanda de una habilidad Pokémon
export interface PokemonAbilityDetail {
    readonly id: number;
    readonly slug: string;
    readonly name: string;
    readonly generationNumber: number | null;
    readonly description: string;
    readonly effectText: string | null;
}

// English: Curated alternate form option displayed inside the Pokémon Detail form selector
// Español: Opción curada de forma alterna mostrada en el selector de formas de Detalle de Pokémon
export interface PokemonFormOption {
    readonly id: number;
    readonly slug: string;
    readonly shortLabel: string | null;
    readonly isDefault: boolean;
}

// English: Flat camelCase domain model representing full Pokémon detail information
// Español: Modelo de dominio plano en camelCase que representa el detalle completo de un Pokémon
export interface PokemonDetail {
    id: number;
    speciesId: number;
    speciesSlug: string;
    name: string;
    localizedName: string;
    genus: string;
    specialKind: PokemonSpeciesSpecialKind | null;
    varieties: readonly PokemonFormOption[];
    heightInMeters: number;
    weightInKg: number;
    description: string;
    types: PokemonTypeName[];
    stats: PokemonStatItem[];
    totalStats: number;
    training: PokemonTrainingProfile;
    breeding: PokemonBreedingProfile;
    abilities: readonly PokemonAbilitySlot[];
    moveSlugs: string[];
    moves: string[];
    moveEntries: PokemonMoveLearnEntry[];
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

// English: Canonical camelCase encounter method keys aligned with pokemonDetail.encounters.methods
// Español: Claves canónicas en camelCase de métodos de captura alineadas con pokemonDetail.encounters.methods
export type PokemonEncounterMethodKey =
    | 'walk'
    | 'oldRod'
    | 'goodRod'
    | 'superRod'
    | 'surf'
    | 'rockSmash'
    | 'headbutt'
    | 'darkGrass'
    | 'grassSpots'
    | 'caveSpots'
    | 'bridgeSpots'
    | 'surfSpots'
    | 'superRodSpots'
    | 'gift'
    | 'giftEgg'
    | 'onlyOne';

// English: Canonical camelCase active encounter condition keys aligned with pokemonDetail.encounters.conditions
// Español: Claves canónicas en camelCase de condiciones activas alineadas con pokemonDetail.encounters.conditions
export type PokemonEncounterConditionKey =
    | 'timeMorning'
    | 'timeDay'
    | 'timeNight'
    | 'seasonSpring'
    | 'seasonSummer'
    | 'seasonAutumn'
    | 'seasonWinter'
    | 'swarmYes'
    | 'radarOn'
    | 'radioHoenn'
    | 'radioSinnoh';

// English: Active special condition affecting a wild encounter after filtering negative sentinel values
// Español: Condición especial activa que afecta un encuentro salvaje tras filtrar valores centinela negativos
export interface PokemonEncounterCondition {
    readonly slug: string;
    readonly conditionKey: PokemonEncounterConditionKey | null;
    readonly fallbackLabel: string;
}

// English: Consolidated wild encounter entry merging fragmented slots for the same area, method, and conditions
// Español: Entrada consolidada de encuentro salvaje que fusiona slots fragmentados de misma zona, método y condiciones
export interface PokemonEncounterEntry {
    readonly id: string;
    readonly locationAreaSlug: string;
    readonly locationName: string;
    readonly methodSlug: string;
    readonly methodKey: PokemonEncounterMethodKey | null;
    readonly methodFallbackLabel: string;
    readonly minLevel: number;
    readonly maxLevel: number;
    readonly chance: number | null;
    readonly conditions: readonly PokemonEncounterCondition[];
}

// English: Game-edition encounter group containing consolidated locations sorted by highest capture chance first
// Español: Grupo de encuentros por edición del juego con ubicaciones consolidadas ordenadas por mayor probabilidad
export interface PokemonVersionEncounterGroup {
    readonly versionId: number;
    readonly versionSlug: string;
    readonly versionName: string;
    readonly generationNumber: number | null;
    readonly entries: readonly PokemonEncounterEntry[];
}

// English: Origin indicator distinguishing primary localized GraphQL encounters from bounded REST fallback
// Español: Indicador de origen que distingue los encuentros localizados de GraphQL del respaldo automático REST
export type PokemonEncountersSource = 'graphql' | 'rest-fallback';

// English: Complete consolidated encounters payload returned by encounter services and facade hook
// Español: Carga completa consolidada de encuentros devuelta por los servicios y el hook fachada
export interface PokemonEncountersResult {
    readonly groups: readonly PokemonVersionEncounterGroup[];
    readonly totalEditions: number;
    readonly totalLocations: number;
    readonly source: PokemonEncountersSource;
}
