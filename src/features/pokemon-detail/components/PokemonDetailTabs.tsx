import React, { useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { radii, spacing, typography, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

// English: Supported tab identifiers inside the Pokémon detail sheet
// Español: Identificadores de pestañas soportados dentro de la hoja de detalle de Pokémon
export type PokemonDetailTab = 'about' | 'stats' | 'moves' | 'encounters';

// English: Ordered tab sequence, literal i18n keys, and horizontal swipe thresholds
// Español: Secuencia ordenada de pestañas, llaves literales de i18n y umbrales de deslizamiento horizontal
const ORDERED_TABS: readonly PokemonDetailTab[] = ['about', 'stats', 'moves', 'encounters'];
const TAB_LABEL_KEYS: Readonly<Record<PokemonDetailTab, `pokemonDetail.tabs.${PokemonDetailTab}`>> = {
  about: 'pokemonDetail.tabs.about', stats: 'pokemonDetail.tabs.stats',
  moves: 'pokemonDetail.tabs.moves', encounters: 'pokemonDetail.tabs.encounters',
};
const SWIPE_ACTIVE_OFFSET_X = 20;
const SWIPE_FAIL_OFFSET_Y = 20;
const SWIPE_THRESHOLD_X = 50;
const TAB_INDICATOR_HEIGHT = 2;
const TAB_CONTENT_MIN_HEIGHT = 400;
const TAB_ACTIVE_OPACITY = 0.7;
const TAB_MIN_FONT_SCALE = 0.85;

// English: Strictly typed props for the isolated PokemonDetailTabs component
// Español: Props estrictamente tipadas para el componente aislado PokemonDetailTabs
export interface PokemonDetailTabsProps {
  activeTab: PokemonDetailTab;
  onChangeTab: (tab: PokemonDetailTab) => void;
  accentColor: string;
  children: React.ReactNode;
}

// English: Builds reactive styles for PokemonDetailTabs from the active theme palette
// Español: Construye estilos reactivos para PokemonDetailTabs desde la paleta de tema activa
const createPokemonDetailTabsStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: { flex: 1 },
    tabBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs, marginBottom: spacing.lg },
    tabButton: { flex: 1, minWidth: 0, paddingBottom: spacing.sm, paddingHorizontal: spacing.xxs, alignItems: 'center' },
    tabLabel: { ...typography.bodyBold, color: colors.textSubtle, textAlign: 'center' },
    activeTabLabel: { color: colors.textPrimary },
    activeIndicator: { height: TAB_INDICATOR_HEIGHT, width: '100%', borderRadius: radii.pill, marginTop: spacing.xs },
    contentArea: { flex: 1, minHeight: TAB_CONTENT_MIN_HEIGHT },
  });

// English: Isolated tab header and horizontal swipe gesture container for Pokémon detail content
// Español: Cabecera de pestañas aislada y contenedor de gestos horizontales para el contenido de detalle Pokémon
const PokemonDetailTabsComponent: React.FC<PokemonDetailTabsProps> = ({
  activeTab,
  onChangeTab,
  accentColor,
  children,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createPokemonDetailTabsStyles);

  // English: Advances or rewinds the active tab safely within bounds
  // Español: Avanza o retrocede la pestaña activa de forma segura dentro de los límites
  const handleSwipeDirection = useCallback(
    (direction: 'next' | 'prev'): void => {
      const currentIndex = ORDERED_TABS.indexOf(activeTab);
      const nextIndex =
        direction === 'next'
          ? Math.min(currentIndex + 1, ORDERED_TABS.length - 1)
          : Math.max(currentIndex - 1, 0);

      if (nextIndex !== currentIndex) {
        onChangeTab(ORDERED_TABS[nextIndex]);
      }
    },
    [activeTab, onChangeTab]
  );

  // English: Horizontal pan gesture switching tabs without interfering with vertical scroll
  // Español: Gesto horizontal de arrastre que cambia pestañas sin interferir con el scroll vertical
  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-SWIPE_ACTIVE_OFFSET_X, SWIPE_ACTIVE_OFFSET_X])
        .failOffsetY([-SWIPE_FAIL_OFFSET_Y, SWIPE_FAIL_OFFSET_Y])
        .onEnd((event) => {
          if (event.translationX < -SWIPE_THRESHOLD_X) {
            runOnJS(handleSwipeDirection)('next');
          } else if (event.translationX > SWIPE_THRESHOLD_X) {
            runOnJS(handleSwipeDirection)('prev');
          }
        }),
    [handleSwipeDirection]
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.tabBar} accessibilityRole="tablist">
        {ORDERED_TABS.map((tab) => {
          const isActive = activeTab === tab;

          return (
            <TouchableOpacity
              key={tab}
              onPress={() => onChangeTab(tab)}
              activeOpacity={TAB_ACTIVE_OPACITY}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              style={styles.tabButton}
            >
              <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={TAB_MIN_FONT_SCALE}>
                {t(TAB_LABEL_KEYS[tab])}
              </Text>
              {isActive ? <View style={[styles.activeIndicator, { backgroundColor: accentColor }]} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      <GestureDetector gesture={panGesture}>
        <View style={styles.contentArea}>{children}</View>
      </GestureDetector>
    </View>
  );
};

// English: Memoized export keeping tab bar and swipe gesture instances stable
// Español: Exportación memoizada que mantiene estables la barra de pestañas y las instancias de gestos
export const PokemonDetailTabs = React.memo(PokemonDetailTabsComponent);
