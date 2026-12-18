import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { useEffectiveLocale } from '@/shared/i18n';
import { NEWS_STALE_TIME_MS, fetchPokemonNews } from '../services';
import type { NewsArticle } from '../types';

// English: Public return contract exposed by the Pokémon news facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de noticias Pokémon
export interface UsePokemonNewsReturn {
    articles: NewsArticle[];
    localeTag: string;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook sharing a locale-segmented RSS cache synced with effective app language
// Español: Hook fachada de TanStack Query que comparte una caché RSS segmentada y sincronizada con el idioma efectivo
export const usePokemonNews = (limit?: number): UsePokemonNewsReturn => {
    const effectiveLocale = useEffectiveLocale();

    const { data, isLoading, isError, error, refetch } = useQuery<
        NewsArticle[],
        Error
    >({
        queryKey: [...queryKeys.news, 'articles', effectiveLocale.cacheKey],
        queryFn: (): Promise<NewsArticle[]> => fetchPokemonNews(effectiveLocale),
        staleTime: NEWS_STALE_TIME_MS,
    });

    // English: Applies optional client-side slicing without duplicating remote RSS requests
    // Español: Aplica recorte opcional en cliente sin duplicar peticiones RSS remotas
    const articles = useMemo<NewsArticle[]>(() => {
        const allArticles = data ?? [];
        if (limit !== undefined && limit > 0) {
            return allArticles.slice(0, limit);
        }
        return allArticles;
    }, [data, limit]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        articles,
        localeTag: effectiveLocale.languageTag,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
