import React from 'react';
import { Stack } from 'expo-router';
import { FavoritesContainer } from '@/features/favorites';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the persisted favorites collection
// Español: Envoltorio ligero de ruta que renderiza la colección persistida de favoritos
export default function FavoritesRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.favorites'), headerShown: false }} />
      <FavoritesContainer />
    </>
  );
}
