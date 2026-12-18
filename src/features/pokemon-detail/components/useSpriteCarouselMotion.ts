import { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SPRITE_STAGE_STEP } from './PokemonSpriteCarousel.styles';

// English: Gesture recognition and timing constants for the circular sprite track
// Español: Constantes de reconocimiento de gestos y duración para la pista circular de sprites
const PAN_ACTIVE_OFFSET_X = 12;
const PAN_FAIL_OFFSET_Y = 20;
const SWIPE_DISTANCE_THRESHOLD = 36;
const SWIPE_VELOCITY_THRESHOLD = 450;
const SLIDE_DURATION_MS = 180;
const SNAP_BACK_DURATION_MS = 140;

// English: Direction step for advancing (+1) or reversing (-1) the circular sprite gallery
// Español: Paso de dirección para avanzar (+1) o retroceder (-1) en la galería circular de sprites
export type SpriteStepDirection = 1 | -1;

// English: Strictly typed parameters for the private useSpriteCarouselMotion UI animation hook
// Español: Parámetros estrictamente tipados para el hook privado de animación UI useSpriteCarouselMotion
export interface UseSpriteCarouselMotionParams {
  pokemonId: number;
  activeIndex: number;
  hasMultipleSprites: boolean;
  onCommitStep: (direction: SpriteStepDirection) => void;
}

// English: Pure UI Reanimated/GestureHandler hook synchronizing circular pan gestures, arrow taps, and zero-flash resets
// Español: Hook puro de UI con Reanimated/GestureHandler que sincroniza gestos pan circulares, flechas y reinicios sin parpadeo
export const useSpriteCarouselMotion = ({
  pokemonId,
  activeIndex,
  hasMultipleSprites,
  onCommitStep,
}: UseSpriteCarouselMotionParams) => {
  const translateX = useSharedValue(0);
  const isTransitioning = useSharedValue(false);

  // English: Cancels active slide animations and clears offsets when Pokémon changes or component unmounts
  // Español: Cancela animaciones deslizantes activas y limpia desplazamientos al cambiar de Pokémon o desmontar
  useEffect(() => {
    cancelAnimation(translateX);
    translateX.value = 0;
    isTransitioning.value = false;
    return () => {
      cancelAnimation(translateX);
    };
  }, [isTransitioning, pokemonId, translateX]);

  // English: Resets track translation synchronously before paint after activeIndex updates for zero-flash cycling
  // Español: Restablece la traslación de la pista síncronamente antes del pintado tras actualizar activeIndex sin parpadeo
  useLayoutEffect(() => {
    cancelAnimation(translateX);
    translateX.value = 0;
    isTransitioning.value = false;
  }, [activeIndex, isTransitioning, translateX]);

  // English: Triggers a lock-guarded slide transition shared by accessible arrow buttons and swipe gestures
  // Español: Dispara una transición deslizante protegida por candado compartida por flechas accesibles y gestos swipe
  const animateStep = useCallback(
    (direction: SpriteStepDirection): void => {
      if (!hasMultipleSprites || isTransitioning.value) {
        return;
      }

      isTransitioning.value = true;
      translateX.value = withTiming(
        -direction * SPRITE_STAGE_STEP,
        { duration: SLIDE_DURATION_MS },
        (finished) => {
          if (finished) {
            runOnJS(onCommitStep)(direction);
          } else {
            translateX.value = 0;
            isTransitioning.value = false;
          }
        }
      );
    },
    [hasMultipleSprites, isTransitioning, onCommitStep, translateX]
  );

  // English: Memoized UI-thread pan gesture with shared transition lock and interrupted-drag recovery
  // Español: Gesto pan memoizado en UI-thread con candado compartido de transición y recuperación ante interrupciones
  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(hasMultipleSprites)
        .activeOffsetX([-PAN_ACTIVE_OFFSET_X, PAN_ACTIVE_OFFSET_X])
        .failOffsetY([-PAN_FAIL_OFFSET_Y, PAN_FAIL_OFFSET_Y])
        .onUpdate((event) => {
          'worklet';
          if (isTransitioning.value) {
            return;
          }
          translateX.value = Math.max(
            -SPRITE_STAGE_STEP,
            Math.min(SPRITE_STAGE_STEP, event.translationX)
          );
        })
        .onEnd((event) => {
          'worklet';
          if (isTransitioning.value) {
            return;
          }

          const passedDistance =
            Math.abs(event.translationX) >= SWIPE_DISTANCE_THRESHOLD;
          const passedVelocity =
            Math.abs(event.velocityX) >= SWIPE_VELOCITY_THRESHOLD;

          if (passedDistance || passedVelocity) {
            const direction: SpriteStepDirection = passedDistance
              ? event.translationX < 0
                ? 1
                : -1
              : event.velocityX < 0
                ? 1
                : -1;

            isTransitioning.value = true;
            translateX.value = withTiming(
              -direction * SPRITE_STAGE_STEP,
              { duration: SLIDE_DURATION_MS },
              (finished) => {
                if (finished) {
                  runOnJS(onCommitStep)(direction);
                } else {
                  translateX.value = 0;
                  isTransitioning.value = false;
                }
              }
            );
          } else {
            translateX.value = withTiming(0, {
              duration: SNAP_BACK_DURATION_MS,
            });
          }
        })
        .onFinalize((_event, success) => {
          'worklet';
          if (!success && !isTransitioning.value && translateX.value !== 0) {
            translateX.value = withTiming(0, {
              duration: SNAP_BACK_DURATION_MS,
            });
          }
        }),
    [hasMultipleSprites, isTransitioning, onCommitStep, translateX]
  );

  const trackAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return { panGesture, trackAnimatedStyle, animateStep };
};
