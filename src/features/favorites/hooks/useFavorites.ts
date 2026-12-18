import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    useFavoritesStore,
    type FavoritePokemonInput,
} from '@/shared/store';
import type { FavoritePokemon } from '@/shared/types';
import {
    fetchFavoritesMetadataByIds,
    groupAndSortFavorites,
    needsFavoriteEnrichment,
} from '../services';
import type { FavoriteTypeGroup } from '../types';

// English: Bounded retry count for legacy favorite enrichment queries to avoid excessive network traffic
// Español: Límite de reintentos para consultas de enriquecimiento de favoritos legacy para evitar tráfico excesivo
const ENRICHMENT_RETRY_COUNT = 1;

// English: Public return contract exposed by the favorites facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de favoritos
export interface UseFavoritesReturn {
    favorites: FavoritePokemon[];
    groupedFavorites: FavoriteTypeGroup[];
    totalCount: number;
    isHydrating: boolean;
    isEnriching: boolean;
    addFavorite: (pokemon: FavoritePokemonInput) => void;
    removeFavorite: (pokemonId: number) => void;
    isFavorite: (pokemonId: number) => boolean;
    toggleFavorite: (pokemon: FavoritePokemonInput) => void;
}

// English: Facade hook connecting persisted favorites store, one-shot legacy metadata enrichment, and type grouping
// Español: Hook fachada que conecta el store persistido de favoritos, el enriquecimiento único de metadatos legacy y la agrupación por tipo
export const useFavorites = (): UseFavoritesReturn => {
    const favorites = useFavoritesStore((state) => state.favorites);
    const hasHydrated = useFavoritesStore((state) => state.hasHydrated);
    const hydrateFavoritesMetadata = useFavoritesStore(
        (state) => state.hydrateFavoritesMetadata
    );
    const addFavorite = useFavoritesStore((state) => state.addFavorite);
    const removeFavorite = useFavoritesStore((state) => state.removeFavorite);
    const isFavorite = useFavoritesStore((state) => state.isFavorite);
    const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

    // English: Tracks IDs already attempted during this session to prevent infinite enrichment loops
    // Español: Registra los IDs ya intentados en esta sesión para prevenir bucles infinitos de enriquecimiento
    const [attemptedIds, setAttemptedIds] = useState<ReadonlySet<number>>(
        () => new Set<number>()
    );

    // English: Computes sorted unique IDs of legacy favorites that still need metadata and have not been attempted
    // Español: Calcula los IDs únicos ordenados de favoritos legacy que aún requieren metadatos y no han sido intentados
    const missingIds = useMemo<number[]>(() => {
        const pendingIds: number[] = [];

        for (const pokemon of favorites) {
            if (needsFavoriteEnrichment(pokemon) && !attemptedIds.has(pokemon.id)) {
                pendingIds.push(pokemon.id);
            }
        }

        return pendingIds.sort((first, second) => first - second);
    }, [favorites, attemptedIds]);

    const missingIdsKey = missingIds.join(',');

    const {
        data: enrichedFavorites,
        isFetching,
        isSuccess,
        isError,
    } = useQuery<FavoritePokemon[], Error>({
        queryKey: [...queryKeys.favorites, 'enrichment', missingIdsKey],
        queryFn: (): Promise<FavoritePokemon[]> =>
            fetchFavoritesMetadataByIds(missingIds),
        enabled: hasHydrated && missingIds.length > 0,
        staleTime: Infinity,
        retry: ENRICHMENT_RETRY_COUNT,
    });

    // English: Persists resolved metadata once and marks all requested IDs as attempted even if stats remain null
    // Español: Persiste los metadatos resueltos una sola vez y marca los IDs solicitados como intentados aunque sigan sin stats
    useEffect(() => {
        if (!hasHydrated || missingIds.length === 0 || isFetching) {
            return;
        }

        if (isSuccess && enrichedFavorites && enrichedFavorites.length > 0) {
            hydrateFavoritesMetadata(enrichedFavorites);
        }

        if (isSuccess || isError) {
            setAttemptedIds((previous) => {
                let didAdd = false;
                const next = new Set<number>(previous);

                for (const id of missingIds) {
                    if (!next.has(id)) {
                        next.add(id);
                        didAdd = true;
                    }
                }

                return didAdd ? next : previous;
            });
        }
    }, [
        enrichedFavorites,
        hasHydrated,
        hydrateFavoritesMetadata,
        isError,
        isFetching,
        isSuccess,
        missingIds,
    ]);

    // English: Pure memoized grouping by primary elemental type sorted by totalStats DESC and id ASC
    // Español: Agrupación pura memoizada por tipo elemental primario ordenada por totalStats DESC e id ASC
    const groupedFavorites = useMemo<FavoriteTypeGroup[]>(() => {
        return groupAndSortFavorites(favorites);
    }, [favorites]);

    const totalCount = favorites.length;
    const isHydrating = !hasHydrated;
    const isEnriching = hasHydrated && missingIds.length > 0 && isFetching;

    return {
        favorites,
        groupedFavorites,
        totalCount,
        isHydrating,
        isEnriching,
        addFavorite,
        removeFavorite,
        isFavorite,
        toggleFavorite,
    };
};
