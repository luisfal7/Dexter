import { useCallback, useEffect, useRef, useState } from 'react';
import Animated, {
  Extrapolation, interpolate, runOnJS, useAnimatedScrollHandler,
  useAnimatedStyle, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BOTTOM_BOUNCE_TOLERANCE, HIDE_DURATION_MS, HIDE_SCROLL_DELTA, MIN_SCROLLABLE_OVERFLOW,
  SHOW_DURATION_MS, SHOW_SCROLL_DELTA, TOP_ALWAYS_VISIBLE_OFFSET, useOptionalTabBarVisibility,
} from '@/shared/components';
import { metrics, spacing } from '@/shared/theme';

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

// English: Pure UI animation hook encapsulating Reanimated parallax, hero visibility, and tab-bar scroll hide
// Español: Hook puro de animación UI que encapsula paralaje Reanimated, visibilidad hero y ocultado del Tab Bar
export const usePokemonDetailParallax = () => {
  const insets = useSafeAreaInsets();
  const tabBarVisibility = useOptionalTabBarVisibility();
  const scrollHideProgress = tabBarVisibility?.scrollHideProgress;
  const isScrollHidden = tabBarVisibility?.isScrollHidden ?? false;
  const setScrollHidden = tabBarVisibility?.setScrollHidden;
  const resetScrollHide = tabBarVisibility?.resetScrollHide;

  const scrollRef = useRef<Animated.ScrollView>(null);
  const scrollY = useSharedValue(0);
  const isHeroVisibleShared = useSharedValue(true);
  const isReadyShared = useSharedValue(false);
  const lastOffsetYShared = useSharedValue(0);
  const accumulatedDeltaShared = useSharedValue(0);
  const isTabBarHiddenShared = useSharedValue(false);
  const [isReady, setIsReady] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  const fullHeaderHeight = metrics.screenHeight * FULL_HEADER_RATIO;
  const defaultVisibleHeader = metrics.screenHeight * DEFAULT_VISIBLE_HEADER_RATIO;
  const collapsedVisibleHeader = metrics.screenHeight * COLLAPSED_VISIBLE_HEADER_RATIO;
  const initialScrollOffset = fullHeaderHeight - defaultVisibleHeader;
  const maxScrollOffset = fullHeaderHeight - collapsedVisibleHeader;
  const heroHiddenThreshold =
    initialScrollOffset + (maxScrollOffset - initialScrollOffset) * HERO_HIDDEN_PROGRESS_THRESHOLD;
  const topVisibleThreshold = initialScrollOffset + TOP_ALWAYS_VISIBLE_OFFSET;
  const bottomClearance = metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs);

  // English: Positions the expandable sheet at its resting offset before enabling directional tab-bar hide
  // Español: Posiciona la hoja expandible en su desplazamiento inicial antes de activar el ocultado direccional
  useEffect(() => {
    if (isReady && scrollRef.current) {
      scrollRef.current.scrollTo({ y: initialScrollOffset, animated: false });
      lastOffsetYShared.value = initialScrollOffset;
      accumulatedDeltaShared.value = 0;
      isTabBarHiddenShared.value = false;
      isReadyShared.value = true;
    }
  }, [accumulatedDeltaShared, initialScrollOffset, isReady, isReadyShared, isTabBarHiddenShared, lastOffsetYShared]);

  // English: Keeps worklet hidden flag aligned when route changes or detail tab switches restore the tab bar
  // Español: Mantiene alineada la bandera del worklet cuando cambios de ruta o pestañas restauran el Tab Bar
  useEffect(() => {
    if (!isScrollHidden && isTabBarHiddenShared.value) {
      isTabBarHiddenShared.value = false;
      accumulatedDeltaShared.value = 0;
    }
  }, [accumulatedDeltaShared, isScrollHidden, isTabBarHiddenShared]);

  const notifyTabBarHidden = useCallback((hidden: boolean): void => { setScrollHidden?.(hidden); }, [setScrollHidden]);

  const resetTabBar = useCallback((): void => {
    isTabBarHiddenShared.value = false;
    accumulatedDeltaShared.value = 0;
    resetScrollHide?.();
  }, [accumulatedDeltaShared, isTabBarHiddenShared, resetScrollHide]);

  // English: Tracks scroll offset on UI thread for parallax, hero threshold, and anti-jitter tab-bar auto-hide
  // Español: Rastrea el scroll en hilo UI para paralaje, umbral hero y auto-ocultado anti-parpadeo del Tab Bar
  const scrollHandler = useAnimatedScrollHandler((event) => {
    const offsetY = event.contentOffset.y;
    scrollY.value = offsetY;

    const nextHeroVisible = offsetY < heroHiddenThreshold;
    if (nextHeroVisible !== isHeroVisibleShared.value) {
      isHeroVisibleShared.value = nextHeroVisible;
      runOnJS(setIsHeroVisible)(nextHeroVisible);
    }

    if (!isReadyShared.value || !scrollHideProgress) return;
    if (offsetY < 0) return;

    const contentHeight = event.contentSize.height;
    const viewportHeight = event.layoutMeasurement.height;
    if (contentHeight > 0 && viewportHeight > 0) {
      if (contentHeight - viewportHeight < MIN_SCROLLABLE_OVERFLOW) return;
      if (offsetY + viewportHeight >= contentHeight - BOTTOM_BOUNCE_TOLERANCE) {
        lastOffsetYShared.value = offsetY;
        accumulatedDeltaShared.value = 0;
        return;
      }
    }

    if (offsetY <= topVisibleThreshold) {
      lastOffsetYShared.value = offsetY;
      accumulatedDeltaShared.value = 0;
      if (isTabBarHiddenShared.value) {
        isTabBarHiddenShared.value = false;
        scrollHideProgress.value = withTiming(0, { duration: SHOW_DURATION_MS });
        runOnJS(notifyTabBarHidden)(false);
      }
      return;
    }

    const delta = offsetY - lastOffsetYShared.value;
    lastOffsetYShared.value = offsetY;
    if (delta === 0) return;

    const prevAcc = accumulatedDeltaShared.value;
    const nextAcc = (prevAcc > 0 && delta > 0) || (prevAcc < 0 && delta < 0) ? prevAcc + delta : delta;

    if (nextAcc > HIDE_SCROLL_DELTA && !isTabBarHiddenShared.value) {
      accumulatedDeltaShared.value = 0;
      isTabBarHiddenShared.value = true;
      scrollHideProgress.value = withTiming(1, { duration: HIDE_DURATION_MS });
      runOnJS(notifyTabBarHidden)(true);
    } else if (nextAcc < -SHOW_SCROLL_DELTA && isTabBarHiddenShared.value) {
      accumulatedDeltaShared.value = 0;
      isTabBarHiddenShared.value = false;
      scrollHideProgress.value = withTiming(0, { duration: SHOW_DURATION_MS });
      runOnJS(notifyTabBarHidden)(false);
    } else {
      accumulatedDeltaShared.value = nextAcc;
    }
  });

  const ghostHeaderStyle = useAnimatedStyle(() => ({ transform: [{ translateY: scrollY.value }] }));

  const animatedImageStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(scrollY.value, [0, initialScrollOffset], [EXPANDED_IMAGE_SCALE, DEFAULT_IMAGE_SCALE], Extrapolation.CLAMP) },
      { translateY: interpolate(scrollY.value, [0, initialScrollOffset], [EXPANDED_IMAGE_TRANSLATE_Y, 0], Extrapolation.CLAMP) },
    ],
  }));

  // English: Translates the discrete sprite counter below the zoomed hero without scaling its typography
  // Español: Traslada el contador discreto de sprites bajo el hero ampliado sin escalar su tipografía
  const animatedCounterStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(scrollY.value, [0, initialScrollOffset], [EXPANDED_COUNTER_TRANSLATE_Y, 0], Extrapolation.CLAMP) }],
  }));

  return {
    scrollRef, fullHeaderHeight, snapOffsets: [0, initialScrollOffset, maxScrollOffset] as const,
    scrollHandler, ghostHeaderStyle, animatedImageStyle, animatedCounterStyle,
    isHeroVisible, bottomClearance, resetTabBar, markReady: () => setIsReady(true),
  };
};
