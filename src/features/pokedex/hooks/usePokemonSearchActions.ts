import { useCallback, useMemo } from 'react';
import { getOfficialArtworkUrl } from '@/shared/api';
import {
    MAX_COMPARE_SLOTS,
    buildComparePositionMap,
    buildFavoriteIdSet,
    useCompareStore,
    useFavoritesStore,
    type CompareSelectionSummary,
    type CompareToggleResult,
} from '@/shared/store';
import type { FavoritePokemon } from '@/shared/types';
import type { PokemonSearchResult } from '../types';

// English: Stable empty collections preventing store notifications and re-renders while search is closed
// Español: Colecciones vacías estables que evitan notificaciones del store y re-renders con el buscador cerrado
const EMPTY_FAVORITES_LIST: readonly FavoritePokemon[] = [];
const EMPTY_COMPARE_SELECTION: readonly CompareSelectionSummary[] = [];

// English: Stable empty lookup structures returned when quick actions are disabled or at rest
// Español: Estructuras vacías estables de consulta devueltas cuando las acciones rápidas están inactivas o en reposo
export const EMPTY_FAVORITE_ID_SET: ReadonlySet<number> = new Set<number>();
export const EMPTY_COMPARE_POSITION_MAP: ReadonlyMap<number, number> = new Map<
    number,
    number
>();

// English: Public return contract exposed by the search quick-actions facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de acciones rápidas del buscador
export interface UsePokemonSearchActionsReturn {
    favoriteIds: ReadonlySet<number>;
    comparePositions: ReadonlyMap<number, number>;
    compareCount: number;
    maxCompareSlots: number;
    isCompareFull: boolean;
    toggleFavoritePokemon: (pokemon: PokemonSearchResult) => void;
    toggleComparePokemon: (pokemon: PokemonSearchResult) => CompareToggleResult;
}

// English: Zero-network facade hook connecting persisted Favorites and shared Compare selection for search rows
// Español: Hook fachada sin red que conecta Favoritos persistidos y la selección compartida de Comparativa en búsqueda
export const usePokemonSearchActions = (
    enabled: boolean = true
): UsePokemonSearchActionsReturn => {
    // English: Gate reactive subscriptions on enabled so closed overlays incur zero re-renders on Home or lists
    // Español: Condiciona las suscripciones reactivas a enabled para causar cero re-renders en Home o listas al estar cerrado
    const favorites = useFavoritesStore((state) =>
        enabled ? state.favorites : EMPTY_FAVORITES_LIST
    );
    const selectedComparePokemon = useCompareStore((state) =>
        enabled ? state.selectedPokemon : EMPTY_COMPARE_SELECTION
    );
    const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
    const togglePokemon = useCompareStore((state) => state.togglePokemon);

    // English: Memoize O(1) favorite ID membership lookup for search result rows
    // Español: Memoiza la consulta O(1) de pertenencia en favoritos para cada fila de búsqueda
    const favoriteIds = useMemo<ReadonlySet<number>>(() => {
        if (!enabled) {
            return EMPTY_FAVORITE_ID_SET;
        }
        return buildFavoriteIdSet(favorites);
    }, [enabled, favorites]);

    // English: Memoize deterministic 1-indexed (1..5) slot positions matching /compare order
    // Español: Memoiza las posiciones deterministas 1-based (1..5) coincidentes con el orden de /compare
    const comparePositions = useMemo<ReadonlyMap<number, number>>(() => {
        if (!enabled) {
            return EMPTY_COMPARE_POSITION_MAP;
        }
        return buildComparePositionMap(selectedComparePokemon);
    }, [enabled, selectedComparePokemon]);

    const compareCount = enabled ? selectedComparePokemon.length : 0;
    const isCompareFull = compareCount >= MAX_COMPARE_SLOTS;

    // English: Persists or removes a favorite immediately using HD official artwork with zero network requests
    // Español: Persiste o elimina un favorito al instante usando ilustración oficial HD con cero peticiones de red
    const toggleFavoritePokemon = useCallback(
        (pokemon: PokemonSearchResult): void => {
            toggleFavorite({
                id: pokemon.id,
                name: pokemon.name,
                imageUrl: getOfficialArtworkUrl(pokemon.id),
            });
        },
        [toggleFavorite]
    );

    // English: Atomically adds, removes, or rejects (full) a Pokémon in the shared compare selection with zero network calls
    // Español: Añade, quita o rechaza (lleno) atómicamente un Pokémon en la comparativa compartida sin llamadas de red
    const toggleComparePokemon = useCallback(
        (pokemon: PokemonSearchResult): CompareToggleResult => {
            return togglePokemon({
                id: pokemon.id,
                name: pokemon.name,
                imageUrl: pokemon.imageUrl,
            });
        },
        [togglePokemon]
    );

    return {
        favoriteIds,
        comparePositions,
        compareCount,
        maxCompareSlots: MAX_COMPARE_SLOTS,
        isCompareFull,
        toggleFavoritePokemon,
        toggleComparePokemon,
    };
};
