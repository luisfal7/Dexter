import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import {
    MOVE_NAMES_STALE_TIME_MS,
    fetchAbilityDetail,
    normalizeDetailLanguage,
} from '../services';
import type { PokemonAbilityDetail } from '../types';

// English: Default language code used when no locale is provided to the ability detail hook
// Español: Código de idioma predeterminado usado cuando no se proporciona locale al hook de detalle de habilidad
const DEFAULT_ABILITY_DETAIL_LANGUAGE = 'en';

// English: Versioned cache segment isolating on-demand ability detail payloads per slug and app language
// Español: Segmento de caché versionado que aísla respuestas de detalle de habilidad por slug e idioma de la app
const ABILITY_DETAIL_QUERY_CACHE_SEGMENT = 'ability-detail-v1';

// English: Public return contract exposed by the on-demand ability detail facade hook
// Español: Contrato de retorno público expuesto por el hook fachada bajo demanda de detalle de habilidad
export interface UseAbilityDetailReturn {
    abilityDetail: PokemonAbilityDetail | null;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: Strictly lazy TanStack Query facade hook fetching GET /ability/{slug} only when an ability is selected
// Español: Hook fachada estrictamente diferido de TanStack Query que consulta GET /ability/{slug} solo al seleccionar una habilidad
export const useAbilityDetail = (
    abilitySlug: string | null | undefined,
    language: string = DEFAULT_ABILITY_DETAIL_LANGUAGE
): UseAbilityDetailReturn => {
    const normalizedSlug = abilitySlug?.trim().toLowerCase() ?? '';
    const normalizedLanguage = normalizeDetailLanguage(language);
    const isEnabled = normalizedSlug.length > 0;

    // English: On-demand query cached for 24h; stays completely disabled until a non-empty abilitySlug is provided
    // Español: Consulta bajo demanda cacheada 24h; permanece totalmente desactivada hasta recibir un abilitySlug no vacío
    const { data, isLoading, isError, error, refetch } = useQuery<
        PokemonAbilityDetail,
        Error
    >({
        queryKey: [
            ...queryKeys.pokemonDetail,
            ABILITY_DETAIL_QUERY_CACHE_SEGMENT,
            normalizedSlug,
            normalizedLanguage,
        ],
        queryFn: (): Promise<PokemonAbilityDetail> =>
            fetchAbilityDetail(normalizedSlug, normalizedLanguage),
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
        abilityDetail: isEnabled ? (data ?? null) : null,
        isLoading: isEnabled && isLoading,
        isError: isEnabled && isError,
        error: isEnabled ? (error ?? null) : null,
        refetch: handleRefetch,
    };
};
