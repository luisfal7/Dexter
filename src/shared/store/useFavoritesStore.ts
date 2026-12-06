import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PokemonSummary } from '@/shared/types';

// English: Persistent AsyncStorage key for storing the user's favorite Pokémon list
// Español: Clave persistente en AsyncStorage para almacenar la lista de Pokémon favoritos del usuario
const FAVORITES_STORAGE_KEY = 'pokemon-storage';

// English: State and actions contract for the persisted Pokémon favorites store
// Español: Contrato de estado y acciones para el store persistido de Pokémon favoritos
export interface FavoritesStore {
    favorites: PokemonSummary[];
    addFavorite: (pokemon: PokemonSummary) => void;
    removeFavorite: (pokemonId: number) => void;
    isFavorite: (pokemonId: number) => boolean;
    toggleFavorite: (pokemon: PokemonSummary) => void;
}

// English: Global client-state store for persisted favorite Pokémon, deduplicated by id
// Español: Store global de estado de cliente para Pokémon favoritos persistidos, deduplicado por id
export const useFavoritesStore = create<FavoritesStore>()(
    persist(
        (set, get) => ({
            favorites: [],
            addFavorite: (pokemon: PokemonSummary): void => {
                set((state) => {
                    const alreadyExists = state.favorites.some(
                        (item) => item.id === pokemon.id
                    );

                    if (alreadyExists) {
                        return state;
                    }

                    return {
                        favorites: [...state.favorites, pokemon],
                    };
                });
            },
            removeFavorite: (pokemonId: number): void => {
                set((state) => {
                    const nextFavorites = state.favorites.filter(
                        (item) => item.id !== pokemonId
                    );

                    if (nextFavorites.length === state.favorites.length) {
                        return state;
                    }

                    return {
                        favorites: nextFavorites,
                    };
                });
            },
            isFavorite: (pokemonId: number): boolean => {
                return get().favorites.some((item) => item.id === pokemonId);
            },
            toggleFavorite: (pokemon: PokemonSummary): void => {
                const { isFavorite, addFavorite, removeFavorite } = get();
                if (isFavorite(pokemon.id)) {
                    removeFavorite(pokemon.id);
                } else {
                    addFavorite(pokemon);
                }
            },
        }),
        {
            name: FAVORITES_STORAGE_KEY,
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
