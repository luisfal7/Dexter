import React from 'react';
import { Stack } from 'expo-router';
import { ItemsCatalogContainer } from '@/features/items';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the Items & Berries catalog screen
// Español: Envoltorio ligero de ruta que renderiza el catálogo de Objetos y Bayas
export default function ItemsRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.items'), headerShown: false }} />
      <ItemsCatalogContainer />
    </>
  );
}
