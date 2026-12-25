import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { useEffectiveLocale } from '@/shared/i18n';
import { NEWS_STALE_TIME_MS, fetchPokemonNews } from '../services';
import type { NewsArticle } from '../types';

// English: Versioned cache segment invalidating pre-Cycle 17 persisted articles lacking precomputed topics
// Español: Segmento de caché versionado que invalida artículos persistidos previos al Ciclo 17 sin temas precalculados
const NEWS_ARTICLES_CACHE_SEGMENT = 'articles-v2';

// English: Stable empty array fallback preventing unnecessary re-renders while news articles load
// Español: Arreglo vacío estable de respaldo que evita re-renderizados innecesarios durante la carga de noticias
const EMPTY_NEWS_ARTICLES: NewsArticle[] = [];

// English: Public return contract exposed by the Pokémon news facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de noticias Pokémon
export interface UsePokemonNewsReturn {
    articles: NewsArticle[];
    localeTag: string;
    isLoading: boolean;
    isRefetching: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: TanStack Query facade hook sharing a locale-segmented articles-v2 RSS cache synced with app language
// Español: Hook fachada de TanStack Query que comparte una caché RSS articles-v2 sincronizada con el idioma activo
export const usePokemonNews = (limit?: number): UsePokemonNewsReturn => {
    const effectiveLocale = useEffectiveLocale();

    const { data, isLoading, isRefetching, isError, error, refetch } = useQuery<
        NewsArticle[],
        Error
    >({
        queryKey: [
            ...queryKeys.news,
            NEWS_ARTICLES_CACHE_SEGMENT,
            effectiveLocale.cacheKey,
        ],
        queryFn: (): Promise<NewsArticle[]> => fetchPokemonNews(effectiveLocale),
        staleTime: NEWS_STALE_TIME_MS,
    });

    // English: Applies optional client-side slicing without duplicating remote RSS requests
    // Español: Aplica recorte opcional en cliente sin duplicar peticiones RSS remotas
    const articles = useMemo<NewsArticle[]>(() => {
        if (!data || data.length === 0) {
            return EMPTY_NEWS_ARTICLES;
        }
        if (limit !== undefined && limit > 0) {
            return data.slice(0, limit);
        }
        return data;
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
        isRefetching,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
    };
};
