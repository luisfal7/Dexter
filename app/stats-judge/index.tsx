import React from 'react';
import { Stack } from 'expo-router';
import { StatsJudgeContainer } from '@/features/stats-judge';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the IV Stats Judge screen
// Español: Envoltorio ligero de ruta que renderiza la pantalla del Juez de IVs
export default function StatsJudgeRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.statsJudge'), headerShown: false }} />
      <StatsJudgeContainer />
    </>
  );
}
