import React from 'react';
import { Stack } from 'expo-router';
import { GenerationsListContainer } from '@/features/pokedex';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the Pokémon generations catalog
// Español: Envoltorio ligero de ruta que renderiza el catálogo de generaciones Pokémon
export default function GenerationsRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.generations'), headerShown: false }} />
      <GenerationsListContainer />
    </>
  );
}
