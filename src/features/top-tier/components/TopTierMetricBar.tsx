import React, { useCallback, useEffect, useRef } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerLightImpact } from '@/shared/platform';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { ORDERED_TOP_TIER_METRICS, type TopTierStatMetric } from '../types';
import { createTopTierMetricBarStyles } from './TopTierMetricBar.styles';

// English: Touch feedback, star icon size, and smooth horizontal auto-scroll offset constants
// Español: Constantes de opacidad táctil, tamaño de ícono estrella y desplazamiento automático horizontal
const CHIP_ACTIVE_OPACITY = 0.78;
const STAR_ICON_SIZE = 12;
const AUTO_SCROLL_LEFT_OFFSET = 24;

// English: Strictly typed literal i18n keys for the 7 stat chips (shared with TopTierView subtitle)
// Español: Llaves literales de i18n estrictamente tipadas para los 7 chips (compartidas con el subtítulo)
export const TOP_TIER_METRIC_LABEL_KEYS = {
  total: 'topTier.metrics.total',
  hp: 'pokemonDetail.stats.hp',
  attack: 'pokemonDetail.stats.attack',
  defense: 'pokemonDetail.stats.defense',
  spAtk: 'pokemonDetail.stats.specialAttack',
  spDef: 'pokemonDetail.stats.specialDefense',
  speed: 'pokemonDetail.stats.speed',
} as const satisfies Readonly<Record<TopTierStatMetric, string>>;

// English: Strictly typed props for the private TopTierMetricBar selector strip
// Español: Props estrictamente tipadas para la barra selectora privada TopTierMetricBar
export interface TopTierMetricBarProps {
  selectedMetric: TopTierStatMetric;
  onSelectMetric: (metric: TopTierStatMetric) => void;
}

// English: Single-row horizontally scrollable selector for the 7 Top Tier ranking metrics
// Español: Selector horizontal desplazable de una fila para las 7 métricas de ranking Top Tier
const TopTierMetricBarComponent: React.FC<TopTierMetricBarProps> = ({
  selectedMetric,
  onSelectMetric,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createTopTierMetricBarStyles);
  const scrollRef = useRef<ScrollView>(null);
  const chipOffsetsRef = useRef<Partial<Record<TopTierStatMetric, number>>>({});

  // English: Smoothly scrolls the active metric chip into view when selection changes
  // Español: Desplaza suavemente el chip de la métrica activa a la vista cuando cambia la selección
  useEffect(() => {
    const chipX = chipOffsetsRef.current[selectedMetric];
    if (chipX !== undefined) {
      scrollRef.current?.scrollTo({
        x: Math.max(0, chipX - AUTO_SCROLL_LEFT_OFFSET),
        animated: true,
      });
    }
  }, [selectedMetric]);

  const handleChipLayout = useCallback(
    (metric: TopTierStatMetric, event: LayoutChangeEvent): void => {
      chipOffsetsRef.current[metric] = event.nativeEvent.layout.x;
    },
    []
  );

  const handlePressMetric = useCallback(
    (metric: TopTierStatMetric): void => {
      triggerLightImpact();
      if (metric !== selectedMetric) {
        onSelectMetric(metric);
      }
    },
    [onSelectMetric, selectedMetric]
  );

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        accessibilityRole="tablist"
      >
        {ORDERED_TOP_TIER_METRICS.map((metric) => {
          const isSelected = metric === selectedMetric;
          const label = t(TOP_TIER_METRIC_LABEL_KEYS[metric]);

          return (
            <TouchableOpacity
              key={metric}
              activeOpacity={CHIP_ACTIVE_OPACITY}
              onPress={() => handlePressMetric(metric)}
              onLayout={(event) => handleChipLayout(metric, event)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={label}
              style={[styles.chip, isSelected && styles.chipActive]}
            >
              {metric === 'total' && isSelected ? (
                <Ionicons name="star" size={STAR_ICON_SIZE} color={colors.textInverse} />
              ) : null}
              <Text
                style={[styles.chipLabel, isSelected && styles.chipLabelActive]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

// English: Memoized export preventing metric bar re-renders during vertical FlatList scrolling
// Español: Exportación memoizada que evita re-renderizados de la barra de métricas al hacer scroll vertical
export const TopTierMetricBar = React.memo(TopTierMetricBarComponent);
