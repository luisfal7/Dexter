import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { useFavoritesStore } from '@/shared/store';
import type { FavoritePokemon } from '@/shared/types';
import { fetchPokemonDetail } from '../services';
import type { PokemonDetail } from '../types';

// English: Default language code used when no locale is provided to the detail hook
// Español: Código de idioma predeterminado usado cuando no se proporciona locale al hook de detalle
const DEFAULT_DETAIL_LANGUAGE = 'en';

// English: Versioned cache segment isolating v2 entries (with classicSpriteUrl and cryUrl) from older cached payloads
// Español: Segmento de caché versionado que aísla entradas v2 (con classicSpriteUrl y cryUrl) de cachés anteriores
const DETAIL_QUERY_CACHE_SEGMENT = 'detail-v2';

// English: Public return contract exposed by the Pokémon detail facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de detalle de Pokémon
export interface UsePokemonDetailReturn {
    pokemon: PokemonDetail | null;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    isFavorite: boolean;
    toggleFavorite: () => void;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook combining adapted Pokémon detail/species data with favorites state
// Español: Hook fachada de TanStack Query que combina detalle/especie adaptados del Pokémon con el estado de favoritos
export const usePokemonDetail = (
    idOrName: number | string | undefined,
    language: string = DEFAULT_DETAIL_LANGUAGE
): UsePokemonDetailReturn => {
    const normalizedId =
        idOrName !== undefined ? String(idOrName).trim().toLowerCase() : '';

    const favorites = useFavoritesStore((state) => state.favorites);
    const toggleStoreFavorite = useFavoritesStore((state) => state.toggleFavorite);

    const { data, isLoading, isError, error, refetch } = useQuery<PokemonDetail, Error>({
        queryKey: [...queryKeys.pokemonDetail, DETAIL_QUERY_CACHE_SEGMENT, normalizedId, language],
        queryFn: (): Promise<PokemonDetail> => fetchPokemonDetail(normalizedId, language),
        enabled: normalizedId.length > 0,
    });

    const pokemon = data ?? null;

    // English: Derive favorite flag reactively from the subscribed favorites collection
    // Español: Deriva el indicador de favorito reactivamente a partir de la colección suscrita de favoritos
    const isFavorite = useMemo<boolean>(() => {
        if (!pokemon) {
            return false;
        }
        return favorites.some((item) => item.id === pokemon.id);
    }, [favorites, pokemon]);

    // English: Toggles favorite status persisting full FavoritePokemon metadata (types and totalStats)
    // Español: Alterna el estado de favorito persistiendo los metadatos completos de FavoritePokemon (tipos y totalStats)
    const toggleFavorite = useCallback((): void => {
        if (!pokemon) {
            return;
        }

        const favoriteEntry: FavoritePokemon = {
            id: pokemon.id,
            name: pokemon.name,
            imageUrl: pokemon.artworkUrl,
            types: pokemon.types,
            totalStats: pokemon.totalStats,
        };
        toggleStoreFavorite(favoriteEntry);
    }, [pokemon, toggleStoreFavorite]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        pokemon,
        isLoading,
        isError,
        error: error ?? null,
        isFavorite,
        toggleFavorite,
        refetch: handleRefetch,
    };
};
