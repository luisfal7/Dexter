import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { useFavoritesStore } from '@/shared/store';
import type { FavoritePokemon } from '@/shared/types';
import {
    MOVE_NAMES_STALE_TIME_MS,
    fetchLocalizedMoveNamesMap,
    fetchPokemonDetail,
    normalizeDetailLanguage,
    resolveLocalizedMoveNames,
} from '../services';
import type { PokemonDetail } from '../types';

// English: Default language code used when no locale is provided to the detail hook
// Español: Código de idioma predeterminado usado cuando no se proporciona locale al hook de detalle
const DEFAULT_DETAIL_LANGUAGE = 'en';

// English: Versioned cache segment isolating v5 entries (with sprites gallery, localizedName, moveSlugs, classicSpriteUrl, and cryUrl)
// Español: Segmento de caché versionado que aísla entradas v5 (con galería sprites, localizedName, moveSlugs, classicSpriteUrl y cryUrl)
const DETAIL_QUERY_CACHE_SEGMENT = 'detail-v5';

// English: Cache segment for the global 24-hour localized move names dictionary per app language
// Español: Segmento de caché para el diccionario global de nombres de movimientos localizado por idioma (24h)
const MOVE_NAMES_QUERY_CACHE_SEGMENT = 'move-names-v1';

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

// English: TanStack Query facade hook combining adapted Pokémon detail, parallel localized move names, and favorites state
// Español: Hook fachada de TanStack Query que combina detalle adaptado, nombres localizados de movimientos en paralelo y favoritos
export const usePokemonDetail = (
    idOrName: number | string | undefined,
    language: string = DEFAULT_DETAIL_LANGUAGE
): UsePokemonDetailReturn => {
    const normalizedId =
        idOrName !== undefined ? String(idOrName).trim().toLowerCase() : '';
    const normalizedLanguage = normalizeDetailLanguage(language);

    const favorites = useFavoritesStore((state) => state.favorites);
    const toggleStoreFavorite = useFavoritesStore((state) => state.toggleFavorite);

    const { data, isLoading, isError, error, refetch } = useQuery<PokemonDetail, Error>({
        queryKey: [
            ...queryKeys.pokemonDetail,
            DETAIL_QUERY_CACHE_SEGMENT,
            normalizedId,
            normalizedLanguage,
        ],
        queryFn: (): Promise<PokemonDetail> =>
            fetchPokemonDetail(normalizedId, normalizedLanguage),
        enabled: normalizedId.length > 0,
    });

    // English: Parallel non-blocking query loading the 24h cached localized move dictionary for the active language
    // Español: Consulta paralela no bloqueante que carga el diccionario localizado de movimientos cacheado 24h
    const { data: moveNamesMap } = useQuery<Readonly<Record<string, string>>, Error>({
        queryKey: [
            ...queryKeys.pokemonDetail,
            MOVE_NAMES_QUERY_CACHE_SEGMENT,
            normalizedLanguage,
        ],
        queryFn: (): Promise<Readonly<Record<string, string>>> =>
            fetchLocalizedMoveNamesMap(normalizedLanguage),
        enabled: normalizedId.length > 0,
        staleTime: MOVE_NAMES_STALE_TIME_MS,
    });

    // English: Merges localized move names into the detail model without blocking About, Stats, or Quick Preview
    // Español: Combina los nombres localizados de movimientos en el detalle sin bloquear About, Stats ni Quick Preview
    const pokemon = useMemo<PokemonDetail | null>(() => {
        if (!data) {
            return null;
        }

        if (!moveNamesMap || Object.keys(moveNamesMap).length === 0) {
            return data;
        }

        return {
            ...data,
            moves: resolveLocalizedMoveNames(data.moveSlugs, moveNamesMap),
        };
    }, [data, moveNamesMap]);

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
