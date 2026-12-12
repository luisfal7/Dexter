import React from 'react';
import { Stack } from 'expo-router';
import { TypeListContainer } from '@/features/pokedex';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the Pokémon elemental types catalog
// Español: Envoltorio ligero de ruta que renderiza el catálogo de tipos elementales Pokémon
export default function TypesRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.types'), headerShown: false }} />
      <TypeListContainer />
    </>
  );
}
