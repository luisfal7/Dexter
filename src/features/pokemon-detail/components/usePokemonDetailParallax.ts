import { useEffect, useRef, useState } from 'react';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { metrics } from '@/shared/theme';

// English: Parallax scroll ratios, hero zoom thresholds, and visibility cutoff for scroll-to-expand UX
// Español: Proporciones de desplazamiento paralaje, umbrales de zoom y corte de visibilidad para expandir al deslizar
const FULL_HEADER_RATIO = 0.85;
const DEFAULT_VISIBLE_HEADER_RATIO = 0.55;
const COLLAPSED_VISIBLE_HEADER_RATIO = 0.1;
const EXPANDED_IMAGE_SCALE = 1.5;
const DEFAULT_IMAGE_SCALE = 1;
const EXPANDED_IMAGE_TRANSLATE_Y = 50;
const EXPANDED_COUNTER_TRANSLATE_Y = 136;
const HERO_HIDDEN_PROGRESS_THRESHOLD = 0.7;

// English: Pure UI animation hook encapsulating Reanimated parallax geometry and threshold-guarded hero visibility
// Español: Hook puro de animación de UI que encapsula la geometría paralaje de Reanimated y visibilidad del hero por umbral
export const usePokemonDetailParallax = () => {
  const scrollRef = useRef<Animated.ScrollView>(null);
  const scrollY = useSharedValue(0);
  const isHeroVisibleShared = useSharedValue(true);
  const [isReady, setIsReady] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  const fullHeaderHeight = metrics.screenHeight * FULL_HEADER_RATIO;
  const defaultVisibleHeader =
    metrics.screenHeight * DEFAULT_VISIBLE_HEADER_RATIO;
  const collapsedVisibleHeader =
    metrics.screenHeight * COLLAPSED_VISIBLE_HEADER_RATIO;
  const initialScrollOffset = fullHeaderHeight - defaultVisibleHeader;
  const maxScrollOffset = fullHeaderHeight - collapsedVisibleHeader;
  const heroHiddenThreshold =
    initialScrollOffset +
    (maxScrollOffset - initialScrollOffset) * HERO_HIDDEN_PROGRESS_THRESHOLD;

  // English: Positions the expandable sheet at its default resting offset once layout completes
  // Español: Posiciona la hoja expandible en su desplazamiento inicial una vez completado el layout
  useEffect(() => {
    if (isReady && scrollRef.current) {
      scrollRef.current.scrollTo({ y: initialScrollOffset, animated: false });
    }
  }, [initialScrollOffset, isReady]);

  // English: Tracks scroll offset and notifies JS only on single threshold crossings to avoid per-frame re-renders
  // Español: Rastrea el desplazamiento y notifica a JS solo en cruces únicos de umbral para evitar re-renders por fotograma
  const scrollHandler = useAnimatedScrollHandler((event) => {
    const offsetY = event.contentOffset.y;
    scrollY.value = offsetY;

    const nextHeroVisible = offsetY < heroHiddenThreshold;
    if (nextHeroVisible !== isHeroVisibleShared.value) {
      isHeroVisibleShared.value = nextHeroVisible;
      runOnJS(setIsHeroVisible)(nextHeroVisible);
    }
  });

  const ghostHeaderStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scrollY.value }],
  }));

  const animatedImageStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [0, initialScrollOffset],
      [EXPANDED_IMAGE_SCALE, DEFAULT_IMAGE_SCALE],
      Extrapolation.CLAMP
    );
    const translateY = interpolate(
      scrollY.value,
      [0, initialScrollOffset],
      [EXPANDED_IMAGE_TRANSLATE_Y, 0],
      Extrapolation.CLAMP
    );

    return { transform: [{ scale }, { translateY }] };
  });

  // English: Translates the discrete sprite counter below the zoomed hero without scaling its typography
  // Español: Traslada el contador discreto de sprites bajo el hero ampliado sin escalar su tipografía
  const animatedCounterStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [0, initialScrollOffset],
      [EXPANDED_COUNTER_TRANSLATE_Y, 0],
      Extrapolation.CLAMP
    );

    return { transform: [{ translateY }] };
  });

  return {
    scrollRef,
    fullHeaderHeight,
    snapOffsets: [0, initialScrollOffset, maxScrollOffset] as const,
    scrollHandler,
    ghostHeaderStyle,
    animatedImageStyle,
    animatedCounterStyle,
    isHeroVisible,
    markReady: () => setIsReady(true),
  };
};
