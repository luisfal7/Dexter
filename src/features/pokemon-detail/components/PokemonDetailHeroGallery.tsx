import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSpriteCategory, PokemonSpriteItem } from '../types';
import { createPokemonDetailHeroGalleryStyles } from './PokemonDetailHeroGallery.styles';

// English: Strictly typed props for the private presentational PokemonDetailHeroGallery stage
// Español: Props estrictamente tipadas para el escenario presentacional privado PokemonDetailHeroGallery
export interface PokemonDetailHeroGalleryProps {
  pokemonId: number;
  sprites: readonly PokemonSpriteItem[];
  activeIndex: number;
  prevIndex: number;
  nextIndex: number;
  trackAnimatedStyle: StyleProp<AnimatedStyle<ViewStyle>>;
  imageStyle?: StyleProp<AnimatedStyle<ViewStyle>>;
  counterStyle?: StyleProp<AnimatedStyle<ViewStyle>>;
  isHeroVisible: boolean;
  isScreenFocused: boolean;
}

// English: Identifies high-resolution artwork/HOME categories requiring larger framing than pixel-art/GIF sprites
// Español: Identifica categorías de ilustración/HOME de alta resolución que requieren mayor encuadre que pixel-art/GIF
const isArtworkCategory = (category: PokemonSpriteCategory): boolean =>
  category === 'officialArtwork' || category === 'home';

// English: Pure presentational O(1) detail hero sprite stage without arrows or sprite labels, showing only a discrete counter
// Español: Escenario presentacional puro O(1) del hero de detalle sin flechas ni nombres de sprite, mostrando solo un contador discreto
const PokemonDetailHeroGalleryComponent: React.FC<PokemonDetailHeroGalleryProps> = ({
  pokemonId,
  sprites,
  activeIndex,
  prevIndex,
  nextIndex,
  trackAnimatedStyle,
  imageStyle,
  counterStyle,
  isHeroVisible,
  isScreenFocused,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createPokemonDetailHeroGalleryStyles);
  const total = sprites.length;
  const hasMultipleSprites = total >= 2;
  const safeActiveIndex = total > 0 && activeIndex < total ? activeIndex : 0;
  const activeSprite = sprites[safeActiveIndex];

  if (!activeSprite) return null;

  // English: Renders a single framed slot pausing GIF decoding whenever off-center, hidden, or unfocused
  // Español: Renderiza un slot encuadrado pausando la decodificación GIF fuera del centro, oculto o sin foco
  const renderSlot = (slotKey: string, sprite: PokemonSpriteItem, isCenter: boolean) => (
    <View key={slotKey} style={styles.slot}>
      <Image
        source={{ uri: sprite.url }}
        recyclingKey={`${pokemonId}-${sprite.id}`}
        cachePolicy="memory-disk"
        autoplay={isCenter && isHeroVisible && isScreenFocused}
        contentFit="contain"
        style={isArtworkCategory(sprite.category) ? styles.artworkImage : styles.spriteImage}
      />
    </View>
  );

  return (
    <View style={styles.wrapper} pointerEvents="none">
      <Animated.View style={[styles.stageClip, imageStyle]}>
        {hasMultipleSprites ? (
          <Animated.View style={[styles.track, trackAnimatedStyle]}>
            {renderSlot('prev', sprites[prevIndex], false)}
            {renderSlot('active', activeSprite, true)}
            {renderSlot('next', sprites[nextIndex], false)}
          </Animated.View>
        ) : (
          renderSlot('single', activeSprite, true)
        )}
      </Animated.View>

      {hasMultipleSprites ? (
        <Animated.View style={[styles.counterBadge, counterStyle]}>
          <Text style={styles.counterText}>
            {t('pokemonDetail.hero.spriteCounter', { current: safeActiveIndex + 1, total })}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping animated hero gallery renders lightweight during sheet parallax
// Español: Exportación memoizada que mantiene ligeros los renderizados de la galería hero durante el paralaje
export const PokemonDetailHeroGallery = React.memo(PokemonDetailHeroGalleryComponent);
