import React from 'react';
import { CompareContainer } from '@/features/compare';

// English: Lightweight tab route wrapper rendering the persistent Pokémon Comparison screen
// Español: Envoltorio ligero de pestaña que renderiza la pantalla persistente de Comparativa de Pokémon
export default function CompareTabRoute(): React.JSX.Element {
  return <CompareContainer showBackButton={false} bottomTabClearance />;
}
