import React, { useCallback } from 'react';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Tabs } from 'expo-router';
import { useCompareStore } from '@/features/compare';
import { FloatingTabBar, TabBarVisibilityProvider } from '@/shared/components';
import { useTranslation } from '@/shared/i18n';

// English: Static tab navigator options keeping headers hidden and enabling lazy first-visit mounting
// Español: Opciones estáticas del navegador de pestañas ocultando cabeceras y habilitando montaje perezoso
const TABS_SCREEN_OPTIONS = {
  headerShown: false,
  lazy: true,
} as const;

// English: Persistent root tab group coordinating the floating capsule tab bar across the 4 primary screens
// Español: Grupo raíz persistente de pestañas que coordina la barra flotante en las 4 pantallas principales
export default function TabsLayout(): React.JSX.Element {
  const { t } = useTranslation();
  const compareCount = useCompareStore((state) => state.selectedPokemon.length);

  // English: Memoized custom tab bar renderer passing the live Compare selection counter
  // Español: Renderizador memoizado de la barra flotante pasando el contador vivo de Comparativa
  const renderFloatingTabBar = useCallback(
    (props: BottomTabBarProps): React.JSX.Element => (
      <FloatingTabBar {...props} compareCount={compareCount} />
    ),
    [compareCount]
  );

  return (
    <TabBarVisibilityProvider>
      <Tabs
        detachInactiveScreens={false}
        screenOptions={TABS_SCREEN_OPTIONS}
        tabBar={renderFloatingTabBar}
      >
        <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
        <Tabs.Screen name="pokedex" options={{ title: t('tabs.pokedex') }} />
        <Tabs.Screen name="stats-judge" options={{ title: t('tabs.ivCheck') }} />
        <Tabs.Screen name="compare" options={{ title: t('tabs.compare') }} />
      </Tabs>
    </TabBarVisibilityProvider>
  );
}
