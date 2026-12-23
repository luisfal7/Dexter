import { create } from 'zustand';
import type {
    CompareAddResult,
    CompareReplaceResult,
    CompareSelectionSummary,
} from '../types';

// English: Minimum Pokémon count required to activate the side-by-side comparative analysis
// Español: Cantidad mínima de Pokémon requerida para activar el análisis comparativo
export const MIN_COMPARE_SLOTS = 2;

// English: Maximum Pokémon count allowed simultaneously in the Compare selection dock
// Español: Cantidad máxima de Pokémon permitida simultáneamente en el dock de Comparativa
export const MAX_COMPARE_SLOTS = 5;

// English: Public state and action contract for the in-memory session Compare selection store
// Español: Contrato público de estado y acciones para el store en memoria de selección de Comparativa
export interface CompareStoreState {
    selectedPokemon: readonly CompareSelectionSummary[];
    addPokemon: (pokemon: CompareSelectionSummary) => CompareAddResult;
    removePokemon: (pokemonId: number) => void;
    replacePokemon: (
        slotIndex: number,
        nextPokemon: CompareSelectionSummary
    ) => CompareReplaceResult;
    clearAll: () => void;
}

// English: Normalizes an incoming selection summary into a clean immutable object
// Español: Normaliza un resumen de selección entrante en un objeto inmutable limpio
const normalizeSummary = (
    pokemon: CompareSelectionSummary
): CompareSelectionSummary => ({
    id: Math.trunc(pokemon.id),
    name: pokemon.name.trim(),
    imageUrl: pokemon.imageUrl.trim(),
});

// English: In-memory Zustand session store preserving 0..5 deduplicated Pokémon across detail round-trips
// Español: Store de sesión Zustand en memoria que preserva 0..5 Pokémon sin duplicados al ir y volver de ficha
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
        set((state) => ({
            selectedPokemon: state.selectedPokemon.filter(
                (item) => item.id !== pokemonId
            ),
        }));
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

    // English: Clears the entire compare selection back to the empty state
    // Español: Limpia por completo la selección de comparativa regresando al estado vacío
    clearAll: (): void => {
        set({ selectedPokemon: [] });
    },
}));
