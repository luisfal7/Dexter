import { useCallback, useMemo, useState } from 'react';
import {
    countArticlesByTopic,
    filterArticlesByTopic,
    getVisibleNewsTopics,
} from '../services';
import type {
    NewsArticle,
    NewsTopicCounts,
    NewsTopicFilter,
} from '../types';

// English: Public return contract exposed by the news topic filter facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de filtrado temático de noticias
export interface UseNewsTopicFilterReturn {
    selectedTopic: NewsTopicFilter;
    filteredArticles: readonly NewsArticle[];
    topicCounts: NewsTopicCounts;
    visibleTopics: readonly NewsTopicFilter[];
    selectTopic: (topic: NewsTopicFilter) => void;
    resetFilter: () => void;
}

// English: Ephemeral facade hook providing zero-network O(N) topic filtering, live counts, and toggle-to-all UX
// Español: Hook fachada efímero que ofrece filtrado temático O(N) sin red, conteos reales y retorno a "all" al re-tocar
export const useNewsTopicFilter = (
    articles: readonly NewsArticle[]
): UseNewsTopicFilterReturn => {
    const [selectedTopic, setSelectedTopic] = useState<NewsTopicFilter>('all');

    // English: Computes exact per-topic counts across the current article batch
    // Español: Calcula conteos exactos por tema sobre el lote actual de artículos
    const topicCounts = useMemo<NewsTopicCounts>(() => {
        return countArticlesByTopic(articles);
    }, [articles]);

    // English: Exposes only populated topics while preserving an active chip if a refresh drops its count to 0
    // Español: Expone solo temas con artículos preservando el chip activo si tras refrescar su conteo cae a 0
    const visibleTopics = useMemo<readonly NewsTopicFilter[]>(() => {
        return getVisibleNewsTopics(topicCounts, selectedTopic);
    }, [topicCounts, selectedTopic]);

    // English: Filters preclassified articles without duplicating multi-topic entries in the "all" overview
    // Español: Filtra artículos preclasificados sin duplicar entradas multi-tema en la vista "all"
    const filteredArticles = useMemo<readonly NewsArticle[]>(() => {
        return filterArticlesByTopic(articles, selectedTopic);
    }, [articles, selectedTopic]);

    // English: Selects a topic or toggles back to "all" when tapping the currently active non-"all" chip
    // Español: Selecciona un tema o regresa a "all" al volver a tocar el chip activo distinto de "all"
    const selectTopic = useCallback((topic: NewsTopicFilter): void => {
        setSelectedTopic((current) =>
            topic !== 'all' && current === topic ? 'all' : topic
        );
    }, []);

    // English: Resets the active topic filter back to the "all" overview
    // Español: Restablece el filtro temático activo a la vista general "all"
    const resetFilter = useCallback((): void => {
        setSelectedTopic('all');
    }, []);

    return {
        selectedTopic,
        filteredArticles,
        topicCounts,
        visibleTopics,
        selectTopic,
        resetFilter,
    };
};
