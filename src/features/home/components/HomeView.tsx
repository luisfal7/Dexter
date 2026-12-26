import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CategoryCard, useTabBarScroll } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { createHomeViewStyles } from './HomeView.styles';

// English: Touch feedback opacity for interactive Home utility and policy controls
// Español: Opacidad de respuesta táctil para los controles interactivos de utilidad y política en Home
const CONTROL_ACTIVE_OPACITY = 0.7;

// English: Strictly typed props for the pure presentational HomeView dashboard
// Español: Props estrictamente tipadas para el dashboard presentacional puro HomeView
export interface HomeViewProps {
  compareCount: number;
  maxCompareSlots: number;
  onOpenTypes: () => void;
  onOpenGenerations: () => void;
  onOpenFavorites: () => void;
  onOpenTopTier: () => void;
  onOpenItems: () => void;
  onOpenCompare: () => void;
  onOpenStatsJudge: () => void;
  onOpenPrivacyPolicy: () => void;
  searchBar: React.ReactNode;
  newsSheet: React.ReactNode;
}

// English: Pure presentational Home dashboard composing hero title, search, 3x2 grid, IV Check, and news
// Español: Dashboard presentacional puro de inicio con título hero, búsqueda, cuadrícula 3x2, IV Check y noticias
const HomeViewComponent: React.FC<HomeViewProps> = ({
  compareCount, maxCompareSlots, onOpenTypes, onOpenGenerations, onOpenFavorites,
  onOpenTopTier, onOpenItems, onOpenCompare, onOpenStatsJudge, onOpenPrivacyPolicy,
  searchBar, newsSheet,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createHomeViewStyles);
  const { onScroll, scrollEventThrottle } = useTabBarScroll();
  const compareBadgeText =
    compareCount > 0 ? t('compare.slotsCount', { count: compareCount, max: maxCompareSlots }) : undefined;
  const compareA11yLabel =
    compareCount > 0 ? t('home.compareSelectedA11y', { count: compareCount, max: maxCompareSlots }) : undefined;

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor={colors.transparent} translucent />

      {/* English: Curved brand header background with decorative Pokéball circle */}
      {/* Español: Fondo curvo de cabecera de marca con círculo decorativo de Pokéball */}
      <View style={styles.backgroundContainer} pointerEvents="none">
        <View style={styles.heroCurve} />
        <View style={styles.pokeballDecoration} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
        >
          <View style={styles.headerTopRow}>
            <Text style={styles.headerTitle} numberOfLines={1}>{t('home.title')}</Text>
          </View>

          <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
          <View style={styles.searchBarSlot}>{searchBar}</View>

          <View style={styles.categoriesGrid}>
            <View style={styles.row}>
              <CategoryCard title={t('home.categories.types')} color={colors.categories.types} style={styles.leftCard} onPress={onOpenTypes} />
              <CategoryCard title={t('home.categories.generations')} color={colors.categories.generations} style={styles.rightCard} onPress={onOpenGenerations} />
            </View>
            <View style={styles.row}>
              <CategoryCard title={t('home.categories.favorites')} color={colors.categories.favorites} iconName="heart" style={styles.leftCard} onPress={onOpenFavorites} />
              <CategoryCard title={t('home.categories.topTier')} color={colors.categories.topTier} iconName="trophy" style={styles.rightCard} onPress={onOpenTopTier} />
            </View>
            <View style={styles.row}>
              <CategoryCard title={t('home.categories.items')} color={colors.categories.items} iconName="bag-handle" style={styles.leftCard} onPress={onOpenItems} />
              <CategoryCard title={t('home.categories.compare')} color={colors.categories.compare} iconName="git-compare" badgeText={compareBadgeText} accessibilityLabel={compareA11yLabel} style={styles.rightCard} onPress={onOpenCompare} />
            </View>

            <TouchableOpacity
              style={styles.utilityCard}
              activeOpacity={CONTROL_ACTIVE_OPACITY}
              onPress={onOpenStatsJudge}
              accessibilityRole="button"
              accessibilityLabel={`${t('home.categories.statsJudge')}. ${t('home.statsJudgeSubtitle')}`}
            >
              <View style={styles.utilityIconBox}>
                <Ionicons name="shield-checkmark" size={metrics.icons.md} color={colors.textInverse} />
              </View>
              <View style={styles.utilityTextGroup}>
                <Text style={styles.utilityTitle} numberOfLines={1}>{t('home.categories.statsJudge')}</Text>
                <Text style={styles.utilitySubtitle} numberOfLines={1}>{t('home.statsJudgeSubtitle')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={metrics.icons.md} color={colors.textInverse} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.policyButton}
            activeOpacity={CONTROL_ACTIVE_OPACITY}
            onPress={onOpenPrivacyPolicy}
            accessibilityRole="button"
            accessibilityLabel={t('home.privacyPolicy')}
          >
            <Text style={styles.policyText}>{t('home.privacyPolicy')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      {newsSheet}
    </View>
  );
};

// English: Memoized export keeping dashboard layout stable across navigation and theme updates
// Español: Exportación memoizada que mantiene estable el layout del dashboard ante navegación y cambios de tema
export const HomeView = React.memo(HomeViewComponent);
