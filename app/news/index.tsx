import React from 'react';
import { Stack } from 'expo-router';
import { NewsListContainer } from '@/features/news';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the Pokémon news feed screen
// Español: Envoltorio ligero de ruta que renderiza la pantalla de noticias Pokémon
export default function NewsRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.news'), headerShown: false }} />
      <NewsListContainer />
    </>
  );
}
