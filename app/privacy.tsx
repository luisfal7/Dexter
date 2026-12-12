import React from 'react';
import { Stack } from 'expo-router';
import { PrivacyPolicyContainer } from '@/features/legal';
import { useTranslation } from '@/shared/i18n';

// English: Lightweight route wrapper rendering the privacy policy legal screen
// Español: Envoltorio ligero de ruta que renderiza la pantalla legal de política de privacidad
export default function PrivacyPolicyRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen options={{ title: t('screens.privacy'), headerShown: false }} />
      <PrivacyPolicyContainer />
    </>
  );
}
