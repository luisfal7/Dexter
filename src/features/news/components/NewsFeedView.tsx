import React, { useCallback, useEffect, useRef } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, type ListRenderItemInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingState, ScreenHeader, useTabBarScroll } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { NewsArticle, NewsTopicCounts, NewsTopicFilter } from '../types';
import { NewsCard } from './NewsCard';
import { createNewsFeedViewStyles } from './NewsFeedView.styles';
import { NewsTopicFilterBar } from './NewsTopicFilterBar';

// English: Touch feedback opacity and safe-area edge list for floating tab bar clearance
// Español: Opacidad táctil y lista de bordes seguros para el margen inferior de la barra flotante
const BUTTON_ACTIVE_OPACITY = 0.75;
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed literal i18n keys for empty filtered topic headlines
// Español: Llaves literales estrictamente tipadas de i18n para títulos vacíos de tema filtrado
const TOPIC_LABEL_KEYS: Readonly<Record<NewsTopicFilter, `news.topics.${NewsTopicFilter}`>> = {
  all: 'news.topics.all', general: 'news.topics.general', tcg: 'news.topics.tcg',
  games: 'news.topics.games', anime: 'news.topics.anime', magazines: 'news.topics.magazines',
  deals: 'news.topics.deals', competitive: 'news.topics.competitive', other: 'news.topics.other',
};

// English: Strictly typed props for the pure presentational NewsFeedView component
// Español: Props estrictamente tipadas para el componente presentacional puro NewsFeedView
export interface NewsFeedViewProps {
  articles: readonly NewsArticle[];
  totalArticlesCount: number;
  selectedTopic: NewsTopicFilter;
  visibleTopics: readonly NewsTopicFilter[];
  topicCounts: NewsTopicCounts;
  isLoading: boolean;
  isRefetching: boolean;
  isError: boolean;
  localeTag?: string;
  onSelectTopic: (topic: NewsTopicFilter) => void;
  onResetFilter: () => void;
  onRefresh: () => void;
  onRetry: () => void;
  onArticlePress: (article: NewsArticle) => void;
  onBack: () => void;
}

// English: Pure presentational full-screen news list with topic chips, smooth scroll-to-top, and pull-to-refresh
// Español: Lista presentacional pura de noticias con chips temáticos, scroll al inicio y pull-to-refresh
const NewsFeedViewComponent: React.FC<NewsFeedViewProps> = ({
  articles, totalArticlesCount, selectedTopic, visibleTopics, topicCounts,
  isLoading, isRefetching, isError, localeTag, onSelectTopic, onResetFilter,
  onRefresh, onRetry, onArticlePress, onBack,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createNewsFeedViewStyles);
  const { onScroll, scrollEventThrottle, bottomClearance, resetTabBar } = useTabBarScroll();
  const listRef = useRef<FlatList<NewsArticle>>(null);
  const previousTopicRef = useRef<NewsTopicFilter>(selectedTopic);

  // English: Restores tab bar visibility and smoothly scrolls back to top when the topic filter changes
  // Español: Restaura la visibilidad del Tab Bar y vuelve al inicio cuando cambia el tema activo
  useEffect(() => {
    if (previousTopicRef.current !== selectedTopic) {
      previousTopicRef.current = selectedTopic;
      resetTabBar();
      if (articles.length > 0) {
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
      }
    }
  }, [articles.length, resetTabBar, selectedTopic]);

  // English: Renders a reusable NewsCard item inside the vertical feed
  // Español: Renderiza una tarjeta reutilizable NewsCard dentro del feed vertical
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<NewsArticle>) => (
      <NewsCard article={item} localeTag={localeTag} onPress={onArticlePress} variant="card" />
    ),
    [localeTag, onArticlePress]
  );

  // English: Extracts stable unique keys from NewsArticle identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores de NewsArticle
  const keyExtractor = useCallback((item: NewsArticle): string => item.id, []);

  const showTopicBar = !isLoading && !(isError && totalArticlesCount === 0) && visibleTopics.length > 0;
  const selectedTopicLabel = t(TOPIC_LABEL_KEYS[selectedTopic]);

  return (
    <SafeAreaView style={styles.container} edges={TAB_SAFE_AREA_EDGES}>
      <ScreenHeader title={t('news.title')} onBack={onBack} backAccessibilityLabel={t('common.back')} />

      {showTopicBar ? (
        <NewsTopicFilterBar
          visibleTopics={visibleTopics}
          selectedTopic={selectedTopic}
          topicCounts={topicCounts}
          onSelectTopic={onSelectTopic}
        />
      ) : null}

      {isLoading && totalArticlesCount === 0 ? (
        <LoadingState message={t('common.loading')} />
      ) : isError && totalArticlesCount === 0 ? (
        <EmptyState
          iconName="alert-circle-outline"
          iconSize={metrics.icons.xl}
          title={t('news.error')}
          action={
            <TouchableOpacity style={styles.actionButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onRetry} accessibilityRole="button" accessibilityLabel={t('common.retry')}>
              <Text style={styles.actionButtonText}>{t('common.retry')}</Text>
            </TouchableOpacity>
          }
        />
      ) : articles.length === 0 && selectedTopic !== 'all' ? (
        <EmptyState
          iconName="filter-outline"
          iconSize={metrics.icons.xl}
          title={t('news.filters.emptyTitle', { topic: selectedTopicLabel })}
          description={t('news.filters.emptySubtitle')}
          action={
            <TouchableOpacity style={styles.actionButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onResetFilter} accessibilityRole="button" accessibilityLabel={t('news.filters.resetAction')}>
              <Text style={styles.actionButtonText}>{t('news.filters.resetAction')}</Text>
            </TouchableOpacity>
          }
        />
      ) : articles.length === 0 ? (
        <EmptyState iconName="newspaper-outline" title={t('news.empty')} />
      ) : (
        <FlatList
          ref={listRef}
          data={articles}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomClearance }]}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
              progressBackgroundColor={colors.surface}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export keeping full-screen news scrolling efficient
// Español: Exportación memoizada que mantiene eficiente el desplazamiento de la pantalla de noticias
export const NewsFeedView = React.memo(NewsFeedViewComponent);
