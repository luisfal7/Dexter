import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { colors, getPokemonTypeColor } from '@/shared/theme';
import type {
  EvolutionStage,
  PokemonDetail,
  TypeMatchupGroups,
} from '../types';
import { PokemonDetailTabContent } from './PokemonDetailTabContent';
import { PokemonDetailTabs, type PokemonDetailTab } from './PokemonDetailTabs';
import { styles } from './PokemonDetailView.styles';
import { PokemonHeader } from './PokemonHeader';
import { usePokemonDetailParallax } from './usePokemonDetailParallax';

// English: Frame-aligned scroll throttle interval in milliseconds (60fps)
// Español: Intervalo de muestreo de desplazamiento alineado a fotogramas en milisegundos (60fps)
const SCROLL_EVENT_THROTTLE_MS = 16;

// English: Strictly typed props for the pure presentational PokemonDetailView layout
// Español: Props estrictamente tipadas para el layout presentacional puro PokemonDetailView
export interface PokemonDetailViewProps {
  pokemon: PokemonDetail | null;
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
}

// English: Presentational Pokémon detail layout orchestrating parallax header, expandable sheet, and tabs
// Español: Layout presentacional de detalle Pokémon que orquesta cabecera paralaje, hoja expandible y pestañas
export const PokemonDetailView: React.FC<PokemonDetailViewProps> = ({
  pokemon,
  fallbackId,
  fallbackName,
  fallbackColor,
  isLoading,
  isFavorite,
  onToggleFavorite,
  onBackPressed,
  evolutionChains,
  hasEvolutions,
  isEvolutionLoading,
  onSelectEvolution,
  typeMatchups,
  isMatchupsLoading,
}) => {
  const [activeTab, setActiveTab] = useState<PokemonDetailTab>('about');
  const [isShiny, setIsShiny] = useState(false);

  const {
    scrollRef,
    fullHeaderHeight,
    snapOffsets,
    scrollHandler,
    ghostHeaderStyle,
    animatedImageStyle,
    markReady,
  } = usePokemonDetailParallax();

  const accentColor =
    pokemon && pokemon.types.length > 0
      ? getPokemonTypeColor(pokemon.types[0])
      : fallbackColor ?? colors.primary;

  // English: Toggles normal and shiny artwork display
  // Español: Alterna la visualización de ilustraciones normales y shiny
  const handleToggleShiny = useCallback((): void => {
    setIsShiny((previous) => !previous);
  }, []);

  const headerProps = {
    id: pokemon?.id ?? fallbackId,
    name: pokemon?.localizedName ?? fallbackName,
    artworkUrl: pokemon?.artworkUrl ?? '',
    shinyArtworkUrl: pokemon?.shinyArtworkUrl ?? '',
    types: pokemon?.types ?? [],
    isShiny,
    onToggleShiny: handleToggleShiny,
    onBackPressed,
    isFavorite,
    onToggleFavorite,
  };

  return (
    <View style={[styles.container, { backgroundColor: accentColor }]}>
      <View style={styles.headerLayer}>
        <PokemonHeader {...headerProps} imageStyle={animatedImageStyle} />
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
        {/* English: Invisible parallaxed header keeping interactive buttons aligned above scroll */}
        {/* Español: Cabecera invisible con paralaje que mantiene alineados los botones interactivos */}
        <Animated.View
          style={[
            styles.ghostHeader,
            { height: fullHeaderHeight },
            ghostHeaderStyle,
          ]}
        >
          <PokemonHeader {...headerProps} />
        </Animated.View>

        <View style={styles.sheetSurface}>
          <View style={styles.handleIndicator} />

          <PokemonDetailTabs
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            accentColor={accentColor}
          >
            <PokemonDetailTabContent
              activeTab={activeTab}
              pokemon={pokemon}
              isLoading={isLoading}
              isShiny={isShiny}
              accentColor={accentColor}
              evolutionChains={evolutionChains}
              hasEvolutions={hasEvolutions}
              isEvolutionLoading={isEvolutionLoading}
              onSelectEvolution={onSelectEvolution}
              typeMatchups={typeMatchups}
              isMatchupsLoading={isMatchupsLoading}
            />
          </PokemonDetailTabs>

          <View style={styles.bottomSpacer} />
        </View>
      </Animated.ScrollView>
    </View>
  );
};
