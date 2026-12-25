import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CategoryCard } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ThemePreference } from '@/shared/types';
import { createHomeViewStyles } from './HomeView.styles';

// English: Touch feedback opacity and dynamic header icon glyphs for theme preference states
// Español: Opacidad de respuesta táctil y glifos dinámicos de cabecera para estados de tema
const CONTROL_ACTIVE_OPACITY = 0.7;
const THEME_HEADER_ICONS: Readonly<Record<ThemePreference, keyof typeof Ionicons.glyphMap>> = {
  system: 'contrast-outline',
  light: 'sunny-outline',
  dark: 'moon',
};

// English: Strictly typed props for the pure presentational HomeView dashboard
// Español: Props estrictamente tipadas para el dashboard presentacional puro HomeView
export interface HomeViewProps {
  activeLanguageBadge: string;
  themePreference: ThemePreference;
  compareCount: number;
  maxCompareSlots: number;
  onOpenThemeSelector: () => void;
  onOpenLanguageSelector: () => void;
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
  themeModal?: React.ReactNode;
  languageModal?: React.ReactNode;
}

// English: Pure presentational Home dashboard composing theme/language selectors, search, 3x2 grid, and news
// Español: Dashboard presentacional puro de inicio con selectores de tema/idioma, búsqueda, cuadrícula 3x2 y noticias
const HomeViewComponent: React.FC<HomeViewProps> = ({
  activeLanguageBadge, themePreference, compareCount, maxCompareSlots, onOpenThemeSelector,
  onOpenLanguageSelector, onOpenTypes, onOpenGenerations, onOpenFavorites, onOpenTopTier,
  onOpenItems, onOpenCompare, onOpenStatsJudge, onOpenPrivacyPolicy, searchBar, newsSheet,
  themeModal, languageModal,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createHomeViewStyles);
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
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.headerTopRow}>
            <Text style={styles.headerTitle} numberOfLines={1}>{t('home.title')}</Text>

            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.themeButton}
                activeOpacity={CONTROL_ACTIVE_OPACITY}
                onPress={onOpenThemeSelector}
                hitSlop={metrics.hitSlop}
                accessibilityRole="button"
                accessibilityLabel={t('theme.buttonLabel')}
              >
                <Ionicons name={THEME_HEADER_ICONS[themePreference]} size={metrics.icons.sm} color={colors.textInverse} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.languageButton}
                activeOpacity={CONTROL_ACTIVE_OPACITY}
                onPress={onOpenLanguageSelector}
                hitSlop={metrics.hitSlop}
                accessibilityRole="button"
                accessibilityLabel={t('language.buttonLabel')}
              >
                <Ionicons name="globe-outline" size={metrics.icons.sm} color={colors.textInverse} />
                <Text style={styles.languageButtonText}>{activeLanguageBadge}</Text>
              </TouchableOpacity>
            </View>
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
      {themeModal}
      {languageModal}
    </View>
  );
};

// English: Memoized export keeping dashboard layout stable across navigation and theme updates
// Español: Exportación memoizada que mantiene estable el layout del dashboard ante navegación y cambios de tema
export const HomeView = React.memo(HomeViewComponent);
