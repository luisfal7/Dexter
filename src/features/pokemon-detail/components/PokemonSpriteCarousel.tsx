import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { triggerLightImpact } from '@/shared/platform';
import type { PokemonSpriteItem } from '../types';
import { formatSpriteLabel } from './formatSpriteLabel';
import { createPokemonSpriteCarouselStyles } from './PokemonSpriteCarousel.styles';
import { getCircularSpriteIndex, getVisibleDotIndices } from './spriteCarouselMath';
import {
  type SpriteStepDirection,
  useSpriteCarouselMotion,
} from './useSpriteCarouselMotion';

// English: Active opacity feedback for accessible previous/next carousel arrow controls
// Español: Opacidad de respuesta táctil para las flechas accesibles de anterior/siguiente del carrusel
const BUTTON_ACTIVE_OPACITY = 0.7;

// English: Strictly typed props for the private PokemonSpriteCarousel component
// Español: Props estrictamente tipadas para el componente privado PokemonSpriteCarousel
export interface PokemonSpriteCarouselProps {
  pokemonId: number;
  pokemonDisplayName: string;
  sprites: readonly PokemonSpriteItem[];
  accentColor: string;
}

// English: Private O(1) 3-slot circular sprite gallery with neighbor prefetch, GIF pause control, and accessible arrows
// Español: Galería circular privada O(1) de 3 slots con prefetch de vecinos, control de pausa GIF y flechas accesibles
const PokemonSpriteCarouselComponent: React.FC<PokemonSpriteCarouselProps> = ({
  pokemonId, pokemonDisplayName, sprites, accentColor,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonSpriteCarouselStyles);
  const [activeIndex, setActiveIndex] = useState(0);

  const total = sprites.length;
  const hasMultipleSprites = total >= 2;
  const safeActiveIndex = total > 0 && activeIndex < total ? activeIndex : 0;
  const prevIndex = getCircularSpriteIndex(safeActiveIndex, -1, total);
  const nextIndex = getCircularSpriteIndex(safeActiveIndex, 1, total);
  const activeSprite = sprites[safeActiveIndex];

  // English: Resets active sprite back to debut slot 0 whenever the previewed Pokémon changes
  // Español: Reinicia el sprite activo al slot 0 de debut cada vez que cambia el Pokémon previsualizado
  useEffect(() => { setActiveIndex(0); }, [pokemonId]);

  // English: Prefetches only immediate circular neighbors [prev, next] into memory-disk cache
  // Español: Pre-carga únicamente los vecinos circulares inmediatos [prev, next] en caché memory-disk
  useEffect(() => {
    if (!hasMultipleSprites) return;
    const urls = [sprites[prevIndex]?.url, sprites[nextIndex]?.url].filter(
      (url): url is string => typeof url === 'string' && url.length > 0
    );
    if (urls.length > 0) void Image.prefetch(urls, 'memory-disk').catch(() => undefined);
  }, [hasMultipleSprites, nextIndex, prevIndex, sprites]);

  // English: Commits a circular sprite step with subtle haptic feedback
  // Español: Confirma un paso circular de sprite con respuesta háptica sutil
  const commitStep = useCallback((direction: SpriteStepDirection): void => {
    triggerLightImpact();
    setActiveIndex((current) => getCircularSpriteIndex(current, direction, total));
  }, [total]);

  const { panGesture, trackAnimatedStyle, animateStep } = useSpriteCarouselMotion({
    pokemonId, activeIndex: safeActiveIndex, hasMultipleSprites, onCommitStep: commitStep,
  });

  const handlePreviousPress = useCallback((): void => animateStep(-1), [animateStep]);
  const handleNextPress = useCallback((): void => animateStep(1), [animateStep]);

  if (!activeSprite) return null;

  const caption = formatSpriteLabel(activeSprite, t);
  const visibleDotIndices = hasMultipleSprites ? getVisibleDotIndices(safeActiveIndex, total) : [];
  const slots = hasMultipleSprites
    ? [
        { key: 'prev', sprite: sprites[prevIndex], isCenter: false },
        { key: 'active', sprite: activeSprite, isCenter: true },
        { key: 'next', sprite: sprites[nextIndex], isCenter: false },
      ]
    : [{ key: 'single', sprite: activeSprite, isCenter: true }];

  const renderSlot = (key: string, sprite: PokemonSpriteItem, isCenter: boolean) => (
    <View key={key} style={styles.spriteSlot}>
      <Image
        source={{ uri: sprite.url }}
        recyclingKey={`${pokemonId}-${sprite.id}`}
        cachePolicy="memory-disk"
        autoplay={isCenter}
        contentFit="contain"
        style={styles.spriteImage}
        accessibilityLabel={isCenter ? `${pokemonDisplayName} — ${caption}` : undefined}
      />
    </View>
  );

  const carouselRow = (
    <View style={styles.carouselRow} accessibilityHint={hasMultipleSprites ? t('quickPreview.sprites.swipeHint') : undefined}>
      {hasMultipleSprites ? (
        <TouchableOpacity style={styles.navButton} activeOpacity={BUTTON_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={handlePreviousPress} accessibilityRole="button" accessibilityLabel={t('quickPreview.sprites.previous')}>
          <Ionicons name="chevron-back" size={metrics.icons.md} color={colors.textPrimary} />
        </TouchableOpacity>
      ) : null}

      <View style={styles.medallion}>
        <View style={styles.medallionClip}>
          {hasMultipleSprites ? (
            <Animated.View style={[styles.track, trackAnimatedStyle]}>
              {slots.map(({ key, sprite, isCenter }) => renderSlot(key, sprite, isCenter))}
            </Animated.View>
          ) : (
            renderSlot('single', activeSprite, true)
          )}
        </View>
      </View>

      {hasMultipleSprites ? (
        <TouchableOpacity style={styles.navButton} activeOpacity={BUTTON_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={handleNextPress} accessibilityRole="button" accessibilityLabel={t('quickPreview.sprites.next')}>
          <Ionicons name="chevron-forward" size={metrics.icons.md} color={colors.textPrimary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <View style={styles.section}>
      {hasMultipleSprites ? <GestureDetector gesture={panGesture}>{carouselRow}</GestureDetector> : carouselRow}
      <Text style={styles.caption} numberOfLines={1}>{caption}</Text>
      {hasMultipleSprites ? (
        <View style={styles.indicatorRow}>
          <View style={styles.dotsContainer}>
            {visibleDotIndices.map((dotIndex) => {
              const isActiveDot = dotIndex === safeActiveIndex;
              return <View key={dotIndex} style={[styles.dot, isActiveDot && styles.dotActive, isActiveDot && { backgroundColor: accentColor }]} />;
            })}
          </View>
          <View style={styles.counterPill}>
            <Text style={styles.counterText}>
              {t('quickPreview.sprites.counter', { current: safeActiveIndex + 1, total })}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export preventing unnecessary sprite carousel re-renders inside Quick Preview
// Español: Exportación memoizada que evita re-renderizados innecesarios del carrusel de sprites en Quick Preview
export const PokemonSpriteCarousel = React.memo(PokemonSpriteCarouselComponent);
