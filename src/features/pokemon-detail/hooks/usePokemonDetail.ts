import { useCallback, useMemo } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { useFavoritesStore } from '@/shared/store';
import type { FavoritePokemon } from '@/shared/types';
import {
    MOVE_NAMES_STALE_TIME_MS,
    SPECIES_STALE_TIME_MS,
    fetchLocalizedAbilityNamesMap,
    fetchLocalizedMoveCatalogMap,
    fetchPokemonDetail,
    fetchPokemonSpecies,
    formatMoveFallbackLabel,
    normalizeDetailLanguage,
    resolveEnrichedPokemonAbilities,
    resolveEnrichedPokemonMoves,
    selectDetailHeroSprites,
    type PokemonSpeciesResolver,
} from '../services';
import type {
    PokemonAbilitySummary,
    PokemonDetail,
    PokemonMoveCatalogEntry,
    PokemonMoveSummary,
    PokemonSpriteItem,
} from '../types';

// English: Default language code used when no locale is provided to the detail hook
// Español: Código de idioma predeterminado usado cuando no se proporciona locale al hook de detalle
const DEFAULT_DETAIL_LANGUAGE = 'en';

// English: Versioned cache segment isolating v8 entries (adding speciesId, speciesSlug, and curated varieties)
// Español: Segmento de caché versionado que aísla entradas v8 (añadiendo speciesId, speciesSlug y variedades curadas)
const DETAIL_QUERY_CACHE_SEGMENT = 'detail-v8';

// English: Language-agnostic species cache segment shared across alternate forms (0 extra species HTTP calls)
// Español: Segmento de caché de especie agnóstico a idioma compartido entre formas alternas (0 peticiones extra)
const SPECIES_QUERY_CACHE_SEGMENT = 'species-v1';

// English: Cache segment for the global 24-hour enriched move catalog dictionary per app language
// Español: Segmento de caché para el diccionario global enriquecido del catálogo de movimientos por idioma (24h)
const MOVE_CATALOG_QUERY_CACHE_SEGMENT = 'move-catalog-v2';

// English: Cache segment for the global 24-hour localized ability names dictionary per app language
// Español: Segmento de caché para el diccionario global de nombres localizados de habilidades por idioma (24h)
const ABILITY_NAMES_QUERY_CACHE_SEGMENT = 'ability-names-v1';

// English: Stable empty hero sprites array preventing new allocations across renders while loading
// Español: Arreglo vacío estable de sprites del hero que evita nuevas asignaciones entre renders durante la carga
const EMPTY_HERO_SPRITES: readonly PokemonSpriteItem[] = [];

// English: Stable empty enriched moves array preventing new allocations across renders while loading
// Español: Arreglo vacío estable de movimientos enriquecidos que evita nuevas asignaciones entre renders durante la carga
const EMPTY_ENRICHED_MOVES: readonly PokemonMoveSummary[] = [];

// English: Stable empty enriched abilities array preventing new allocations across renders while loading
// Español: Arreglo vacío estable de habilidades enriquecidas que evita nuevas asignaciones entre renders durante la carga
const EMPTY_ENRICHED_ABILITIES: readonly PokemonAbilitySummary[] = [];

// English: Optional configuration allowing lightweight consumers to skip GraphQL catalogs or opt into smooth variant transitions
// Español: Configuración opcional que permite a consumidores ligeros omitir catálogos GraphQL o habilitar transiciones suaves entre formas
export interface UsePokemonDetailOptions {
    readonly includeMoveCatalog?: boolean;
    readonly includeAbilityNames?: boolean;
    readonly keepPreviousData?: boolean;
}

// English: Public return contract exposed by the Pokémon detail facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de detalle de Pokémon
export interface UsePokemonDetailReturn {
    pokemon: PokemonDetail | null;
    normalHeroSprites: readonly PokemonSpriteItem[];
    shinyHeroSprites: readonly PokemonSpriteItem[];
    enrichedMoves: readonly PokemonMoveSummary[];
    enrichedAbilities: readonly PokemonAbilitySummary[];
    isMovesCatalogLoading: boolean;
    isFetchingVariant: boolean;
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
    const queryClient = useQueryClient();
    const normalizedId =
        idOrName !== undefined ? String(idOrName).trim().toLowerCase() : '';
    const normalizedLanguage = normalizeDetailLanguage(language);
    const shouldIncludeMoveCatalog = options?.includeMoveCatalog ?? true;
    const shouldIncludeAbilityNames = options?.includeAbilityNames ?? true;
    const shouldKeepPreviousData = options?.keepPreviousData ?? false;

    const favorites = useFavoritesStore((state) => state.favorites);
    const toggleStoreFavorite = useFavoritesStore((state) => state.toggleFavorite);

    // English: Shared species-v1 resolver backed by ensureQueryData so variant switches incur 0 extra species requests
    // Español: Resolutor species-v1 compartido con ensureQueryData para que cambiar de forma ejecute 0 peticiones de especie
    const resolveCachedSpecies = useCallback<PokemonSpeciesResolver>(
        (speciesIdentifier) =>
            queryClient.ensureQueryData({
                queryKey: [
                    ...queryKeys.pokemonDetail,
                    SPECIES_QUERY_CACHE_SEGMENT,
                    String(speciesIdentifier),
                ],
                queryFn: () => fetchPokemonSpecies(speciesIdentifier),
                staleTime: SPECIES_STALE_TIME_MS,
            }),
        [queryClient]
    );

    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
        isPlaceholderData,
        isFetching,
    } = useQuery<PokemonDetail, Error>({
        queryKey: [
            ...queryKeys.pokemonDetail,
            DETAIL_QUERY_CACHE_SEGMENT,
            normalizedId,
            normalizedLanguage,
        ],
        queryFn: (): Promise<PokemonDetail> =>
            fetchPokemonDetail(normalizedId, normalizedLanguage, resolveCachedSpecies),
        enabled: normalizedId.length > 0,
        placeholderData: shouldKeepPreviousData ? keepPreviousData : undefined,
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

    // English: Parallel non-blocking query loading the 24h cached localized ability names map (disabled when includeAbilityNames is false)
    // Español: Consulta paralela no bloqueante del mapa de nombres de habilidades cacheado 24h (desactivada si includeAbilityNames es false)
    const { data: abilityNamesMap } = useQuery<
        Readonly<Record<string, string>>,
        Error
    >({
        queryKey: [
            ...queryKeys.pokemonDetail,
            ABILITY_NAMES_QUERY_CACHE_SEGMENT,
            normalizedLanguage,
        ],
        queryFn: (): Promise<Readonly<Record<string, string>>> =>
            fetchLocalizedAbilityNamesMap(normalizedLanguage),
        enabled: normalizedId.length > 0 && shouldIncludeAbilityNames,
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

    // English: Memoizes the localized ability chips list with stable empty fallback
    // Español: Memoiza la lista de habilidades localizadas con respaldo vacío estable
    const enrichedAbilities = useMemo<readonly PokemonAbilitySummary[]>(() => {
        if (!data || data.abilities.length === 0) {
            return EMPTY_ENRICHED_ABILITIES;
        }
        return resolveEnrichedPokemonAbilities(data.abilities, abilityNamesMap);
    }, [data, abilityNamesMap]);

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
        enrichedAbilities,
        isMovesCatalogLoading: shouldIncludeMoveCatalog && isMoveCatalogQueryLoading,
        isFetchingVariant: shouldKeepPreviousData && isPlaceholderData && isFetching,
        isLoading,
        isError,
        error: error ?? null,
        isFavorite,
        toggleFavorite,
        refetch: handleRefetch,
    };
};
