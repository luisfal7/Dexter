import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import {
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';
import type { NewsArticle } from '../types';

// English: Named layout constants for reusable news cards
// Español: Constantes nombradas de diseño para tarjetas reutilizables de noticias
const CARD_ACTIVE_OPACITY = 0.8;
const THUMBNAIL_CONTAINER_WIDTH = 60;
const THUMBNAIL_CONTAINER_HEIGHT = 40;
const THUMBNAIL_IMAGE_SIZE = 30;
const THUMBNAIL_IMAGE_OPACITY = 0.5;
const SHEET_DIVIDER_HEIGHT = 1;
const DEFAULT_HEADLINE_LINES = 3;

// English: Supported surface presentation variants for NewsCard
// Español: Variantes de superficie soportadas para NewsCard
export type NewsCardVariant = 'card' | 'sheetItem';

// English: Strictly typed props for the unified presentational NewsCard component
// Español: Props estrictamente tipadas para el componente presentacional unificado NewsCard
export interface NewsCardProps {
  article: NewsArticle;
  onPress: (article: NewsArticle) => void;
  headlineLines?: number;
  variant?: NewsCardVariant;
  testID?: string;
}

// English: Safely formats an ISO or RSS publication date string for display
// Español: Formatea de forma segura una fecha de publicación ISO o RSS para su visualización
const formatPublishedDate = (publishedAt: string): string => {
  const parsed = new Date(publishedAt);
  if (Number.isNaN(parsed.getTime())) {
    return publishedAt;
  }
  return parsed.toDateString();
};

// English: Reusable presentational news card eliminating duplication between sheet and list views
// Español: Tarjeta presentacional reutilizable de noticias que elimina la duplicación entre hoja y lista
const NewsCardComponent: React.FC<NewsCardProps> = ({
  article,
  onPress,
  headlineLines = DEFAULT_HEADLINE_LINES,
  variant = 'card',
  testID,
}) => {
  const formattedDate = formatPublishedDate(article.publishedAt);

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={() => onPress(article)}
      accessibilityRole="link"
      accessibilityLabel={article.title}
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
        <Text style={styles.dateText} numberOfLines={1}>
          {formattedDate}
        </Text>
      </View>

      <View style={styles.thumbnailFrame}>
        <Image
          source={{ uri: article.thumbnailUrl }}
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

const styles = StyleSheet.create({
  baseContainer: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardContainer: {
    marginBottom: spacing.base,
    ...shadows.md,
  },
  sheetContainer: {
    marginBottom: spacing.sm,
    borderBottomWidth: SHEET_DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
  },
  textColumn: {
    flex: 1,
    paddingRight: spacing.md,
  },
  headline: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  dateText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  thumbnailFrame: {
    width: THUMBNAIL_CONTAINER_WIDTH,
    height: THUMBNAIL_CONTAINER_HEIGHT,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnail: {
    width: THUMBNAIL_IMAGE_SIZE,
    height: THUMBNAIL_IMAGE_SIZE,
    opacity: THUMBNAIL_IMAGE_OPACITY,
  },
});
