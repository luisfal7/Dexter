import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles, type HomeQuickAccessKey } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { createHomeQuickAccessBarStyles } from './HomeQuickAccessBar.styles';

// English: Touch feedback opacity and minimum label scale ensuring crisp fit across all 10 languages
// Español: Opacidad táctil y escala mínima de etiqueta asegurando ajuste limpio en los 10 idiomas
const CARD_ACTIVE_OPACITY = 0.78;
const MIN_LABEL_FONT_SCALE = 0.85;

// English: Strictly typed descriptor for each of the 6 compact Home quick-access destinations
// Español: Descriptor estrictamente tipado para cada uno de los 6 accesos compactos de Home
interface QuickAccessItemConfig {
  readonly key: HomeQuickAccessKey;
  readonly labelKey: `home.categories.${HomeQuickAccessKey}`;
  readonly iconName: keyof typeof Ionicons.glyphMap;
}

const QUICK_ACCESS_ITEMS: readonly QuickAccessItemConfig[] = [
  { key: 'types', labelKey: 'home.categories.types', iconName: 'leaf' },
  { key: 'generations', labelKey: 'home.categories.generations', iconName: 'globe-outline' },
  { key: 'topTier', labelKey: 'home.categories.topTier', iconName: 'trophy' },
  { key: 'items', labelKey: 'home.categories.items', iconName: 'bag-handle' },
  { key: 'compare', labelKey: 'home.categories.compare', iconName: 'git-compare' },
  { key: 'statsJudge', labelKey: 'home.categories.statsJudge', iconName: 'shield-checkmark' },
] as const;

// English: Strictly typed props for the private HomeQuickAccessBar horizontal strip
// Español: Props estrictamente tipadas para la fila horizontal privada HomeQuickAccessBar
export interface HomeQuickAccessBarProps {
  compareCount: number;
  maxCompareSlots: number;
  onOpenTypes: () => void;
  onOpenGenerations: () => void;
  onOpenTopTier: () => void;
  onOpenItems: () => void;
  onOpenCompare: () => void;
  onOpenStatsJudge: () => void;
}

// English: Horizontally scrollable strip of 6 compact tinted quick-access cards (~3.6 visible on 360dp)
// Español: Fila horizontal desplazable de 6 tarjetas compactas tintadas (~3.6 visibles en 360dp)
const HomeQuickAccessBarComponent: React.FC<HomeQuickAccessBarProps> = ({
  compareCount,
  maxCompareSlots,
  onOpenTypes,
  onOpenGenerations,
  onOpenTopTier,
  onOpenItems,
  onOpenCompare,
  onOpenStatsJudge,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createHomeQuickAccessBarStyles);

  const pressHandlers: Readonly<Record<HomeQuickAccessKey, () => void>> = {
    types: onOpenTypes,
    generations: onOpenGenerations,
    topTier: onOpenTopTier,
    items: onOpenItems,
    compare: onOpenCompare,
    statsJudge: onOpenStatsJudge,
  };

  return (
    <ScrollView
      horizontal
      style={styles.scrollView}
      contentContainerStyle={styles.contentContainer}
      showsHorizontalScrollIndicator={false}
    >
      {QUICK_ACCESS_ITEMS.map((item) => {
        const token = colors.quickAccess[item.key];
        const label = t(item.labelKey);
        const showCompareBadge = item.key === 'compare' && compareCount > 0;
        const accessibilityLabel =
          showCompareBadge
            ? t('home.compareSelectedA11y', { count: compareCount, max: maxCompareSlots })
            : label;
        const accessibilityHint =
          item.key === 'statsJudge' ? t('home.statsJudgeSubtitle') : undefined;

        return (
          <TouchableOpacity
            key={item.key}
            activeOpacity={CARD_ACTIVE_OPACITY}
            onPress={pressHandlers[item.key]}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={accessibilityHint}
            style={[
              styles.card,
              { backgroundColor: token.bg, borderColor: token.border },
            ]}
          >
            {showCompareBadge ? (
              <View style={styles.compareBadge}>
                <Text style={styles.compareBadgeText}>{compareCount}</Text>
              </View>
            ) : null}

            <Ionicons name={item.iconName} size={metrics.icons.lg} color={token.accent} />

            <Text
              style={[styles.label, { color: token.accent }]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={MIN_LABEL_FONT_SCALE}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

// English: Memoized export keeping horizontal quick-access strip stable during Home scroll
// Español: Exportación memoizada que mantiene estable la fila de accesos rápidos al hacer scroll en Home
export const HomeQuickAccessBar = React.memo(HomeQuickAccessBarComponent);
