import React from 'react';
import { Stack } from 'expo-router';
import { CompareContainer } from '@/features/compare';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the Pokémon Comparison screen
// Español: Envoltorio ligero de ruta que renderiza la pantalla de Comparativa de Pokémon
export default function CompareRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.compare'), headerShown: false }} />
      <CompareContainer />
    </>
  );
}
