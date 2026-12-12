import { useCallback, useEffect, useState } from 'react';
import {
  Keyboard,
  Platform,
  useWindowDimensions,
  type KeyboardEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '@/shared/theme';

// English: Fallback layout measurements and responsive bounds for the search overlay panel
// Español: Medidas de respaldo y límites responsivos para el panel superpuesto de búsqueda
const DEFAULT_HEADER_HEIGHT = 75;
const DEFAULT_META_BAR_HEIGHT = 33;
const PANEL_VERTICAL_MARGINS = spacing.sm + spacing.base;
const MAX_EXPANDED_VIEWPORT_RATIO = 0.85;
const MIN_PANEL_HEIGHT = 200;
const MIN_LIST_HEIGHT = 120;

// English: Return contract for the private useSearchOverlayHeight UI layout hook
// Español: Contrato de retorno para el hook privado de layout UI useSearchOverlayHeight
export interface UseSearchOverlayHeightReturn {
  maxPanelHeight: number;
  maxListHeight: number;
  onHeaderLayout: (event: LayoutChangeEvent) => void;
  onMetaBarLayout: (event: LayoutChangeEvent) => void;
}

// English: Private UI layout hook computing keyboard-aware max panel and list heights for PokemonSearchOverlay
// Español: Hook privado de layout UI que calcula las alturas máximas del panel y lista según el teclado en PokemonSearchOverlay
export const useSearchOverlayHeight = (
  isOpen: boolean,
  hasMetaBar: boolean
): UseSearchOverlayHeightReturn => {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(DEFAULT_HEADER_HEIGHT);
  const [metaBarHeight, setMetaBarHeight] = useState(DEFAULT_META_BAR_HEIGHT);

  // English: Tracks active keyboard height while the overlay is open and cleans up listeners reliably
  // Español: Monitorea la altura activa del teclado mientras el modal está abierto y limpia los listeners de forma segura
  useEffect(() => {
    if (!isOpen) {
      setKeyboardHeight(0);
      return;
    }

    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const handleShow = (event: KeyboardEvent): void => {
      setKeyboardHeight(event.endCoordinates.height);
    };

    const handleHide = (): void => {
      setKeyboardHeight(0);
    };

    const showSubscription = Keyboard.addListener(showEvent, handleShow);
    const hideSubscription = Keyboard.addListener(hideEvent, handleHide);

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [isOpen]);

  // English: Captures the measured height of the overlay search header
  // Español: Captura la altura medida de la cabecera de búsqueda del modal
  const onHeaderLayout = useCallback((event: LayoutChangeEvent): void => {
    const nextHeight = Math.round(event.nativeEvent.layout.height);
    if (nextHeight > 0) {
      setHeaderHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    }
  }, []);

  // English: Captures the measured height of the optional results count metadata bar
  // Español: Captura la altura medida de la barra opcional de metadatos de conteo
  const onMetaBarLayout = useCallback((event: LayoutChangeEvent): void => {
    const nextHeight = Math.round(event.nativeEvent.layout.height);
    if (nextHeight > 0) {
      setMetaBarHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    }
  }, []);

  const bottomExclusion = Math.max(insets.bottom, keyboardHeight);
  const availableViewport =
    windowHeight - insets.top - bottomExclusion - PANEL_VERTICAL_MARGINS;
  const targetCap =
    keyboardHeight > 0
      ? availableViewport
      : availableViewport * MAX_EXPANDED_VIEWPORT_RATIO;

  const maxPanelHeight = Math.max(MIN_PANEL_HEIGHT, Math.floor(targetCap));
  const activeMetaHeight = hasMetaBar ? metaBarHeight : 0;
  const maxListHeight = Math.max(
    MIN_LIST_HEIGHT,
    Math.floor(maxPanelHeight - headerHeight - activeMetaHeight)
  );

  return {
    maxPanelHeight,
    maxListHeight,
    onHeaderLayout,
    onMetaBarLayout,
  };
};
