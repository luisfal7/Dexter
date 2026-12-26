import React from 'react';
import { Tabs } from 'expo-router';
import { useTranslation } from '@/shared/i18n';

// English: Static tab navigator options keeping headers hidden and enabling lazy first-visit mounting
// Español: Opciones estáticas del navegador de pestañas ocultando cabeceras y habilitando montaje perezoso
const TABS_SCREEN_OPTIONS = {
  headerShown: false,
  lazy: true,
} as const;

// English: Suppresses the built-in tab bar because the global FloatingTabBar lives in app/_layout.tsx
// Español: Suprime la barra integrada porque el FloatingTabBar global reside en app/_layout.tsx
const renderNullTabBar = (): null => null;

// English: Persistent root tab group keeping the 4 primary hub screens mounted in memory
// Español: Grupo raíz persistente de pestañas que mantiene montadas en memoria las 4 pantallas principales
export default function TabsLayout(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <Tabs
      detachInactiveScreens={false}
      screenOptions={TABS_SCREEN_OPTIONS}
      tabBar={renderNullTabBar}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="pokedex" options={{ title: t('tabs.pokedex') }} />
      <Tabs.Screen name="stats-judge" options={{ title: t('tabs.ivCheck') }} />
      <Tabs.Screen name="compare" options={{ title: t('tabs.compare') }} />
    </Tabs>
  );
}
