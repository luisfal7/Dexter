import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getOfficialArtworkUrl } from '@/shared/api';
import type {
    FavoritePokemon,
    PokemonSummary,
    PokemonTypeName,
} from '@/shared/types';

// English: Persistent AsyncStorage key for storing the user's favorite Pokémon list
// Español: Clave persistente en AsyncStorage para almacenar la lista de Pokémon favoritos del usuario
const FAVORITES_STORAGE_KEY = 'pokemon-storage';

// English: Current persisted schema version supporting enriched types and totalStats metadata
// Español: Versión actual del esquema persistido con soporte para metadatos enriquecidos de tipos y totalStats
export const FAVORITES_STORE_VERSION = 2;

// English: Strict regex accepting positive integer strings when migrating legacy serialized IDs
// Español: Expresión regular estricta que acepta cadenas enteras positivas al migrar IDs serializados legacy
const POSITIVE_INTEGER_STRING_PATTERN = /^\d+$/;

// English: Complete canonical set of 18 elemental Pokémon types used to sanitize persisted types
// Español: Conjunto canónico completo de los 18 tipos elementales Pokémon usado para sanear tipos persistidos
const CANONICAL_POKEMON_TYPES: readonly PokemonTypeName[] = [
    'normal',
    'fire',
    'water',
    'electric',
    'grass',
    'ice',
    'fighting',
    'poison',
    'ground',
    'flying',
    'psychic',
    'bug',
    'rock',
    'ghost',
    'dragon',
    'steel',
    'dark',
    'fairy',
] as const;

// English: Lookup set for O(1) validation of canonical elemental Pokémon types
// Español: Conjunto de búsqueda para validación O(1) de tipos elementales canónicos de Pokémon
const CANONICAL_TYPE_SET: ReadonlySet<string> = new Set<string>(CANONICAL_POKEMON_TYPES);

// English: Stable empty ID lookup set returned when no favorite Pokémon are saved
// Español: Conjunto de búsqueda de IDs vacío estable devuelto cuando no hay Pokémon favoritos guardados
const EMPTY_FAVORITE_ID_SET: ReadonlySet<number> = new Set<number>();

// English: Builds an O(1) lookup set of persisted favorite Pokémon IDs for search and list rows
// Español: Construye un conjunto de búsqueda O(1) con los IDs de Pokémon favoritos para búsqueda y listas
export const buildFavoriteIdSet = (
    favorites: readonly Pick<FavoritePokemon, 'id'>[]
): ReadonlySet<number> => {
    if (favorites.length === 0) {
        return EMPTY_FAVORITE_ID_SET;
    }

    const favoriteIds = new Set<number>();
    for (const pokemon of favorites) {
        favoriteIds.add(pokemon.id);
    }
    return favoriteIds;
};

// English: Persisted slice stored in AsyncStorage (excludes transient hydration flags and actions)
// Español: Porción persistida guardada en AsyncStorage (excluye banderas transitorias de hidratación y acciones)
export interface PersistedFavoritesState {
    favorites: FavoritePokemon[];
}

// English: Input accepted when adding or toggling a favorite (normalizes optional metadata safely)
// Español: Entrada aceptada al agregar o alternar un favorito (normaliza metadatos opcionales de forma segura)
export type FavoritePokemonInput = PokemonSummary & {
    types?: PokemonTypeName[];
    totalStats?: number | null;
};

// English: State and actions contract for the persisted Pokémon favorites store
// Español: Contrato de estado y acciones para el store persistido de Pokémon favoritos
export interface FavoritesStore {
    favorites: FavoritePokemon[];
    hasHydrated: boolean;
    setHasHydrated: (hydrated: boolean) => void;
    addFavorite: (pokemon: FavoritePokemonInput) => void;
    removeFavorite: (pokemonId: number) => void;
    isFavorite: (pokemonId: number) => boolean;
    toggleFavorite: (pokemon: FavoritePokemonInput) => void;
    hydrateFavoritesMetadata: (updates: readonly FavoritePokemon[]) => void;
}

// English: Type guard verifying whether an unknown value is a non-null plain record
// Español: Type guard que verifica si un valor desconocido es un objeto registro no nulo
const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
};

// English: Type guard verifying whether a raw string matches one of the 18 canonical Pokémon types
// Español: Type guard que verifica si una cadena cruda coincide con uno de los 18 tipos canónicos de Pokémon
const isCanonicalPokemonType = (value: string): value is PokemonTypeName => {
    return CANONICAL_TYPE_SET.has(value);
};

// English: Parses and validates a positive integer Pokémon ID from unknown persisted data
// Español: Parsea y valida un ID entero positivo de Pokémon desde datos persistidos desconocidos
const parseValidPokemonId = (rawId: unknown): number | null => {
    if (typeof rawId === 'number') {
        return Number.isInteger(rawId) && rawId > 0 ? rawId : null;
    }

    if (typeof rawId === 'string') {
        const trimmed = rawId.trim();
        if (!POSITIVE_INTEGER_STRING_PATTERN.test(trimmed)) {
            return null;
        }
        const parsed = Number.parseInt(trimmed, 10);
        return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
    }

    return null;
};

// English: Sanitizes an unknown types array into deduplicated canonical PokemonTypeName entries
// Español: Sanea un arreglo desconocido de tipos en entradas canónicas deduplicadas de PokemonTypeName
const sanitizePokemonTypes = (rawTypes: unknown): PokemonTypeName[] => {
    if (!Array.isArray(rawTypes)) {
        return [];
    }

    const uniqueTypes: PokemonTypeName[] = [];
    const seen = new Set<PokemonTypeName>();

    for (const candidate of rawTypes) {
        if (typeof candidate !== 'string') {
            continue;
        }
        const normalized = candidate.trim().toLowerCase();
        if (isCanonicalPokemonType(normalized) && !seen.has(normalized)) {
            seen.add(normalized);
            uniqueTypes.push(normalized);
        }
    }

    return uniqueTypes;
};

// English: Validates a persisted totalStats value, returning null when missing or invalid
// Español: Valida un valor totalStats persistido, devolviendo null cuando falta o es inválido
const sanitizeTotalStats = (rawTotalStats: unknown): number | null => {
    if (
        typeof rawTotalStats === 'number' &&
        Number.isFinite(rawTotalStats) &&
        rawTotalStats > 0
    ) {
        return rawTotalStats;
    }
    return null;
};

// English: Normalizes an incoming favorite input into a complete v2 FavoritePokemon entry
// Español: Normaliza una entrada de favorito entrante en un registro completo v2 de FavoritePokemon
const normalizeFavoriteInput = (pokemon: FavoritePokemonInput): FavoritePokemon => {
    const trimmedImageUrl = pokemon.imageUrl.trim();
    return {
        id: pokemon.id,
        name: pokemon.name.trim(),
        imageUrl:
            trimmedImageUrl.length > 0
                ? trimmedImageUrl
                : getOfficialArtworkUrl(pokemon.id),
        types: sanitizePokemonTypes(pokemon.types),
        totalStats: sanitizeTotalStats(pokemon.totalStats),
    };
};

// English: Pure migration helper converting v0/v1/v2 persisted favorite payloads into sanitized v2 state
// Español: Auxiliar puro de migración que convierte cargas persistidas v0/v1/v2 en estado v2 saneado
export const migratePersistedFavorites = (
    persistedState: unknown
): PersistedFavoritesState => {
    if (!isRecord(persistedState) || !Array.isArray(persistedState.favorites)) {
        return { favorites: [] };
    }

    const migratedFavorites: FavoritePokemon[] = [];
    const seenIds = new Set<number>();

    for (const rawEntry of persistedState.favorites) {
        if (!isRecord(rawEntry)) {
            continue;
        }

        const id = parseValidPokemonId(rawEntry.id);
        if (id === null || seenIds.has(id)) {
            continue;
        }

        if (typeof rawEntry.name !== 'string') {
            continue;
        }
        const name = rawEntry.name.trim();
        if (name.length === 0) {
            continue;
        }

        const rawImageUrl =
            typeof rawEntry.imageUrl === 'string' ? rawEntry.imageUrl.trim() : '';
        const imageUrl =
            rawImageUrl.length > 0 ? rawImageUrl : getOfficialArtworkUrl(id);

        seenIds.add(id);
        migratedFavorites.push({
            id,
            name,
            imageUrl,
            types: sanitizePokemonTypes(rawEntry.types),
            totalStats: sanitizeTotalStats(rawEntry.totalStats),
        });
    }

    return { favorites: migratedFavorites };
};

// English: Checks whether two PokemonTypeName arrays contain identical ordered values
// Español: Comprueba si dos arreglos PokemonTypeName contienen valores idénticos en el mismo orden
const areTypeListsEqual = (
    first: readonly PokemonTypeName[],
    second: readonly PokemonTypeName[]
): boolean => {
    if (first.length !== second.length) {
        return false;
    }
    return first.every((typeName, index) => typeName === second[index]);
};

// English: Global client-state store for persisted v2 favorite Pokémon with migration and hydration tracking
// Español: Store global de estado de cliente para Pokémon favoritos persistidos v2 con migración y control de hidratación
export const useFavoritesStore = create<FavoritesStore>()(
    persist(
        (set, get) => ({
            favorites: [],
            hasHydrated: false,
            setHasHydrated: (hydrated: boolean): void => {
                set({ hasHydrated: hydrated });
            },
            addFavorite: (pokemon: FavoritePokemonInput): void => {
                set((state) => {
                    const alreadyExists = state.favorites.some(
                        (item) => item.id === pokemon.id
                    );

                    if (alreadyExists) {
                        return state;
                    }

                    return {
                        favorites: [...state.favorites, normalizeFavoriteInput(pokemon)],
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
            toggleFavorite: (pokemon: FavoritePokemonInput): void => {
                const { isFavorite, addFavorite, removeFavorite } = get();
                if (isFavorite(pokemon.id)) {
                    removeFavorite(pokemon.id);
                } else {
                    addFavorite(pokemon);
                }
            },
            hydrateFavoritesMetadata: (updates: readonly FavoritePokemon[]): void => {
                if (updates.length === 0) {
                    return;
                }

                set((state) => {
                    const updatesById = new Map<number, FavoritePokemon>();
                    for (const entry of updates) {
                        updatesById.set(entry.id, entry);
                    }

                    let didChange = false;
                    const mergedFavorites = state.favorites.map((existing) => {
                        const enriched = updatesById.get(existing.id);
                        if (!enriched) {
                            return existing;
                        }

                        const nextTypes =
                            enriched.types.length > 0
                                ? sanitizePokemonTypes(enriched.types)
                                : existing.types;
                        const nextTotalStats =
                            sanitizeTotalStats(enriched.totalStats) ?? existing.totalStats;
                        const nextImageUrl =
                            enriched.imageUrl.trim().length > 0
                                ? enriched.imageUrl.trim()
                                : existing.imageUrl;

                        const unchanged =
                            areTypeListsEqual(existing.types, nextTypes) &&
                            existing.totalStats === nextTotalStats &&
                            existing.imageUrl === nextImageUrl;

                        if (unchanged) {
                            return existing;
                        }

                        didChange = true;
                        return {
                            ...existing,
                            imageUrl: nextImageUrl,
                            types: nextTypes,
                            totalStats: nextTotalStats,
                        };
                    });

                    if (!didChange) {
                        return state;
                    }

                    return { favorites: mergedFavorites };
                });
            },
        }),
        {
            name: FAVORITES_STORAGE_KEY,
            version: FAVORITES_STORE_VERSION,
            storage: createJSONStorage<PersistedFavoritesState>(() => AsyncStorage),
            partialize: (state: FavoritesStore): PersistedFavoritesState => ({
                favorites: state.favorites,
            }),
            migrate: (
                persistedState: unknown,
                _version: number
            ): PersistedFavoritesState => {
                return migratePersistedFavorites(persistedState);
            },
            onRehydrateStorage: (state: FavoritesStore) => {
                return (rehydratedState?: FavoritesStore, error?: unknown): void => {
                    if (error && typeof __DEV__ !== 'undefined' && __DEV__) {
                        const reason =
                            error instanceof Error ? error.message : String(error);
                        console.warn(`[FavoritesStore] Rehydration failed: ${reason}`);
                    }
                    if (rehydratedState) {
                        rehydratedState.setHasHydrated(true);
                    } else {
                        state.setHasHydrated(true);
                    }
                };
            },
        }
    )
);
