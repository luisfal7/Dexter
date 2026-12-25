import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

// English: Shared UI-thread coordination contract between PokemonNewsSheet and FloatingTabBar
// Español: Contrato compartido de coordinación en hilo UI entre PokemonNewsSheet y FloatingTabBar
export interface TabBarVisibilityContextValue {
  sheetExpandProgress: SharedValue<number>;
  isSheetExpanded: boolean;
  setSheetExpanded: (expanded: boolean) => void;
}

const TabBarVisibilityContext = createContext<TabBarVisibilityContextValue | null>(null);

// English: Provider mounted at the (tabs) layout root sharing BottomSheet expansion progress
// Español: Proveedor montado en la raíz de (tabs) que comparte el progreso de expansión de la hoja
export const TabBarVisibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const sheetExpandProgress = useSharedValue(0);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);

  // English: Updates discrete sheet expansion flag only when state changes to avoid redundant renders
  // Español: Actualiza la bandera discreta de expansión solo cuando cambia para evitar re-renders
  const setSheetExpanded = useCallback((expanded: boolean): void => {
    setIsSheetExpanded((prev) => (prev === expanded ? prev : expanded));
  }, []);

  const value = useMemo<TabBarVisibilityContextValue>(
    () => ({
      sheetExpandProgress,
      isSheetExpanded,
      setSheetExpanded,
    }),
    [isSheetExpanded, setSheetExpanded, sheetExpandProgress]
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

// English: Safe optional hook allowing PokemonNewsSheet to run inside or outside the (tabs) shell
// Español: Hook opcional seguro que permite ejecutar PokemonNewsSheet dentro o fuera del shell (tabs)
export const useOptionalTabBarVisibility = (): TabBarVisibilityContextValue | null => {
  return useContext(TabBarVisibilityContext);
};
