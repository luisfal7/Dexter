import type { PokemonSummary, PokemonTypeName } from '@/shared/types';

// English: Normalized camelCase base stat keys aligned with pokemonDetail.stats i18n keys
// Español: Claves normalizadas en camelCase de estadísticas base alineadas con pokemonDetail.stats
export type CompareStatKey =
    | 'hp'
    | 'attack'
    | 'defense'
    | 'specialAttack'
    | 'specialDefense'
    | 'speed';

// English: Row key union for the base stats comparison table including the combined Total (BST) row
// Español: Unión de claves de fila para la tabla comparativa de estadísticas incluyendo la fila Total (BST)
export type CompareStatRowKey = CompareStatKey | 'total';

// English: Taxonomic special badge classification for Mythical, Legendary, or Baby Pokémon
// Español: Clasificación taxonómica especial para Pokémon Singulares, Legendarios o Bebé
export type CompareSpecialKind = 'legendary' | 'mythical' | 'baby';

// English: Objective leadership criteria evaluated inside the Compare Verdict card
// Español: Criterios objetivos de liderazgo evaluados dentro de la tarjeta de Veredicto comparativo
export type CompareVerdictCategory =
    | 'bst'
    | 'physicalAttack'
    | 'specialAttack'
    | 'bulk'
    | 'speed'
    | 'typeDefense';

// English: Explicit outcome code returned when adding a Pokémon to the compare selection
// Español: Código de resultado explícito devuelto al añadir un Pokémon a la selección de comparativa
export type CompareAddResult = 'added' | 'duplicate' | 'full';

// English: Explicit outcome code returned when replacing a slot in the compare selection
// Español: Código de resultado explícito devuelto al reemplazar un espacio en la selección de comparativa
export type CompareReplaceResult = 'replaced' | 'duplicate' | 'invalid-index';

// English: Data origin indicating whether a compare entry came from detail-v7 cache, GraphQL, or REST fallback
// Español: Origen de datos indicando si la entrada provino de caché detail-v7, GraphQL o respaldo REST
export type CompareEntrySource = 'detail-cache' | 'graphql' | 'rest-fallback';

// English: Lightweight Pokémon summary stored in the in-memory compare selection dock
// Español: Resumen ligero de Pokémon almacenado en el dock de selección de comparativa en memoria
export type CompareSelectionSummary = PokemonSummary;

// English: Localized ability entry preserved on each compared Pokémon for Track 2 identity cards
// Español: Entrada localizada de habilidad conservada en cada Pokémon comparado para las tarjetas de Track 2
export interface ComparePokemonAbility {
    readonly slug: string;
    readonly name: string;
    readonly isHidden: boolean;
    readonly slot: number;
}

// English: Flat camelCase map of all 6 base stats for a compared Pokémon
// Español: Mapa plano en camelCase con las 6 estadísticas base de un Pokémon comparado
export interface ComparePokemonStats {
    readonly hp: number;
    readonly attack: number;
    readonly defense: number;
    readonly specialAttack: number;
    readonly specialDefense: number;
    readonly speed: number;
}

// English: Complete flat camelCase domain entry powering Verdict, Stats, Defenses, STAB, and Identity sections
// Español: Entrada de dominio completa en camelCase que alimenta Veredicto, Stats, Defensas, STAB e Identidad
export interface ComparePokemonEntry {
    readonly id: number;
    readonly slug: string;
    readonly name: string;
    readonly localizedName: string;
    readonly genus: string;
    readonly specialKind: CompareSpecialKind | null;
    readonly heightInMeters: number;
    readonly weightInKg: number;
    readonly artworkUrl: string;
    readonly spriteUrl: string;
    readonly types: readonly PokemonTypeName[];
    readonly stats: ComparePokemonStats;
    readonly totalStats: number;
    readonly bulkScore: number;
    readonly defensiveSolidityScore: number;
    readonly abilities: readonly ComparePokemonAbility[];
    readonly source: CompareEntrySource;
}

// English: Tie-aware leadership result listing all Pokémon tied at the winning value for a criterion
// Español: Resultado de liderazgo consciente de empates listando todos los Pokémon empatados en el valor máximo
export interface CompareLeaderSummary {
    readonly category: CompareVerdictCategory;
    readonly value: number;
    readonly winnerIds: readonly number[];
    readonly isTie: boolean;
}

// English: Objective comparative verdict summarizing overall BST leader and all 6 tactical leadership criteria
// Español: Veredicto comparativo objetivo resumiendo al líder general de BST y los 6 criterios de liderazgo
export interface CompareVerdict {
    readonly overallWinner: CompareLeaderSummary;
    readonly leaders: readonly CompareLeaderSummary[];
}

// English: Single Pokémon value cell inside a base stat comparison row
// Español: Celda individual de valor de un Pokémon dentro de una fila comparativa de estadística
export interface CompareStatEntryValue {
    readonly pokemonId: number;
    readonly value: number;
    readonly isWinner: boolean;
}

// English: Single grouped comparison row (one of the 6 base stats or Total BST) with strict tie flags
// Español: Fila agrupada de comparación (una de las 6 stats base o Total BST) con banderas estrictas de empate
export interface CompareStatRow {
    readonly key: CompareStatRowKey;
    readonly maxValue: number;
    readonly winnerIds: readonly number[];
    readonly isTie: boolean;
    readonly values: readonly CompareStatEntryValue[];
}

// English: Independent per-slot state combining selection summary, isolated loading/error flags, and slot refetch
// Español: Estado independiente por slot combinando resumen, carga/error aislados y reintento puntual del slot
export interface ComparePokemonSlotState {
    readonly slotIndex: number;
    readonly summary: CompareSelectionSummary;
    readonly entry: ComparePokemonEntry | null;
    readonly isLoading: boolean;
    readonly isError: boolean;
    readonly error: Error | null;
    readonly refetchSlot: () => Promise<void>;
}
