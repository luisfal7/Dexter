import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  type ListRenderItemInfo,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { EmptyState, LoadingState, useOptionalTabBarVisibility } from '@/shared/components';
import { metrics, spacing, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonNews } from '../hooks';
import type { NewsArticle } from '../types';
import { NewsCard } from './NewsCard';
import { createNewsSheetStyles } from './PokemonNewsSheet.styles';

// English: Default article cap and sheet snap points coordinated with the floating tab bar
// Español: Límite predeterminado de artículos y puntos de anclaje coordinados con la barra flotante
const DEFAULT_SHEET_NEWS_LIMIT = 10;
const SHEET_SNAP_POINTS = ['30%', '90%'] as const;
const SHEET_HEADLINE_LINES = 2;
const VIEW_ALL_ACTIVE_OPACITY = 0.7;

// English: Strictly typed props for the shared PokemonNewsSheet bottom sheet component
// Español: Props estrictamente tipadas para el componente de hoja inferior PokemonNewsSheet
export interface PokemonNewsSheetProps {
  limit?: number;
  onViewAll?: () => void;
  onArticlePress?: (article: NewsArticle) => void;
}

// English: Expandable bottom sheet connected to cached news and UI-thread FloatingTabBar visibility
// Español: Hoja inferior expandible conectada a noticias cacheadas y visibilidad hilo-UI de FloatingTabBar
export const PokemonNewsSheet: React.FC<PokemonNewsSheetProps> = ({
  limit = DEFAULT_SHEET_NEWS_LIMIT,
  onViewAll,
  onArticlePress,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createNewsSheetStyles);
  const tabBarVisibility = useOptionalTabBarVisibility();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { articles, localeTag, isLoading } = usePokemonNews(limit);

  const snapPoints = useMemo<string[]>(() => [...SHEET_SNAP_POINTS], []);
  const bottomClearance = metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs);

  // English: Syncs discrete snap transitions and resets scroll-hide when collapsing back to 30%
  // Español: Sincroniza transiciones discretas de anclaje y reinicia scroll-hide al colapsar al 30%
  const handleSheetChange = useCallback(
    (index: number): void => {
      const expanded = index > 0;
      tabBarVisibility?.setSheetExpanded(expanded);
      if (!expanded) {
        tabBarVisibility?.resetScrollHide();
      }
    },
    [tabBarVisibility]
  );

  // English: Opens the selected article URL safely or delegates to an external handler
  // Español: Abre de forma segura la URL del artículo seleccionado o delega en un manejador externo
  const handleArticlePress = useCallback(
    (article: NewsArticle): void => {
      if (onArticlePress) {
        onArticlePress(article);
        return;
      }
      if (article.url.trim().length > 0) {
        void Linking.openURL(article.url);
      }
    },
    [onArticlePress]
  );

  // English: Navigates to the full news screen or invokes the provided callback
  // Español: Navega a la pantalla completa de noticias o invoca el callback proporcionado
  const handleViewAll = useCallback((): void => {
    if (onViewAll) {
      onViewAll();
      return;
    }
    router.push('/news');
  }, [onViewAll, router]);

  // English: Renders a single compact NewsCard row inside the bottom sheet list
  // Español: Renderiza una fila compacta NewsCard dentro de la lista de la hoja inferior
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<NewsArticle>) => (
      <NewsCard
        article={item}
        localeTag={localeTag}
        onPress={handleArticlePress}
        headlineLines={SHEET_HEADLINE_LINES}
        variant="sheetItem"
      />
    ),
    [handleArticlePress, localeTag]
  );

  // English: Extracts stable unique keys from adapted NewsArticle identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores de NewsArticle
  const keyExtractor = useCallback((item: NewsArticle): string => item.id, []);

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      animatedIndex={tabBarVisibility?.sheetExpandProgress}
      onChange={handleSheetChange}
      enablePanDownToClose={false}
      backgroundStyle={styles.sheetBackground}
      handleIndicatorStyle={styles.handleIndicator}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('news.title')}</Text>
          <TouchableOpacity
            activeOpacity={VIEW_ALL_ACTIVE_OPACITY}
            hitSlop={metrics.hitSlop}
            onPress={handleViewAll}
            accessibilityRole="button"
            accessibilityLabel={t('news.viewAll')}
          >
            <Text style={styles.viewAll}>{t('news.viewAll')}</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <LoadingState fullScreen={false} message={t('common.loading')} />
        ) : articles.length === 0 ? (
          <EmptyState iconName="newspaper-outline" title={t('news.empty')} />
        ) : (
          <BottomSheetFlatList
            data={articles}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            contentContainerStyle={[styles.listContent, { paddingBottom: bottomClearance }]}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </BottomSheet>
  );
};
