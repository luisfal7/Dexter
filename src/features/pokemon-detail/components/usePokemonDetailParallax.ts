import { useEffect, useRef, useState } from 'react';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { metrics } from '@/shared/theme';

// English: Parallax scroll ratios and hero image zoom thresholds for scroll-to-expand UX
// Español: Proporciones de desplazamiento paralaje y umbrales de zoom para la experiencia de expandir al deslizar
const FULL_HEADER_RATIO = 0.85;
const DEFAULT_VISIBLE_HEADER_RATIO = 0.55;
const COLLAPSED_VISIBLE_HEADER_RATIO = 0.1;
const EXPANDED_IMAGE_SCALE = 1.5;
const DEFAULT_IMAGE_SCALE = 1;
const EXPANDED_IMAGE_TRANSLATE_Y = 50;

// English: Pure UI animation hook encapsulating Reanimated parallax scroll-to-expand geometry
// Español: Hook puro de animación de UI que encapsula la geometría paralaje de Reanimated al deslizar
export const usePokemonDetailParallax = () => {
  const scrollRef = useRef<Animated.ScrollView>(null);
  const scrollY = useSharedValue(0);
  const [isReady, setIsReady] = useState(false);

  const fullHeaderHeight = metrics.screenHeight * FULL_HEADER_RATIO;
  const defaultVisibleHeader =
    metrics.screenHeight * DEFAULT_VISIBLE_HEADER_RATIO;
  const collapsedVisibleHeader =
    metrics.screenHeight * COLLAPSED_VISIBLE_HEADER_RATIO;
  const initialScrollOffset = fullHeaderHeight - defaultVisibleHeader;
  const maxScrollOffset = fullHeaderHeight - collapsedVisibleHeader;

  // English: Positions the expandable sheet at its default resting offset once layout completes
  // Español: Posiciona la hoja expandible en su desplazamiento inicial una vez completado el layout
  useEffect(() => {
    if (isReady && scrollRef.current) {
      scrollRef.current.scrollTo({ y: initialScrollOffset, animated: false });
    }
  }, [initialScrollOffset, isReady]);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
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

  return {
    scrollRef,
    fullHeaderHeight,
    snapOffsets: [0, initialScrollOffset, maxScrollOffset] as const,
    scrollHandler,
    ghostHeaderStyle,
    animatedImageStyle,
    markReady: () => setIsReady(true),
  };
};
