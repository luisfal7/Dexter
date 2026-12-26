import { useCallback, useEffect, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { metrics, spacing } from '@/shared/theme';
import { useOptionalTabBarVisibility } from './TabBarVisibilityContext';

// English: Anti-jitter directional scroll hysteresis and animation timing constants
// Español: Constantes de histéresis direccional anti-parpadeo y tiempos de animación al hacer scroll
export const HIDE_SCROLL_DELTA = 12;
export const SHOW_SCROLL_DELTA = 8;
export const TOP_ALWAYS_VISIBLE_OFFSET = 16;
export const BOTTOM_BOUNCE_TOLERANCE = 24;
export const MIN_SCROLLABLE_OVERFLOW = 32;
export const HIDE_DURATION_MS = 220;
export const SHOW_DURATION_MS = 200;
export const SCROLL_EVENT_THROTTLE_MS = 16;

// English: Pure directional scroll tracker state and evaluation contracts
// Español: Contratos de estado y evaluación del rastreador puro de scroll direccional
export interface TabBarScrollTrackerState {
  readonly lastOffsetY: number;
  readonly accumulatedDelta: number;
  readonly isHidden: boolean;
}

export interface TabBarScrollStepInput {
  readonly offsetY: number;
  readonly contentHeight: number;
  readonly viewportHeight: number;
  readonly topThreshold?: number;
  readonly state: TabBarScrollTrackerState;
}

export interface TabBarScrollStepResult {
  readonly nextState: TabBarScrollTrackerState;
  readonly action: 'none' | 'hide' | 'show';
}

// English: Pure anti-jitter directional scroll evaluator testable offline without React Native runtime
// Español: Evaluador puro de scroll direccional anti-parpadeo verificable offline sin runtime de React Native
export const evaluateTabBarScrollStep = ({
  offsetY,
  contentHeight,
  viewportHeight,
  topThreshold = TOP_ALWAYS_VISIBLE_OFFSET,
  state,
}: TabBarScrollStepInput): TabBarScrollStepResult => {
  if (offsetY < 0) return { nextState: state, action: 'none' };

  if (contentHeight > 0 && viewportHeight > 0) {
    if (contentHeight - viewportHeight < MIN_SCROLLABLE_OVERFLOW) {
      return {
        nextState: { lastOffsetY: offsetY, accumulatedDelta: 0, isHidden: false },
        action: state.isHidden ? 'show' : 'none',
      };
    }
    if (offsetY + viewportHeight >= contentHeight - BOTTOM_BOUNCE_TOLERANCE) {
      return {
        nextState: { lastOffsetY: offsetY, accumulatedDelta: 0, isHidden: state.isHidden },
        action: 'none',
      };
    }
  }

  if (offsetY <= topThreshold) {
    return {
      nextState: { lastOffsetY: offsetY, accumulatedDelta: 0, isHidden: false },
      action: state.isHidden ? 'show' : 'none',
    };
  }

  const delta = offsetY - state.lastOffsetY;
  if (delta === 0) return { nextState: state, action: 'none' };

  const sameDirection =
    (state.accumulatedDelta > 0 && delta > 0) || (state.accumulatedDelta < 0 && delta < 0);
  const accumulatedDelta = sameDirection ? state.accumulatedDelta + delta : delta;

  if (accumulatedDelta > HIDE_SCROLL_DELTA && !state.isHidden) {
    return { nextState: { lastOffsetY: offsetY, accumulatedDelta: 0, isHidden: true }, action: 'hide' };
  }
  if (accumulatedDelta < -SHOW_SCROLL_DELTA && state.isHidden) {
    return { nextState: { lastOffsetY: offsetY, accumulatedDelta: 0, isHidden: false }, action: 'show' };
  }

  return { nextState: { lastOffsetY: offsetY, accumulatedDelta, isHidden: state.isHidden }, action: 'none' };
};

// English: Optional configuration and return contract for the shared useTabBarScroll hook
// Español: Configuración opcional y contrato de retorno para el hook compartido useTabBarScroll
export interface UseTabBarScrollOptions {
  topThreshold?: number;
}

export interface UseTabBarScrollReturn {
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  scrollEventThrottle: number;
  bottomClearance: number;
  resetTabBar: () => void;
}

// English: Zero-rerender directional scroll hook coordinating FloatingTabBar auto-hide and bottom clearance
// Español: Hook de scroll direccional sin re-renders que coordina el auto-ocultado y el margen inferior del Tab Bar
export const useTabBarScroll = (options?: UseTabBarScrollOptions): UseTabBarScrollReturn => {
  const topThreshold = options?.topThreshold ?? TOP_ALWAYS_VISIBLE_OFFSET;
  const insets = useSafeAreaInsets();
  const tabBarVisibility = useOptionalTabBarVisibility();
  const scrollHideProgress = tabBarVisibility?.scrollHideProgress;
  const isScrollHidden = tabBarVisibility?.isScrollHidden ?? false;
  const setScrollHidden = tabBarVisibility?.setScrollHidden;
  const resetScrollHide = tabBarVisibility?.resetScrollHide;

  const trackerRef = useRef<TabBarScrollTrackerState>({ lastOffsetY: 0, accumulatedDelta: 0, isHidden: false });

  // English: Syncs local ref when route changes or external actions restore tab bar visibility
  // Español: Sincroniza la referencia local cuando cambios de ruta o acciones externas restauran el Tab Bar
  useEffect(() => {
    if (!isScrollHidden && trackerRef.current.isHidden) {
      trackerRef.current = { ...trackerRef.current, accumulatedDelta: 0, isHidden: false };
    }
  }, [isScrollHidden]);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
      if (!scrollHideProgress || !setScrollHidden) return;
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const { nextState, action } = evaluateTabBarScrollStep({
        offsetY: contentOffset.y,
        contentHeight: contentSize.height,
        viewportHeight: layoutMeasurement.height,
        topThreshold,
        state: trackerRef.current,
      });
      trackerRef.current = nextState;

      if (action === 'hide') {
        scrollHideProgress.value = withTiming(1, { duration: HIDE_DURATION_MS });
        setScrollHidden(true);
      } else if (action === 'show') {
        scrollHideProgress.value = withTiming(0, { duration: SHOW_DURATION_MS });
        setScrollHidden(false);
      }
    },
    [scrollHideProgress, setScrollHidden, topThreshold]
  );

  const resetTabBar = useCallback((): void => {
    trackerRef.current = { lastOffsetY: 0, accumulatedDelta: 0, isHidden: false };
    resetScrollHide?.();
  }, [resetScrollHide]);

  const bottomClearance = metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs);

  return { onScroll, scrollEventThrottle: SCROLL_EVENT_THROTTLE_MS, bottomClearance, resetTabBar };
};
