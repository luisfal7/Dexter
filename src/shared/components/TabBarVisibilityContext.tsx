import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

// English: Smooth show-reset animation duration in milliseconds when resetting scroll-hidden state
// Español: Duración suave en milisegundos al restablecer la visibilidad tras ocultar por scroll
const RESET_SCROLL_HIDE_DURATION_MS = 200;

// English: Shared UI-thread coordination contract combining Home sheet expansion and global scroll hide
// Español: Contrato compartido en hilo UI que combina la expansión del sheet en Home y el ocultado por scroll
export interface TabBarVisibilityContextValue {
  sheetExpandProgress: SharedValue<number>;
  isSheetExpanded: boolean;
  setSheetExpanded: (expanded: boolean) => void;
  scrollHideProgress: SharedValue<number>;
  isScrollHidden: boolean;
  setScrollHidden: (hidden: boolean) => void;
  resetScrollHide: () => void;
}

const TabBarVisibilityContext = createContext<TabBarVisibilityContextValue | null>(null);

// English: Global visibility provider coordinating PokemonNewsSheet and directional scroll auto-hide
// Español: Proveedor global de visibilidad coordinando PokemonNewsSheet y el auto-ocultado por scroll
export const TabBarVisibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const sheetExpandProgress = useSharedValue(0);
  const scrollHideProgress = useSharedValue(0);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);
  const [isScrollHidden, setIsScrollHidden] = useState(false);

  // English: Updates discrete sheet expansion flag only when state changes to avoid redundant renders
  // Español: Actualiza la bandera discreta de expansión solo cuando cambia para evitar re-renders
  const setSheetExpanded = useCallback((expanded: boolean): void => {
    setIsSheetExpanded((prev) => (prev === expanded ? prev : expanded));
  }, []);

  // English: Updates discrete scroll-hidden flag only on threshold crossings (0 renders during scroll)
  // Español: Actualiza la bandera discreta de ocultado por scroll solo en cruces de umbral (0 renders al hacer scroll)
  const setScrollHidden = useCallback((hidden: boolean): void => {
    setIsScrollHidden((prev) => (prev === hidden ? prev : hidden));
  }, []);

  // English: Smoothly restores tab bar visibility on route changes, tab switches, or list resets
  // Español: Restaura suavemente la visibilidad del Tab Bar al cambiar de ruta, pestaña o reiniciar listas
  const resetScrollHide = useCallback((): void => {
    scrollHideProgress.value = withTiming(0, { duration: RESET_SCROLL_HIDE_DURATION_MS });
    setIsScrollHidden((prev) => (prev ? false : prev));
  }, [scrollHideProgress]);

  const value = useMemo<TabBarVisibilityContextValue>(
    () => ({
      sheetExpandProgress,
      isSheetExpanded,
      setSheetExpanded,
      scrollHideProgress,
      isScrollHidden,
      setScrollHidden,
      resetScrollHide,
    }),
    [
      isScrollHidden,
      isSheetExpanded,
      resetScrollHide,
      scrollHideProgress,
      setScrollHidden,
      setSheetExpanded,
      sheetExpandProgress,
    ]
  );

  return (
    <TabBarVisibilityContext.Provider value={value}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
};

// English: Strict hook requiring an enclosing TabBarVisibilityProvider
// Español: Hook estricto que requiere un TabBarVisibilityProvider envolvente
export const useTabBarVisibility = (): TabBarVisibilityContextValue => {
  const context = useContext(TabBarVisibilityContext);
  if (!context) {
    throw new Error('useTabBarVisibility must be used within a TabBarVisibilityProvider');
  }
  return context;
};

// English: Safe optional hook allowing screens to run cleanly inside or outside the visibility provider
// Español: Hook opcional seguro que permite ejecutar pantallas dentro o fuera del proveedor de visibilidad
export const useOptionalTabBarVisibility = (): TabBarVisibilityContextValue | null => {
  return useContext(TabBarVisibilityContext);
};
