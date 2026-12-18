import React, { useCallback } from 'react';
import {
  StyleSheet,
  FlatList,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingState, ScreenHeader } from '@/shared/components';
import { colors, metrics, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { NewsArticle } from '../types';
import { NewsCard } from './NewsCard';

// English: Strictly typed props for the pure presentational NewsFeedView component
// Español: Props estrictamente tipadas para el componente presentacional puro NewsFeedView
export interface NewsFeedViewProps {
  articles: readonly NewsArticle[];
  isLoading: boolean;
  localeTag?: string;
  onArticlePress: (article: NewsArticle) => void;
  onBack: () => void;
}

// English: Pure presentational full-screen news list consuming adapted NewsArticle entries
// Español: Lista presentacional pura de noticias a pantalla completa que consume entradas NewsArticle adaptadas
const NewsFeedViewComponent: React.FC<NewsFeedViewProps> = ({
  articles,
  isLoading,
  localeTag,
  onArticlePress,
  onBack,
}) => {
  const { t } = useTranslation();

  // English: Renders a reusable NewsCard item inside the vertical feed
  // Español: Renderiza una tarjeta reutilizable NewsCard dentro del feed vertical
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<NewsArticle>) => (
      <NewsCard
        article={item}
        localeTag={localeTag}
        onPress={onArticlePress}
        variant="card"
      />
    ),
    [localeTag, onArticlePress]
  );

  // English: Extracts stable unique keys from NewsArticle identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores de NewsArticle
  const keyExtractor = useCallback(
    (item: NewsArticle): string => item.id,
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={t('news.title')}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
      />

      {isLoading ? (
        <LoadingState message={t('common.loading')} />
      ) : articles.length === 0 ? (
        <EmptyState iconName="newspaper-outline" title={t('news.empty')} />
      ) : (
        <FlatList
          data={articles}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export keeping full-screen news scrolling efficient
// Español: Exportación memoizada que mantiene eficiente el desplazamiento de la pantalla de noticias
export const NewsFeedView = React.memo(NewsFeedViewComponent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
  },
  listContent: {
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingVertical: spacing.base,
  },
});
