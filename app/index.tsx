import React from 'react';
import { Stack } from 'expo-router';
import { HomeContainer } from '@/features/home';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the Home dashboard feature
// Español: Envoltorio ligero de ruta que renderiza el dashboard principal de Home
export default function HomeRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.home'), headerShown: false }} />
      <HomeContainer />
    </>
  );
}
