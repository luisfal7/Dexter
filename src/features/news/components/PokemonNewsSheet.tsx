import React, { useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  type ListRenderItemInfo,
} from 'react-native';
import { useRouter } from 'expo-router';
import BottomSheet, { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { EmptyState, LoadingState } from '@/shared/components';
import {
  metrics,
  spacing,
  typography,
  useThemedStyles,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonNews } from '../hooks';
import type { NewsArticle } from '../types';
import { NewsCard } from './NewsCard';

// English: Default article cap and sheet geometry constants for the home news bottom sheet
// Español: Límite predeterminado de artículos y constantes de geometría para la hoja inferior de noticias
const DEFAULT_SHEET_NEWS_LIMIT = 10;
const SHEET_SNAP_POINTS = ['25%', '90%'] as const;
const SHEET_BORDER_RADIUS = 30;
const SHEET_HEADLINE_LINES = 2;
const VIEW_ALL_ACTIVE_OPACITY = 0.7;

// English: Strictly typed props for the shared PokemonNewsSheet bottom sheet component
// Español: Props estrictamente tipadas para el componente de hoja inferior PokemonNewsSheet
export interface PokemonNewsSheetProps {
  limit?: number;
  onViewAll?: () => void;
  onArticlePress?: (article: NewsArticle) => void;
}

// English: Builds reactive styles for PokemonNewsSheet adapting surface and elevation borders to dark mode
// Español: Construye estilos reactivos para PokemonNewsSheet adaptando superficie y bordes al modo oscuro
const createNewsSheetStyles = (colors: ColorPalette, _isDark: boolean, shadows: ShadowPalette) =>
  StyleSheet.create({
    sheetBackground: {
      backgroundColor: colors.surface,
      borderRadius: SHEET_BORDER_RADIUS,
      ...shadows.xl,
    },
    handleIndicator: { backgroundColor: colors.textSubtle },
    container: { flex: 1, paddingHorizontal: metrics.screenHorizontalPadding },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.base,
    },
    title: { ...typography.sectionTitle, color: colors.textPrimary },
    viewAll: { ...typography.bodyBold, color: colors.tertiary },
    listContent: { paddingBottom: spacing.lg },
  });

// English: Expandable bottom sheet connected to the cached usePokemonNews facade hook
// Español: Hoja inferior expandible conectada al hook fachada cacheado usePokemonNews
export const PokemonNewsSheet: React.FC<PokemonNewsSheetProps> = ({
  limit = DEFAULT_SHEET_NEWS_LIMIT,
  onViewAll,
  onArticlePress,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const styles = useThemedStyles(createNewsSheetStyles);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { articles, localeTag, isLoading } = usePokemonNews(limit);

  const snapPoints = useMemo<string[]>(() => [...SHEET_SNAP_POINTS], []);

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
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </BottomSheet>
  );
};
