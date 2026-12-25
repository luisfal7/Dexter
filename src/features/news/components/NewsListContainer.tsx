import React, { useCallback } from 'react';
import { Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useNewsTopicFilter, usePokemonNews } from '../hooks';
import type { NewsArticle } from '../types';
import { NewsFeedView } from './NewsFeedView';

// English: Container connecting cached usePokemonNews and ephemeral useNewsTopicFilter with NewsFeedView
// Español: Contenedor que conecta usePokemonNews cacheado y useNewsTopicFilter efímero con NewsFeedView
export const NewsListContainer: React.FC = () => {
  const router = useRouter();
  const { articles, localeTag, isLoading, isRefetching, isError, refetch } = usePokemonNews();
  const {
    selectedTopic,
    filteredArticles,
    topicCounts,
    visibleTopics,
    selectTopic,
    resetFilter,
  } = useNewsTopicFilter(articles);

  // English: Opens an external news article link safely after validating its URL
  // Español: Abre un enlace externo de noticia de forma segura tras validar su URL
  const handleArticlePress = useCallback((article: NewsArticle): void => {
    if (article.url.trim().length > 0) {
      void Linking.openURL(article.url);
    }
  }, []);

  // English: Refreshes or retries the localized news RSS feed while keeping the active topic filter intact
  // Español: Actualiza o reintenta el feed RSS localizado conservando intacto el filtro temático activo
  const handleRefresh = useCallback((): void => {
    void refetch();
  }, [refetch]);

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  return (
    <NewsFeedView
      articles={filteredArticles}
      totalArticlesCount={articles.length}
      selectedTopic={selectedTopic}
      visibleTopics={visibleTopics}
      topicCounts={topicCounts}
      isLoading={isLoading}
      isRefetching={isRefetching}
      isError={isError}
      localeTag={localeTag}
      onSelectTopic={selectTopic}
      onResetFilter={resetFilter}
      onRefresh={handleRefresh}
      onRetry={handleRefresh}
      onArticlePress={handleArticlePress}
      onBack={handleBack}
    />
  );
};
