import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { asyncStoragePersister, queryClient } from '@/shared/api';
import { initI18n } from '@/shared/i18n';
import { colors } from '@/shared/theme';

// English: Ensure i18next is initialized once at application boot before rendering routes
// Español: Asegura que i18next se inicialice una sola vez al arrancar la app antes de renderizar rutas
initI18n();

// English: Static style and persistence options kept outside render to preserve referential stability
// Español: Estilo estático y opciones de persistencia fuera del render para preservar estabilidad referencial
const ROOT_CONTAINER_STYLE = { flex: 1 } as const;
const QUERY_PERSIST_OPTIONS = { persister: asyncStoragePersister };

// English: Root Expo Router layout providing gestures, persisted query cache, safe areas, and stack defaults
// Español: Layout raíz de Expo Router que provee gestos, caché de consultas persistida, áreas seguras y opciones base del Stack
export default function RootLayout(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={ROOT_CONTAINER_STYLE}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={QUERY_PERSIST_OPTIONS}
      >
        <SafeAreaProvider>
          <StatusBar style="dark" />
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
        </SafeAreaProvider>
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  );
}
