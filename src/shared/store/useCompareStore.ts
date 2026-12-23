import { create } from 'zustand';
import type { PokemonSummary } from '@/shared/types';

// English: Minimum Pokémon count required to activate the side-by-side comparative analysis
// Español: Cantidad mínima de Pokémon requerida para activar el análisis comparativo
export const MIN_COMPARE_SLOTS = 2;

// English: Maximum Pokémon count allowed simultaneously in the Compare selection dock
// Español: Cantidad máxima de Pokémon permitida simultáneamente en el dock de Comparativa
export const MAX_COMPARE_SLOTS = 5;

// English: Lightweight Pokémon summary stored in the shared in-memory compare selection dock
// Español: Resumen ligero de Pokémon almacenado en el dock compartido de selección de comparativa en memoria
export type CompareSelectionSummary = PokemonSummary;

// English: Explicit outcome code returned when adding a Pokémon to the compare selection
// Español: Código de resultado explícito devuelto al añadir un Pokémon a la selección de comparativa
export type CompareAddResult = 'added' | 'duplicate' | 'full';

// English: Explicit outcome code returned when replacing a slot in the compare selection
// Español: Código de resultado explícito devuelto al reemplazar un espacio en la selección de comparativa
export type CompareReplaceResult = 'replaced' | 'duplicate' | 'invalid-index';

// English: Explicit atomic outcome code returned when toggling a Pokémon in the compare selection
// Español: Código atómico explícito devuelto al alternar un Pokémon en la selección de comparativa
export type CompareToggleResult = 'added' | 'removed' | 'full';

// English: Public state and action contract for the shared in-memory session Compare selection store
// Español: Contrato público de estado y acciones para el store compartido en memoria de selección de Comparativa
export interface CompareStoreState {
    selectedPokemon: readonly CompareSelectionSummary[];
    addPokemon: (pokemon: CompareSelectionSummary) => CompareAddResult;
    removePokemon: (pokemonId: number) => void;
    replacePokemon: (
        slotIndex: number,
        nextPokemon: CompareSelectionSummary
    ) => CompareReplaceResult;
    togglePokemon: (pokemon: CompareSelectionSummary) => CompareToggleResult;
    clearAll: () => void;
}

// English: Stable empty position map returned when no Pokémon are selected for comparison
// Español: Mapa de posiciones vacío estable devuelto cuando no hay Pokémon seleccionados para comparar
const EMPTY_COMPARE_POSITION_MAP: ReadonlyMap<number, number> = new Map<
    number,
    number
>();

// English: Normalizes an incoming selection summary into a clean immutable object
// Español: Normaliza un resumen de selección entrante en un objeto inmutable limpio
const normalizeSummary = (
    pokemon: CompareSelectionSummary
): CompareSelectionSummary => ({
    id: Math.trunc(pokemon.id),
    name: pokemon.name.trim(),
    imageUrl: pokemon.imageUrl.trim(),
});

// English: Derives a deterministic 1-indexed position map (1..5) matching the exact order shown in /compare
// Español: Deriva un mapa determinista de posiciones 1-based (1..5) coincidente con el orden exacto de /compare
export const buildComparePositionMap = (
    selectedPokemon: readonly CompareSelectionSummary[]
): ReadonlyMap<number, number> => {
    if (selectedPokemon.length === 0) {
        return EMPTY_COMPARE_POSITION_MAP;
    }

    const positionMap = new Map<number, number>();
    for (let index = 0; index < selectedPokemon.length; index += 1) {
        const entry = selectedPokemon[index];
        if (entry && !positionMap.has(entry.id)) {
            positionMap.set(entry.id, index + 1);
        }
    }
    return positionMap;
};

// English: Shared in-memory Zustand session store preserving 0..5 deduplicated Pokémon across search, Home, and /compare
// Español: Store compartido Zustand en memoria que preserva 0..5 Pokémon sin duplicados entre búsqueda, Home y /compare
export const useCompareStore = create<CompareStoreState>((set, get) => ({
    selectedPokemon: [],

    // English: Adds a Pokémon to the next open slot rejecting duplicates and enforcing the 5-slot limit
    // Español: Añade un Pokémon al siguiente espacio libre rechazando duplicados y respetando el límite de 5
    addPokemon: (pokemon: CompareSelectionSummary): CompareAddResult => {
        const normalized = normalizeSummary(pokemon);
        const current = get().selectedPokemon;

        if (current.some((item) => item.id === normalized.id)) {
            return 'duplicate';
        }

        if (current.length >= MAX_COMPARE_SLOTS) {
            return 'full';
        }

        set({ selectedPokemon: [...current, normalized] });
        return 'added';
    },

    // English: Removes a single Pokémon by ID while preserving the order of all remaining slots
    // Español: Quita un único Pokémon por ID preservando el orden del resto de espacios
    removePokemon: (pokemonId: number): void => {
        const targetId = Math.trunc(pokemonId);
        set((state) => {
            const nextSelection = state.selectedPokemon.filter(
                (item) => item.id !== targetId
            );
            if (nextSelection.length === state.selectedPokemon.length) {
                return state;
            }
            return { selectedPokemon: nextSelection };
        });
    },

    // English: Replaces a specific slot index rejecting duplicates without overwriting existing entries
    // Español: Reemplaza un índice de slot puntual rechazando duplicados sin sobrescribir entradas existentes
    replacePokemon: (
        slotIndex: number,
        nextPokemon: CompareSelectionSummary
    ): CompareReplaceResult => {
        const current = get().selectedPokemon;
        if (
            !Number.isInteger(slotIndex) ||
            slotIndex < 0 ||
            slotIndex >= current.length
        ) {
            return 'invalid-index';
        }

        const normalized = normalizeSummary(nextPokemon);
        if (current.some((item) => item.id === normalized.id)) {
            return 'duplicate';
        }

        const nextSelection = current.map((item, index) =>
            index === slotIndex ? normalized : item
        );
        set({ selectedPokemon: nextSelection });
        return 'replaced';
    },

    // English: Atomically toggles a Pokémon in the selection (removes if present, adds if open, or rejects as full)
    // Español: Alterna atómicamente un Pokémon en la selección (quita si existe, añade si cabe o rechaza si está llena)
    togglePokemon: (pokemon: CompareSelectionSummary): CompareToggleResult => {
        const normalized = normalizeSummary(pokemon);
        const current = get().selectedPokemon;

        if (current.some((item) => item.id === normalized.id)) {
            set({
                selectedPokemon: current.filter((item) => item.id !== normalized.id),
            });
            return 'removed';
        }

        if (current.length >= MAX_COMPARE_SLOTS) {
            return 'full';
        }

        set({ selectedPokemon: [...current, normalized] });
        return 'added';
    },

    // English: Clears the entire compare selection back to the empty state
    // Español: Limpia por completo la selección de comparativa regresando al estado vacío
    clearAll: (): void => {
        set((state) => {
            if (state.selectedPokemon.length === 0) {
                return state;
            }
            return { selectedPokemon: [] };
        });
    },
}));
