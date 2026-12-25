import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { formatLocalizedDate, useTranslation } from '@/shared/i18n';
import type { NewsArticle, NewsTopicId } from '../types';
import { createNewsCardStyles } from './NewsCard.styles';

// English: Touch feedback opacity and default headline line clamp for reusable news cards
// Español: Opacidad táctil y límite de líneas por defecto para tarjetas reutilizables de noticias
const CARD_ACTIVE_OPACITY = 0.8;
const DEFAULT_HEADLINE_LINES = 3;

// English: Strictly typed literal i18n keys for the 8 article primary topic pills
// Español: Llaves literales estrictamente tipadas de i18n para las 8 píldoras de tema principal
const ARTICLE_TOPIC_KEYS: Readonly<Record<NewsTopicId, `news.topics.${NewsTopicId}`>> = {
  general: 'news.topics.general',
  tcg: 'news.topics.tcg',
  games: 'news.topics.games',
  anime: 'news.topics.anime',
  magazines: 'news.topics.magazines',
  deals: 'news.topics.deals',
  competitive: 'news.topics.competitive',
  other: 'news.topics.other',
};

// English: Supported surface presentation variants for NewsCard
// Español: Variantes de superficie soportadas para NewsCard
export type NewsCardVariant = 'card' | 'sheetItem';

// English: Strictly typed props for the unified presentational NewsCard component
// Español: Props estrictamente tipadas para el componente presentacional unificado NewsCard
export interface NewsCardProps {
  article: NewsArticle;
  onPress: (article: NewsArticle) => void;
  localeTag?: string;
  headlineLines?: number;
  variant?: NewsCardVariant;
  testID?: string;
}

// English: Reusable presentational news card displaying an inline primary topic pill beside the date
// Español: Tarjeta presentacional reutilizable de noticias con píldora discreta del tema junto a la fecha
const NewsCardComponent: React.FC<NewsCardProps> = ({
  article,
  onPress,
  localeTag,
  headlineLines = DEFAULT_HEADLINE_LINES,
  variant = 'card',
  testID,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createNewsCardStyles);
  const formattedDate = formatLocalizedDate(article.publishedAt, localeTag);
  const topicLabel = t(ARTICLE_TOPIC_KEYS[article.primaryTopic]);
  const topicColor = colors.newsTopics[article.primaryTopic];

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={() => onPress(article)}
      accessibilityRole="link"
      accessibilityLabel={`${topicLabel}. ${article.title}`}
      testID={testID}
      style={[
        styles.baseContainer,
        variant === 'card' ? styles.cardContainer : styles.sheetContainer,
      ]}
    >
      <View style={styles.textColumn}>
        <Text style={styles.headline} numberOfLines={headlineLines}>
          {article.title}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.topicBadge}>
            <View style={[styles.topicDot, { backgroundColor: topicColor }]} />
            <Text style={styles.topicText} numberOfLines={1}>{topicLabel}</Text>
          </View>
          <Text style={styles.dateText} numberOfLines={1}>{formattedDate}</Text>
        </View>
      </View>

      <View style={styles.thumbnailFrame}>
        <Image
          source={{ uri: article.thumbnailUrl }}
          recyclingKey={article.id}
          cachePolicy="memory-disk"
          style={styles.thumbnail}
          contentFit="contain"
        />
      </View>
    </TouchableOpacity>
  );
};

// English: Memoized export keeping news FlatLists smooth during scroll
// Español: Exportación memoizada que mantiene fluidas las listas de noticias durante el desplazamiento
export const NewsCard = React.memo(NewsCardComponent);
