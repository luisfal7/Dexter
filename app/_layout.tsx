import React from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { asyncStoragePersister, queryClient } from '@/shared/api';
import { initI18n, useSyncAppLanguage } from '@/shared/i18n';
import { colors } from '@/shared/theme';

// English: Ensure i18next is initialized once at application boot before rendering routes
// Español: Asegura que i18next se inicialice una sola vez al arrancar la app antes de renderizar rutas
initI18n();

// English: Static layout styles and persistence options kept outside render for referential stability
// Español: Estilos estáticos de layout y opciones de persistencia fuera del render para estabilidad referencial
const ROOT_CONTAINER_STYLE = { flex: 1 } as const;

// English: Matches app.json splash backgroundColor (#ffffff via colors.background) to prevent cold-start flash
// Español: Coincide con splash.backgroundColor de app.json (#ffffff vía colors.background) para evitar parpadeo al arrancar
const BOOT_PLACEHOLDER_STYLE = { flex: 1, backgroundColor: colors.background } as const;
const QUERY_PERSIST_OPTIONS = { persister: asyncStoragePersister };

// English: Root Expo Router layout providing gestures, persisted query cache, language sync, safe areas, and stack defaults
// Español: Layout raíz de Expo Router que provee gestos, caché persistida, sincronización de idioma, áreas seguras y opciones base del Stack
export default function RootLayout(): React.JSX.Element {
  const { isLanguageReady } = useSyncAppLanguage();

  return (
    <GestureHandlerRootView style={ROOT_CONTAINER_STYLE}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={QUERY_PERSIST_OPTIONS}
      >
        <SafeAreaProvider>
          <StatusBar style="dark" />
          {isLanguageReady ? (
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.textPrimary,
              }}
            >
              <Stack.Screen name="index" />
            </Stack>
          ) : (
            <View style={BOOT_PLACEHOLDER_STYLE} />
          )}
        </SafeAreaProvider>
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  );
}
