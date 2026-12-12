import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api';
import { NEWS_STALE_TIME_MS, fetchPokemonNews } from '../services';
import type { NewsArticle } from '../types';

// English: Legacy article shape retained temporarily until legacy PokemonNews.tsx is retired in UI-08
// Español: Forma heredada de noticia retenida temporalmente hasta retirar el legacy PokemonNews.tsx en UI-08
/** @deprecated Use NewsArticle from '@/features/news/types' instead. */
export interface NewsItem {
    title: string;
    published: string;
    links: { url: string }[];
}

// English: Public return contract exposed by the Pokémon news facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de noticias Pokémon
export interface UsePokemonNewsReturn {
    articles: NewsArticle[];
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
    // English: Deprecated aliases preserving compile-time compatibility with legacy PokemonNews.tsx
    // Español: Alias deprecados que preservan compatibilidad de compilación con el legacy PokemonNews.tsx
    /** @deprecated Use `articles` instead. */
    news: NewsItem[];
    /** @deprecated Use `isLoading` instead. */
    loading: boolean;
}

// English: TanStack Query facade hook sharing one cached RSS feed across BottomSheet and NewsList views
// Español: Hook fachada de TanStack Query que comparte una sola caché RSS entre las vistas BottomSheet y NewsList
export const usePokemonNews = (limit?: number): UsePokemonNewsReturn => {
    const { data, isLoading, isError, error, refetch } = useQuery<
        NewsArticle[],
        Error
    >({
        queryKey: [...queryKeys.news, 'articles'],
        queryFn: fetchPokemonNews,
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

    // English: Temporary legacy projection for PokemonNews.tsx until UI-06/UI-08 completes migration
    // Español: Proyección temporal heredada para PokemonNews.tsx hasta que UI-06/UI-08 complete la migración
    const legacyNews = useMemo<NewsItem[]>(() => {
        return articles.map((article) => ({
            title: article.title,
            published: article.publishedAt,
            links: [{ url: article.url }],
        }));
    }, [articles]);

    // English: Stable wrapper shielding UI consumers from TanStack Query observer return types
    // Español: Envoltorio estable que aísla a los consumidores de UI de los tipos internos de TanStack Query
    const handleRefetch = useCallback(async (): Promise<void> => {
        await refetch();
    }, [refetch]);

    return {
        articles,
        isLoading,
        isError,
        error: error ?? null,
        refetch: handleRefetch,
        news: legacyNews,
        loading: isLoading,
    };
};
