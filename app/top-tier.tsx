import React from 'react';
import { Stack } from 'expo-router';
import { TopTierContainer } from '@/features/top-tier';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the Top Tier base stats ranking
// Español: Envoltorio ligero de ruta que renderiza el ranking de estadísticas base Top Tier
export default function TopTierRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.topTier'), headerShown: false }} />
      <TopTierContainer />
    </>
  );
}
