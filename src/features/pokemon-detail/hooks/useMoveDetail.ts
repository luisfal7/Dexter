import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    MOVE_NAMES_STALE_TIME_MS,
    fetchMoveDetail,
    normalizeDetailLanguage,
} from '../services';
import type { PokemonMoveDetail } from '../types';

// English: Default language code used when no locale is provided to the move detail hook
// Español: Código de idioma predeterminado usado cuando no se proporciona locale al hook de detalle de movimiento
const DEFAULT_MOVE_DETAIL_LANGUAGE = 'en';

// English: Versioned cache segment isolating on-demand move detail payloads per slug and app language
// Español: Segmento de caché versionado que aísla respuestas de detalle de movimiento por slug e idioma de la app
const MOVE_DETAIL_QUERY_CACHE_SEGMENT = 'move-detail-v1';

// English: Public return contract exposed by the on-demand move detail facade hook
// Español: Contrato de retorno público expuesto por el hook fachada bajo demanda de detalle de movimiento
export interface UseMoveDetailReturn {
    moveDetail: PokemonMoveDetail | null;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: Strictly lazy TanStack Query facade hook fetching GET /move/{slug} only when a move slug is selected
// Español: Hook fachada estrictamente diferido de TanStack Query que consulta GET /move/{slug} solo al seleccionar un movimiento
export const useMoveDetail = (
    moveSlug: string | null | undefined,
    language: string = DEFAULT_MOVE_DETAIL_LANGUAGE
): UseMoveDetailReturn => {
    const normalizedSlug = moveSlug?.trim().toLowerCase() ?? '';
    const normalizedLanguage = normalizeDetailLanguage(language);
    const isEnabled = normalizedSlug.length > 0;

    // English: On-demand query cached for 24h; stays completely disabled until a non-empty moveSlug is provided
    // Español: Consulta bajo demanda cacheada 24h; permanece totalmente desactivada hasta recibir un moveSlug no vacío
    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonMoveDetail,
        Error
    >({
        queryKey: [
            ...queryKeys.pokemonDetail,
            MOVE_DETAIL_QUERY_CACHE_SEGMENT,
            normalizedSlug,
            normalizedLanguage,
        ],
        queryFn: (): Promise<PokemonMoveDetail> =>
            fetchMoveDetail(normalizedSlug, normalizedLanguage),
        enabled: isEnabled,
        staleTime: MOVE_NAMES_STALE_TIME_MS,
    });

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        if (!isEnabled) {
            return;
        }
        await refetch();
    }, [isEnabled, refetch]);

    return {
        moveDetail: isEnabled ? (data ?? null) : null,
        isLoading: isEnabled && isLoading,
        isError: isEnabled && isError,
        error: isEnabled ? (error ?? null) : null,
        refetch: handleRefetch,
    };
};
