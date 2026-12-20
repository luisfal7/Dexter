import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { normalizePokeApiLanguage, queryKeys } from '@/shared/api';
import { ITEMS_CATALOG_STALE_TIME_MS, fetchItemDetail } from '../services';
import type { ItemDetail } from '../types';

// English: Default language code used when no locale is provided to the item detail hook
// Español: Código de idioma predeterminado usado cuando no se proporciona locale al hook de detalle de objeto
const DEFAULT_ITEM_DETAIL_LANGUAGE = 'en';

// English: Versioned cache segment isolating v2 on-demand item detail payloads (including optional BerryProfile and colored TM/HM header)
// Español: Segmento de caché versionado que aísla respuestas v2 de detalle de objeto (incluyendo BerryProfile y cabecera MT/MO)
const ITEM_DETAIL_QUERY_CACHE_SEGMENT = 'item-detail-v2';

// English: Public return contract exposed by the on-demand item detail facade hook
// Español: Contrato de retorno público expuesto por el hook fachada bajo demanda de detalle de objeto
export interface UseItemDetailReturn {
    itemDetail: ItemDetail | null;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: Strictly lazy TanStack Query facade hook fetching GET /item/{slug} (and parallel /berry/{berryId} for berries)
// Español: Hook fachada estrictamente diferido de TanStack Query que consulta GET /item/{slug} (y /berry/{berryId} en paralelo)
export const useItemDetail = (
    itemSlug: string | null | undefined,
    language: string = DEFAULT_ITEM_DETAIL_LANGUAGE,
    berryId?: number | null
): UseItemDetailReturn => {
    const normalizedSlug = itemSlug?.trim().toLowerCase() ?? '';
    const normalizedLanguage = normalizePokeApiLanguage(language);
    const normalizedBerryId =
        typeof berryId === 'number' && Number.isFinite(berryId) && berryId > 0
            ? berryId
            : null;
    const isEnabled = normalizedSlug.length > 0;

    // English: On-demand query cached for 24h; stays completely disabled until a non-empty itemSlug is provided
    // Español: Consulta bajo demanda cacheada 24h; permanece totalmente desactivada hasta recibir un itemSlug no vacío
    const { data, isLoading, isError, error, refetch } = useQuery<ItemDetail, Error>({
        queryKey: [
            ...queryKeys.items,
            ITEM_DETAIL_QUERY_CACHE_SEGMENT,
            normalizedSlug,
            normalizedLanguage,
            normalizedBerryId,
        ],
        queryFn: (): Promise<ItemDetail> =>
            fetchItemDetail(normalizedSlug, normalizedLanguage, normalizedBerryId),
        enabled: isEnabled,
        staleTime: ITEMS_CATALOG_STALE_TIME_MS,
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
        itemDetail: isEnabled ? (data ?? null) : null,
        isLoading: isEnabled && isLoading,
        isError: isEnabled && isError,
        error: isEnabled ? (error ?? null) : null,
        refetch: handleRefetch,
    };
};
