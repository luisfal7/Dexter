import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useCompareStore } from '@/features/compare';
import { asyncStoragePersister, queryClient } from '@/shared/api';
import { FloatingTabBar, TabBarVisibilityProvider } from '@/shared/components';
import { initI18n, useSyncAppLanguage } from '@/shared/i18n';
import { AppThemeProvider, useTheme } from '@/shared/theme';

// English: Ensure i18next is initialized once at application boot before rendering routes
// Español: Asegura que i18next se inicialice una sola vez al arrancar la app antes de renderizar rutas
initI18n();

// English: Stable persistence options kept outside render for referential stability
// Español: Opciones de persistencia estables fuera del render para mantener estabilidad referencial
const QUERY_PERSIST_OPTIONS = { persister: asyncStoragePersister };

// English: Inner root shell consuming reactive theme tokens and coordinating parallel boot hydration
// Español: Contenedor raíz interno que consume tokens de tema reactivos y coordina la hidratación inicial en paralelo
function RootLayoutContent(): React.JSX.Element {
  const { isLanguageReady } = useSyncAppLanguage();
  const { colors, isDark, statusBarStyle, isThemeReady } = useTheme();
  const compareCount = useCompareStore((state) => state.selectedPokemon.length);
  const [hasBooted, setHasBooted] = useState<boolean>(() => isLanguageReady && isThemeReady);

  // English: Monotonic boot latch so live theme or language switches never unmount the navigation Stack
  // Español: Cerrojo monotónico de arranque para que cambios en vivo de tema o idioma jamás desmonten el Stack
  useEffect(() => {
    if (!hasBooted && isLanguageReady && isThemeReady) {
      setHasBooted(true);
    }
  }, [hasBooted, isLanguageReady, isThemeReady]);

  const isBootReady = hasBooted || (isLanguageReady && isThemeReady);

  // English: Reactive root background preventing white flashes during cold boot and push/pop transitions
  // Español: Fondo raíz reactivo que evita destellos blancos en arranque en frío y transiciones push/pop
  const rootContainerStyle = useMemo(
    () => ({ flex: 1, backgroundColor: colors.background }),
    [colors.background]
  );

  // English: Synchronizes React Navigation native surfaces and stack transitions with the active palette
  // Español: Sincroniza las superficies nativas de React Navigation y transiciones del Stack con la paleta activa
  const navigationTheme = useMemo<NavigationTheme>(() => {
    const baseTheme = isDark ? DarkTheme : DefaultTheme;
    return {
      ...baseTheme,
      dark: isDark,
      colors: {
        ...baseTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.primary,
      },
    };
  }, [colors, isDark]);

  // English: Memoized stack screen defaults bound to active theme tokens
  // Español: Opciones base del Stack memoizadas y vinculadas a los tokens del tema activo
  const stackScreenOptions = useMemo(
    () => ({
      headerShown: false,
      contentStyle: { backgroundColor: colors.background },
      headerStyle: { backgroundColor: colors.surface },
      headerTintColor: colors.textPrimary,
    }),
    [colors]
  );

  return (
    <GestureHandlerRootView style={rootContainerStyle}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={QUERY_PERSIST_OPTIONS}
      >
        <SafeAreaProvider>
          <NavigationThemeProvider value={navigationTheme}>
            <StatusBar style={statusBarStyle} />
            {isBootReady ? (
              <TabBarVisibilityProvider>
                <Stack screenOptions={stackScreenOptions}>
                  <Stack.Screen name="(tabs)" />
                </Stack>
                <FloatingTabBar compareCount={compareCount} />
              </TabBarVisibilityProvider>
            ) : (
              <View style={rootContainerStyle} />
            )}
          </NavigationThemeProvider>
        </SafeAreaProvider>
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  );
}

// English: Root Expo Router layout providing reactive theming, gestures, persisted query cache, and navigation defaults
// Español: Layout raíz de Expo Router que provee tema reactivo, gestos, caché persistida y opciones base de navegación
export default function RootLayout(): React.JSX.Element {
  return (
    <AppThemeProvider>
      <RootLayoutContent />
    </AppThemeProvider>
  );
}
