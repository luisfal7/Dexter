import { useCallback, useEffect, useMemo, useState } from 'react';
import { Image } from 'expo-image';
import { triggerLightImpact } from '@/shared/platform';
import type { PokemonSpriteItem } from '../types';
import { HERO_STAGE_STEP } from './PokemonDetailHeroGallery.styles';
import { getCircularSpriteIndex } from './spriteCarouselMath';
import {
  type SpriteStepDirection,
  useSpriteCarouselMotion,
} from './useSpriteCarouselMotion';

// English: Horizontal threshold matching Android touch slop (< failOffsetY) so natural diagonal swipes win without blocking vertical scroll
// Español: Umbral horizontal alineado al touch slop de Android (< failOffsetY) para que swipes diagonales activen sin bloquear el scroll vertical
const HERO_PAN_ACTIVE_OFFSET_X = 8;
const HERO_PAN_FAIL_OFFSET_Y = 14;

// English: Stable empty array fallback when neither sprites nor artwork URL are available yet
// Español: Arreglo vacío estable de respaldo cuando aún no hay sprites ni URL de ilustración disponibles
const EMPTY_SPRITES: readonly PokemonSpriteItem[] = [];

// English: Strictly typed parameters for the private useDetailHeroGallery UI state hook
// Español: Parámetros estrictamente tipados para el hook privado de estado UI useDetailHeroGallery
export interface UseDetailHeroGalleryParams {
  pokemonId: number;
  isShiny: boolean;
  sprites: readonly PokemonSpriteItem[];
  fallbackArtworkUrl?: string;
}

// English: Pure UI hook coordinating detail hero sprite index, Shiny/ID resets, neighbor prefetch, and pan gesture
// Español: Hook privado de UI que coordina índice del hero de detalle, reinicios Shiny/ID, prefetch de vecinos y gesto pan
export const useDetailHeroGallery = ({
  pokemonId, isShiny, sprites, fallbackArtworkUrl,
}: UseDetailHeroGalleryParams) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const resetKey = `${pokemonId}-${isShiny ? 'shiny' : 'normal'}`;

  // English: Builds a safe single-sprite fallback while detail sprites are still loading
  // Español: Construye un respaldo seguro de un sprite mientras los sprites de detalle aún cargan
  const resolvedSprites = useMemo<readonly PokemonSpriteItem[]>(() => {
    if (sprites.length > 0) return sprites;
    const trimmedUrl = fallbackArtworkUrl?.trim() ?? '';
    if (trimmedUrl.length === 0) return EMPTY_SPRITES;
    return [{
      id: `hero-fallback-${resetKey}`,
      url: trimmedUrl,
      category: 'officialArtwork',
      variant: isShiny ? 'shiny' : 'front',
      isAnimated: false,
    }];
  }, [fallbackArtworkUrl, isShiny, resetKey, sprites]);

  const total = resolvedSprites.length;
  const hasMultipleSprites = total >= 2;
  const safeActiveIndex = total > 0 && activeIndex < total ? activeIndex : 0;
  const prevIndex = getCircularSpriteIndex(safeActiveIndex, -1, total);
  const nextIndex = getCircularSpriteIndex(safeActiveIndex, 1, total);

  // English: Resets immediately to slot 0 (animated default/shiny) whenever Pokémon or Shiny mode changes
  // Español: Reinicia de inmediato al slot 0 (animado normal/shiny) cuando cambia el Pokémon o el modo Shiny
  useEffect(() => {
    setActiveIndex(0);
  }, [resetKey]);

  // English: Prefetches only immediate circular neighbors [prev, next] into memory-disk cache
  // Español: Pre-carga únicamente los vecinos circulares inmediatos [prev, next] en caché memory-disk
  useEffect(() => {
    if (!hasMultipleSprites) return;
    const urls = [resolvedSprites[prevIndex]?.url, resolvedSprites[nextIndex]?.url].filter(
      (url): url is string => typeof url === 'string' && url.length > 0
    );
    if (urls.length > 0) {
      void Image.prefetch(urls, 'memory-disk').catch(() => undefined);
    }
  }, [hasMultipleSprites, nextIndex, prevIndex, resolvedSprites]);

  // English: Commits a circular swipe step with subtle haptic feedback
  // Español: Confirma un paso circular de swipe con respuesta háptica sutil
  const commitStep = useCallback((direction: SpriteStepDirection): void => {
    triggerLightImpact();
    setActiveIndex((current) => getCircularSpriteIndex(current, direction, total));
  }, [total]);

  const { panGesture, trackAnimatedStyle } = useSpriteCarouselMotion({
    pokemonId, resetKey, activeIndex: safeActiveIndex, hasMultipleSprites,
    onCommitStep: commitStep, stageStep: HERO_STAGE_STEP,
    activeOffsetX: HERO_PAN_ACTIVE_OFFSET_X, failOffsetY: HERO_PAN_FAIL_OFFSET_Y,
  });

  return {
    sprites: resolvedSprites, activeIndex: safeActiveIndex, prevIndex,
    nextIndex, total, hasMultipleSprites, panGesture, trackAnimatedStyle,
  };
};
