import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Appearance, AppState, useColorScheme, type AppStateStatus } from 'react-native';
import { useThemeStore } from '@/shared/store';
import { resolveEffectiveTheme, type ResolvedTheme, type ThemePreference } from '@/shared/types';
import { darkColors, lightColors, type ColorPalette } from './colors';
import { createShadows, type ShadowPalette } from './shadows';

// English: Failsafe timeout ensuring boot hydration never stalls if AsyncStorage is slow or unavailable
// Español: Tiempo límite de respaldo que evita bloqueos de hidratación si AsyncStorage tarda o falla
const THEME_HYDRATION_FAILSAFE_MS = 1500;

// English: Precomputed shadow palettes avoiding allocations on theme switches or list renders
// Español: Paletas de sombras precalculadas que evitan asignaciones al cambiar tema o renderizar listas
const LIGHT_SHADOWS: ShadowPalette = createShadows(lightColors, false);
const DARK_SHADOWS: ShadowPalette = createShadows(darkColors, true);

// English: Style factory signature accepted by the O(1) WeakMap-cached useThemedStyles hook
// Español: Firma de fábrica de estilos aceptada por el hook useThemedStyles con caché WeakMap O(1)
export type ThemedStyleFactory<T> = (
  colors: ColorPalette,
  isDark: boolean,
  shadows: ShadowPalette
) => T;

// English: Reactive theme contract exposed through AppThemeProvider and useTheme
// Español: Contrato de tema reactivo expuesto mediante AppThemeProvider y useTheme
export interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  systemTheme: ResolvedTheme;
  isDark: boolean;
  colors: ColorPalette;
  shadows: ShadowPalette;
  statusBarStyle: 'light' | 'dark';
  keyboardAppearance: 'light' | 'dark';
  isThemeReady: boolean;
  setPreference: (preference: ThemePreference) => void;
}

// English: Module-scoped WeakMap caching compiled StyleSheet objects once per (factory, theme) pair
// Español: WeakMap a nivel de módulo que cachea StyleSheets compilados una sola vez por par (fábrica, tema)
const styleCache = new WeakMap<object, { light?: unknown; dark?: unknown }>();

// English: Normalizes nullable native color scheme values into a concrete ResolvedTheme
// Español: Normaliza valores nulos del esquema nativo en un ResolvedTheme concreto
const normalizeOsScheme = (scheme: string | null | undefined): ResolvedTheme => {
  return scheme === 'dark' ? 'dark' : 'light';
};

// English: Defensively aligns native Appearance surfaces without breaking unsupported runtimes
// Español: Alinea de forma defensiva las superficies nativas de Appearance sin romper entornos no soportados
const applyNativeColorScheme = (preference: ThemePreference): void => {
  try {
    if (typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme(preference === 'system' ? null : preference);
    }
  } catch {
    // English: Ignore runtime environments where native setColorScheme is unavailable
    // Español: Ignora entornos de ejecución donde setColorScheme nativo no esté disponible
  }
};

const DEFAULT_THEME_CONTEXT: ThemeContextValue = {
  preference: 'system',
  resolvedTheme: 'light',
  systemTheme: 'light',
  isDark: false,
  colors: lightColors,
  shadows: LIGHT_SHADOWS,
  statusBarStyle: 'dark',
  keyboardAppearance: 'light',
  isThemeReady: true,
  setPreference: (): void => undefined,
};

const ThemeContext = createContext<ThemeContextValue>(DEFAULT_THEME_CONTEXT);

// English: Root theme provider synchronizing persisted user preference with live OS appearance changes
// Español: Proveedor raíz de tema que sincroniza la preferencia persistida con cambios en vivo del SO
export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const preference = useThemeStore((state) => state.preference);
  const hasHydrated = useThemeStore((state) => state.hasHydrated);
  const setPreference = useThemeStore((state) => state.setPreference);
  const rnColorScheme = useColorScheme();
  const [osTheme, setOsTheme] = useState<ResolvedTheme>(() =>
    normalizeOsScheme(Appearance.getColorScheme() ?? rnColorScheme)
  );
  const [hydrationTimedOut, setHydrationTimedOut] = useState(false);
  const preferenceRef = useRef<ThemePreference>(preference);
  const lastAppliedPreferenceRef = useRef<ThemePreference | null>(null);
  preferenceRef.current = preference;

  // English: Monotonic failsafe ensuring theme readiness never blocks startup beyond 1500 ms
  // Español: Respaldo monotónico que garantiza que la preparación del tema nunca bloquee el arranque > 1500 ms
  useEffect(() => {
    if (hasHydrated) return;
    const timer = setTimeout(() => { setHydrationTimedOut(true); }, THEME_HYDRATION_FAILSAFE_MS);
    return (): void => { clearTimeout(timer); };
  }, [hasHydrated]);

  // English: Applies native Appearance override once per preference change to avoid redundant Android re-layouts
  // Español: Aplica el override nativo de Appearance una vez por cambio de preferencia evitando repintados en Android
  useEffect(() => {
    if (lastAppliedPreferenceRef.current === preference) return;
    lastAppliedPreferenceRef.current = preference;
    applyNativeColorScheme(preference);
  }, [preference]);

  // English: Keeps live OS theme synced only while preference is 'system' without re-invoking setColorScheme
  // Español: Sincroniza el esquema real del SO solo en modo 'system' sin volver a invocar setColorScheme
  useEffect(() => {
    if (preference === 'system') {
      setOsTheme(normalizeOsScheme(Appearance.getColorScheme() ?? rnColorScheme));
    }
  }, [preference, rnColorScheme]);

  // English: Subscribes to foreground Appearance changes and AppState resumes without overriding manual modes
  // Español: Se suscribe a cambios de Appearance en primer plano y retornos de AppState sin pisar modos manuales
  useEffect(() => {
    const appearanceSub = Appearance.addChangeListener(({ colorScheme }) => {
      if (preferenceRef.current === 'system') {
        setOsTheme(normalizeOsScheme(colorScheme));
      }
    });
    const appStateSub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active' && preferenceRef.current === 'system') {
        setOsTheme(normalizeOsScheme(Appearance.getColorScheme()));
      }
    });
    return (): void => {
      appearanceSub.remove();
      appStateSub.remove();
    };
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const resolvedTheme = resolveEffectiveTheme(preference, osTheme);
    const isDark = resolvedTheme === 'dark';
    return {
      preference,
      resolvedTheme,
      systemTheme: osTheme,
      isDark,
      colors: isDark ? darkColors : lightColors,
      shadows: isDark ? DARK_SHADOWS : LIGHT_SHADOWS,
      statusBarStyle: isDark ? 'light' : 'dark',
      keyboardAppearance: isDark ? 'dark' : 'light',
      isThemeReady: hasHydrated || hydrationTimedOut,
      setPreference,
    };
  }, [preference, osTheme, hasHydrated, hydrationTimedOut, setPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// English: Returns the active reactive theme context (colors, shadows, preference, and native flags)
// Español: Devuelve el contexto de tema reactivo activo (colores, sombras, preferencia y banderas nativas)
export const useTheme = (): ThemeContextValue => useContext(ThemeContext);

// English: Resolves and O(1)-caches themed StyleSheet factories per (factory, isDark) pair
// Español: Resuelve y cachea en O(1) fábricas de StyleSheet por par (fábrica, isDark)
export const useThemedStyles = <T,>(factory: ThemedStyleFactory<T>): T => {
  const { colors, isDark, shadows } = useTheme();
  let entry = styleCache.get(factory);
  if (!entry) {
    entry = {};
    styleCache.set(factory, entry);
  }
  const slot = isDark ? 'dark' : 'light';
  if (entry[slot] === undefined) {
    entry[slot] = factory(colors, isDark, shadows);
  }
  return entry[slot] as T;
};
