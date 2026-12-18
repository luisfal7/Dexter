import React, { useCallback } from 'react';
import { Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { usePokemonNews } from '../hooks';
import type { NewsArticle } from '../types';
import { NewsFeedView } from './NewsFeedView';

// English: Container connecting the cached usePokemonNews facade hook with NewsFeedView
// Español: Contenedor que conecta el hook fachada cacheado usePokemonNews con NewsFeedView
export const NewsListContainer: React.FC = () => {
  const router = useRouter();
  const { articles, localeTag, isLoading } = usePokemonNews();

  // English: Opens an external news article link safely after validating its URL
  // Español: Abre un enlace externo de noticia de forma segura tras validar su URL
  const handleArticlePress = useCallback((article: NewsArticle): void => {
    if (article.url.trim().length > 0) {
      void Linking.openURL(article.url);
    }
  }, []);

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  return (
    <NewsFeedView
      articles={articles}
      isLoading={isLoading}
      localeTag={localeTag}
      onArticlePress={handleArticlePress}
      onBack={handleBack}
    />
  );
};
