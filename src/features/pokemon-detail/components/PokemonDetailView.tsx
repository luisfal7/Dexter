import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { getPokemonTypeColor, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type {
  EvolutionStage,
  PokemonAbilitySummary,
  PokemonDetail,
  PokemonMoveSummary,
  PokemonSpriteItem,
  TypeMatchupGroups,
} from '../types';
import { PokemonDetailHeroGallery } from './PokemonDetailHeroGallery';
import { PokemonDetailTabContent } from './PokemonDetailTabContent';
import { PokemonDetailTabs, type PokemonDetailTab } from './PokemonDetailTabs';
import { createPokemonDetailViewStyles } from './PokemonDetailView.styles';
import { PokemonHeader } from './PokemonHeader';
import { useDetailHeroGallery } from './useDetailHeroGallery';
import { usePokemonDetailParallax } from './usePokemonDetailParallax';

// English: Frame-aligned scroll throttle interval in milliseconds (60fps)
// Español: Intervalo de muestreo de desplazamiento alineado a fotogramas en milisegundos (60fps)
const SCROLL_EVENT_THROTTLE_MS = 16;

// English: Strictly typed props for the pure presentational PokemonDetailView layout
// Español: Props estrictamente tipadas para el layout presentacional puro PokemonDetailView
export interface PokemonDetailViewProps {
  pokemon: PokemonDetail | null;
  normalHeroSprites: readonly PokemonSpriteItem[];
  shinyHeroSprites: readonly PokemonSpriteItem[];
  enrichedMoves: readonly PokemonMoveSummary[];
  enrichedAbilities: readonly PokemonAbilitySummary[];
  isMovesCatalogLoading: boolean;
  fallbackId: number;
  fallbackName: string;
  fallbackColor?: string;
  isLoading: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBackPressed: () => void;
  evolutionChains: readonly EvolutionStage[][];
  hasEvolutions: boolean;
  isEvolutionLoading: boolean;
  onSelectEvolution: (stage: EvolutionStage) => void;
  typeMatchups: TypeMatchupGroups;
  isMatchupsLoading: boolean;
  onOpenStatsJudge?: () => void;
}

// English: Presentational Pokémon detail layout orchestrating parallax hero gallery, expandable sheet, and tabs
// Español: Layout presentacional de detalle Pokémon que orquesta galería hero paralaje, hoja expandible y pestañas
export const PokemonDetailView: React.FC<PokemonDetailViewProps> = ({
  pokemon, normalHeroSprites, shinyHeroSprites, enrichedMoves, enrichedAbilities, isMovesCatalogLoading,
  fallbackId, fallbackName, fallbackColor,
  isLoading, isFavorite, onToggleFavorite, onBackPressed, evolutionChains, hasEvolutions,
  isEvolutionLoading, onSelectEvolution, typeMatchups, isMatchupsLoading, onOpenStatsJudge,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonDetailViewStyles);
  const isScreenFocused = useIsFocused();
  const [activeTab, setActiveTab] = useState<PokemonDetailTab>('about');
  const [isShiny, setIsShiny] = useState(false);

  const {
    scrollRef, fullHeaderHeight, snapOffsets, scrollHandler, ghostHeaderStyle,
    animatedImageStyle, animatedCounterStyle, isHeroVisible, bottomClearance, resetTabBar, markReady,
  } = usePokemonDetailParallax();

  const displayId = pokemon?.id ?? fallbackId;
  const activeHeroSprites = isShiny ? shinyHeroSprites : normalHeroSprites;
  const fallbackHeroUrl = isShiny
    ? pokemon?.shinyArtworkUrl ?? pokemon?.artworkUrl
    : pokemon?.artworkUrl;

  const heroGallery = useDetailHeroGallery({
    pokemonId: displayId, isShiny, sprites: activeHeroSprites, fallbackArtworkUrl: fallbackHeroUrl,
  });

  const accentColor =
    pokemon && pokemon.types.length > 0 ? getPokemonTypeColor(pokemon.types[0], colors) : fallbackColor ?? colors.primary;

  // English: Toggles shiny gallery or switches detail tabs while restoring tab bar visibility
  // Español: Alterna la galería shiny o cambia pestañas de detalle restaurando la visibilidad del Tab Bar
  const handleToggleShiny = useCallback((): void => { setIsShiny((previous) => !previous); }, []);
  const handleChangeTab = useCallback((nextTab: PokemonDetailTab): void => {
    setActiveTab(nextTab);
    resetTabBar();
  }, [resetTabBar]);

  const sharedHeaderProps = {
    id: displayId, name: pokemon?.localizedName ?? fallbackName,
    artworkUrl: pokemon?.artworkUrl ?? '', shinyArtworkUrl: pokemon?.shinyArtworkUrl ?? '',
    types: pokemon?.types ?? [], isShiny, onToggleShiny: handleToggleShiny,
    onBackPressed, isFavorite, onToggleFavorite,
  };

  return (
    <View style={[styles.container, { backgroundColor: accentColor }]}>
      <View style={styles.headerLayer} pointerEvents="none">
        <PokemonHeader
          {...sharedHeaderProps}
          showHeroMedia
          heroContent={
            <PokemonDetailHeroGallery
              pokemonId={displayId}
              sprites={heroGallery.sprites}
              activeIndex={heroGallery.activeIndex}
              prevIndex={heroGallery.prevIndex}
              nextIndex={heroGallery.nextIndex}
              trackAnimatedStyle={heroGallery.trackAnimatedStyle}
              imageStyle={animatedImageStyle}
              counterStyle={animatedCounterStyle}
              isHeroVisible={isHeroVisible}
              isScreenFocused={isScreenFocused}
            />
          }
        />
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
        snapToOffsets={[...snapOffsets]}
        decelerationRate="fast"
        scrollEventThrottle={SCROLL_EVENT_THROTTLE_MS}
        onScroll={scrollHandler}
        onLayout={markReady}
      >
        {/* English: Transparent parallaxed touch layer keeping top controls (opacity 0) and Android-traversable hero swipe (opacity 1) separate with 0 duplicate images */}
        {/* Español: Capa táctil paralaje transparente que separa controles superiores (opacidad 0) y swipe hero recorrible en Android (opacidad 1) con 0 imágenes duplicadas */}
        <Animated.View style={[styles.ghostHeader, { height: fullHeaderHeight }, ghostHeaderStyle]}>
          <View style={styles.ghostHeaderControls}>
            <PokemonHeader {...sharedHeaderProps} showHeroMedia={false} />
          </View>
          {heroGallery.hasMultipleSprites ? (
            <GestureDetector gesture={heroGallery.panGesture}>
              <View
                style={styles.heroGestureZone}
                collapsable={false}
                accessible
                accessibilityRole="adjustable"
                accessibilityHint={t('pokemonDetail.hero.swipeHint')}
              />
            </GestureDetector>
          ) : null}
        </Animated.View>

        <View style={styles.sheetSurface}>
          <View style={styles.handleIndicator} />
          <PokemonDetailTabs activeTab={activeTab} onChangeTab={handleChangeTab} accentColor={accentColor}>
            <PokemonDetailTabContent
              activeTab={activeTab} pokemon={pokemon} enrichedMoves={enrichedMoves}
              enrichedAbilities={enrichedAbilities}
              isMovesCatalogLoading={isMovesCatalogLoading} isLoading={isLoading} isShiny={isShiny}
              accentColor={accentColor} evolutionChains={evolutionChains} hasEvolutions={hasEvolutions}
              isEvolutionLoading={isEvolutionLoading} onSelectEvolution={onSelectEvolution}
              typeMatchups={typeMatchups} isMatchupsLoading={isMatchupsLoading}
              onOpenStatsJudge={onOpenStatsJudge}
            />
          </PokemonDetailTabs>
          <View style={[styles.bottomSpacer, { height: bottomClearance }]} />
        </View>
      </Animated.ScrollView>
    </View>
  );
};
