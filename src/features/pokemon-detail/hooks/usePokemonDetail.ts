import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { useFavoritesStore } from '@/shared/store';
import type { FavoritePokemon } from '@/shared/types';
import {
    MOVE_NAMES_STALE_TIME_MS,
    fetchLocalizedMoveCatalogMap,
    fetchPokemonDetail,
    formatMoveFallbackLabel,
    normalizeDetailLanguage,
    resolveEnrichedPokemonMoves,
    selectDetailHeroSprites,
} from '../services';
import type {
    PokemonDetail,
    PokemonMoveCatalogEntry,
    PokemonMoveSummary,
    PokemonSpriteItem,
} from '../types';

// English: Default language code used when no locale is provided to the detail hook
// Español: Código de idioma predeterminado usado cuando no se proporciona locale al hook de detalle
const DEFAULT_DETAIL_LANGUAGE = 'en';

// English: Versioned cache segment isolating v6 entries (with moveEntries, sprites gallery, localizedName, classicSpriteUrl, and cryUrl)
// Español: Segmento de caché versionado que aísla entradas v6 (con moveEntries, galería sprites, localizedName, classicSpriteUrl y cryUrl)
const DETAIL_QUERY_CACHE_SEGMENT = 'detail-v6';

// English: Cache segment for the global 24-hour enriched move catalog dictionary per app language
// Español: Segmento de caché para el diccionario global enriquecido del catálogo de movimientos por idioma (24h)
const MOVE_CATALOG_QUERY_CACHE_SEGMENT = 'move-catalog-v2';

// English: Stable empty hero sprites array preventing new allocations across renders while loading
// Español: Arreglo vacío estable de sprites del hero que evita nuevas asignaciones entre renders durante la carga
const EMPTY_HERO_SPRITES: readonly PokemonSpriteItem[] = [];

// English: Stable empty enriched moves array preventing new allocations across renders while loading
// Español: Arreglo vacío estable de movimientos enriquecidos que evita nuevas asignaciones entre renders durante la carga
const EMPTY_ENRICHED_MOVES: readonly PokemonMoveSummary[] = [];

// English: Optional configuration allowing lightweight consumers like Quick Preview to skip the move catalog query
// Español: Configuración opcional que permite a consumidores ligeros como Quick Preview omitir la consulta del catálogo de movimientos
export interface UsePokemonDetailOptions {
    readonly includeMoveCatalog?: boolean;
}

// English: Public return contract exposed by the Pokémon detail facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de detalle de Pokémon
export interface UsePokemonDetailReturn {
    pokemon: PokemonDetail | null;
    normalHeroSprites: readonly PokemonSpriteItem[];
    shinyHeroSprites: readonly PokemonSpriteItem[];
    enrichedMoves: readonly PokemonMoveSummary[];
    isMovesCatalogLoading: boolean;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    isFavorite: boolean;
    toggleFavorite: () => void;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook combining adapted Pokémon detail, enriched move catalog, hero sprites, and favorites state
// Español: Hook fachada de TanStack Query que combina detalle adaptado, catálogo enriquecido de movimientos, sprites del hero y favoritos
export const usePokemonDetail = (
    idOrName: number | string | undefined,
    language: string = DEFAULT_DETAIL_LANGUAGE,
    options?: UsePokemonDetailOptions
): UsePokemonDetailReturn => {
    const normalizedId =
        idOrName !== undefined ? String(idOrName).trim().toLowerCase() : '';
    const normalizedLanguage = normalizeDetailLanguage(language);
    const shouldIncludeMoveCatalog = options?.includeMoveCatalog ?? true;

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

    // English: Parallel non-blocking query loading the 24h cached enriched move catalog (disabled when includeMoveCatalog is false)
    // Español: Consulta paralela no bloqueante del catálogo enriquecido cacheado 24h (desactivada si includeMoveCatalog es false)
    const { data: moveCatalogMap, isLoading: isMoveCatalogQueryLoading } = useQuery<
        Readonly<Record<string, PokemonMoveCatalogEntry>>,
        Error
    >({
        queryKey: [
            ...queryKeys.pokemonDetail,
            MOVE_CATALOG_QUERY_CACHE_SEGMENT,
            normalizedLanguage,
        ],
        queryFn: (): Promise<Readonly<Record<string, PokemonMoveCatalogEntry>>> =>
            fetchLocalizedMoveCatalogMap(normalizedLanguage),
        enabled: normalizedId.length > 0 && shouldIncludeMoveCatalog,
        staleTime: MOVE_NAMES_STALE_TIME_MS,
    });

    // English: Merges localized move names into legacy pokemon.moves without blocking About, Stats, or Quick Preview
    // Español: Combina nombres localizados en pokemon.moves retrocompatible sin bloquear About, Stats ni Quick Preview
    const pokemon = useMemo<PokemonDetail | null>(() => {
        if (!data) {
            return null;
        }

        if (!moveCatalogMap || Object.keys(moveCatalogMap).length === 0) {
            return data;
        }

        return {
            ...data,
            moves: data.moveSlugs.map(
                (slug) => moveCatalogMap[slug]?.name ?? formatMoveFallbackLabel(slug)
            ),
        };
    }, [data, moveCatalogMap]);

    // English: Memoizes the enriched, deterministically sorted moves list with stable empty fallback
    // Español: Memoiza la lista enriquecida y ordenada deterministamente de movimientos con respaldo vacío estable
    const enrichedMoves = useMemo<readonly PokemonMoveSummary[]>(() => {
        if (!data || data.moveEntries.length === 0) {
            return EMPTY_ENRICHED_MOVES;
        }
        return resolveEnrichedPokemonMoves(data.moveEntries, moveCatalogMap);
    }, [data, moveCatalogMap]);

    // English: Memoizes the Normal-mode detail hero sprite gallery (animated first) with stable empty fallback
    // Español: Memoiza la galería del hero en modo Normal (animado primero) con respaldo vacío estable
    const normalHeroSprites = useMemo<readonly PokemonSpriteItem[]>(() => {
        if (!pokemon) {
            return EMPTY_HERO_SPRITES;
        }
        return selectDetailHeroSprites(
            pokemon.sprites,
            false,
            pokemon.artworkUrl,
            pokemon.shinyArtworkUrl
        );
    }, [pokemon]);

    // English: Memoizes the Shiny-mode detail hero sprite gallery (animated shiny first) with stable empty fallback
    // Español: Memoiza la galería del hero en modo Shiny (animado shiny primero) con respaldo vacío estable
    const shinyHeroSprites = useMemo<readonly PokemonSpriteItem[]>(() => {
        if (!pokemon) {
            return EMPTY_HERO_SPRITES;
        }
        return selectDetailHeroSprites(
            pokemon.sprites,
            true,
            pokemon.artworkUrl,
            pokemon.shinyArtworkUrl
        );
    }, [pokemon]);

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
        normalHeroSprites,
        shinyHeroSprites,
        enrichedMoves,
        isMovesCatalogLoading: shouldIncludeMoveCatalog && isMoveCatalogQueryLoading,
        isLoading,
        isError,
        error: error ?? null,
        isFavorite,
        toggleFavorite,
        refetch: handleRefetch,
    };
};
