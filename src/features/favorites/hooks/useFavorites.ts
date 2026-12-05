import { useFavoritesStore } from '@/shared/store';
import type { PokemonSummary } from '@/shared/types';

// English: Public return contract exposed by the favorites facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de favoritos
export interface UseFavoritesReturn {
    favorites: PokemonSummary[];
    addFavorite: (pokemon: PokemonSummary) => void;
    removeFavorite: (pokemonId: number) => void;
    isFavorite: (pokemonId: number) => boolean;
    toggleFavorite: (pokemon: PokemonSummary) => void;
}

// English: Facade hook decoupling UI components from the underlying Zustand favorites store
// Español: Hook fachada que desacopla los componentes de UI del store subyacente de favoritos en Zustand
export const useFavorites = (): UseFavoritesReturn => {
    const favorites = useFavoritesStore((state) => state.favorites);
    const addFavorite = useFavoritesStore((state) => state.addFavorite);
    const removeFavorite = useFavoritesStore((state) => state.removeFavorite);
    const isFavorite = useFavoritesStore((state) => state.isFavorite);
    const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

    return {
        favorites,
        addFavorite,
        removeFavorite,
        isFavorite,
        toggleFavorite,
    };
};
