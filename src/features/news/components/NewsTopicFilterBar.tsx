import React, { useCallback, useEffect, useRef, type ComponentProps } from 'react';
import { ScrollView, Text, TouchableOpacity, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerLightImpact } from '@/shared/platform';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { NewsTopicCounts, NewsTopicFilter } from '../types';
import { createNewsTopicFilterBarStyles } from './NewsTopicFilterBar.styles';

// English: Touch feedback opacity and icon sizing for horizontal topic filter chips
// Español: Opacidad táctil y tamaño de ícono para los chips horizontales de temas
const CHIP_ACTIVE_OPACITY = 0.78;
const CHIP_ICON_SIZE = 15;

type IoniconsName = ComponentProps<typeof Ionicons>['name'];
type ChipLayout = { readonly x: number; readonly width: number };

// English: Strictly typed literal i18n keys and icons for "all" and all 8 canonical Pokémon news topics
// Español: Llaves literales estrictamente tipadas de i18n e íconos para "all" y los 8 temas canónicos
const TOPIC_LABEL_KEYS: Readonly<Record<NewsTopicFilter, `news.topics.${NewsTopicFilter}`>> = {
  all: 'news.topics.all', general: 'news.topics.general', tcg: 'news.topics.tcg',
  games: 'news.topics.games', anime: 'news.topics.anime', magazines: 'news.topics.magazines',
  deals: 'news.topics.deals', competitive: 'news.topics.competitive', other: 'news.topics.other',
};

const TOPIC_ICONS: Readonly<Record<NewsTopicFilter, IoniconsName>> = {
  all: 'newspaper-outline', games: 'game-controller-outline', tcg: 'layers-outline',
  competitive: 'trophy-outline', anime: 'tv-outline', deals: 'pricetag-outline',
  magazines: 'book-outline', general: 'megaphone-outline', other: 'ellipsis-horizontal-circle-outline',
};

// English: Strictly typed props for the private NewsTopicFilterBar component
// Español: Props estrictamente tipadas para el componente privado NewsTopicFilterBar
export interface NewsTopicFilterBarProps {
  visibleTopics: readonly NewsTopicFilter[];
  selectedTopic: NewsTopicFilter;
  topicCounts: NewsTopicCounts;
  onSelectTopic: (topic: NewsTopicFilter) => void;
}

// English: Auto-scrolling horizontal chip bar with topic icons, localized names, counts, and light haptics
// Español: Barra horizontal auto-desplazable de chips con íconos, nombres traducidos, conteos y háptica ligera
const NewsTopicFilterBarComponent: React.FC<NewsTopicFilterBarProps> = ({
  visibleTopics,
  selectedTopic,
  topicCounts,
  onSelectTopic,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createNewsTopicFilterBarStyles);
  const scrollViewRef = useRef<ScrollView>(null);
  const chipLayoutsRef = useRef<Partial<Record<NewsTopicFilter, ChipLayout>>>({});
  const containerWidthRef = useRef(0);

  // English: Smoothly centers the active chip inside the viewport when the selected topic changes
  // Español: Centra suavemente el chip activo dentro del área visible cuando cambia el tema seleccionado
  useEffect(() => {
    const activeChip = chipLayoutsRef.current[selectedTopic];
    const viewportWidth = containerWidthRef.current;
    if (!activeChip || viewportWidth <= 0) return;
    const targetX = Math.max(0, activeChip.x + activeChip.width / 2 - viewportWidth / 2);
    scrollViewRef.current?.scrollTo({ x: targetX, animated: true });
  }, [selectedTopic]);

  // English: Records the horizontal scroll viewport width for smooth active-chip centering
  // Español: Registra el ancho visible del scroll horizontal para centrar suavemente el chip activo
  const handleContainerLayout = useCallback((event: LayoutChangeEvent): void => {
    containerWidthRef.current = event.nativeEvent.layout.width;
  }, []);

  // English: Triggers subtle haptic feedback and forwards the tapped topic filter
  // Español: Dispara respuesta háptica ligera y reenvía el tema de filtro pulsado
  const handlePressChip = useCallback(
    (topic: NewsTopicFilter): void => {
      triggerLightImpact();
      onSelectTopic(topic);
    },
    [onSelectTopic]
  );

  return (
    <ScrollView
      ref={scrollViewRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.wrapper}
      contentContainerStyle={styles.content}
      onLayout={handleContainerLayout}
    >
      {visibleTopics.map((topic) => {
        const isSelected = selectedTopic === topic;
        const count = topicCounts[topic];
        const topicColor = colors.newsTopics[topic];
        const topicLabel = t(TOPIC_LABEL_KEYS[topic]);
        const chipA11yLabel = t('news.filters.filterChipA11y', { topic: topicLabel, count });

        return (
          <TouchableOpacity
            key={topic}
            activeOpacity={CHIP_ACTIVE_OPACITY}
            hitSlop={metrics.hitSlop}
            onPress={() => handlePressChip(topic)}
            onLayout={(event) => {
              const { x, width } = event.nativeEvent.layout;
              chipLayoutsRef.current[topic] = { x, width };
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={chipA11yLabel}
            style={[
              styles.chip,
              isSelected && { backgroundColor: topicColor, borderColor: topicColor },
            ]}
          >
            <Ionicons name={TOPIC_ICONS[topic]} size={CHIP_ICON_SIZE} color={isSelected ? colors.textInverse : topicColor} />
            <Text style={[styles.chipLabel, isSelected && styles.chipLabelActive]} numberOfLines={1}>{topicLabel}</Text>
            <View style={[styles.countPill, isSelected && styles.countPillActive]}>
              <Text style={[styles.countText, isSelected && styles.countTextActive]}>{count}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

// English: Memoized export keeping topic bar updates responsive across feed refreshes
// Español: Exportación memoizada que mantiene ágiles las actualizaciones de la barra de temas al refrescar
export const NewsTopicFilterBar = React.memo(NewsTopicFilterBarComponent);
