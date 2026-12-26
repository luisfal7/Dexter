import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTabBarScroll } from '@/shared/components';
import { spacing, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { FavoritePokemon } from '@/shared/types';
import { HomeFavoritesCarousel } from './HomeFavoritesCarousel';
import { HomeQuickAccessBar } from './HomeQuickAccessBar';
import { createHomeViewStyles } from './HomeView.styles';

// English: Strictly typed props for the redesigned pure presentational HomeView dashboard
// Español: Props estrictamente tipadas para el dashboard presentacional puro rediseñado HomeView
export interface HomeViewProps {
  compareCount: number;
  maxCompareSlots: number;
  favorites: readonly FavoritePokemon[];
  favoritesCount: number;
  onOpenTypes: () => void;
  onOpenGenerations: () => void;
  onOpenTopTier: () => void;
  onOpenItems: () => void;
  onOpenCompare: () => void;
  onOpenStatsJudge: () => void;
  onOpenFavorites: () => void;
  onSelectFavorite: (pokemon: FavoritePokemon) => void;
  onLongPressFavorite: (pokemon: FavoritePokemon) => void;
  onExplorePokedex: () => void;
  searchBar: React.ReactNode;
  newsSheet: React.ReactNode;
}

// English: Pure presentational Home dashboard with curved hero, floating search, 6 quick-access cards, and favorites
// Español: Dashboard presentacional de Home con cabecera curva, buscador flotante, 6 accesos y favoritos
const HomeViewComponent: React.FC<HomeViewProps> = ({
  compareCount,
  maxCompareSlots,
  favorites,
  favoritesCount,
  onOpenTypes,
  onOpenGenerations,
  onOpenTopTier,
  onOpenItems,
  onOpenCompare,
  onOpenStatsJudge,
  onOpenFavorites,
  onSelectFavorite,
  onLongPressFavorite,
  onExplorePokedex,
  searchBar,
  newsSheet,
}) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(createHomeViewStyles);
  const { onScroll, scrollEventThrottle } = useTabBarScroll();
  const heroPaddingTop = insets.top + spacing.base;

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor={colors.transparent} translucent />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
      >
        {/* English: Curved hero band with unclipped search bar shadow straddling the bottom curve */}
        {/* Español: Banda hero curva con sombra del buscador sin recorte sobre el borde inferior curvo */}
        <View style={styles.heroBand}>
          <View style={styles.heroCurveLayer} pointerEvents="none">
            <View style={styles.pokeballDecoration} />
          </View>

          <View style={[styles.heroContent, { paddingTop: heroPaddingTop }]}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {t('home.title')}
            </Text>
            <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
          </View>

          <View style={styles.searchBarSlot}>{searchBar}</View>
        </View>

        <HomeQuickAccessBar
          compareCount={compareCount}
          maxCompareSlots={maxCompareSlots}
          onOpenTypes={onOpenTypes}
          onOpenGenerations={onOpenGenerations}
          onOpenTopTier={onOpenTopTier}
          onOpenItems={onOpenItems}
          onOpenCompare={onOpenCompare}
          onOpenStatsJudge={onOpenStatsJudge}
        />

        <HomeFavoritesCarousel
          favorites={favorites}
          totalCount={favoritesCount}
          onSeeAll={onOpenFavorites}
          onSelectPokemon={onSelectFavorite}
          onLongPressPokemon={onLongPressFavorite}
          onExplorePokedex={onExplorePokedex}
        />
      </ScrollView>

      {newsSheet}
    </View>
  );
};

// English: Memoized export keeping redesigned Home layout stable across theme and store updates
// Español: Exportación memoizada que mantiene estable el Home rediseñado ante cambios de tema y estado
export const HomeView = React.memo(HomeViewComponent);
