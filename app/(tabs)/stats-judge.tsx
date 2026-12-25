import React from 'react';
import { StatsJudgeContainer } from '@/features/stats-judge';

// English: Lightweight tab route wrapper rendering the persistent IV Check screen
// Español: Envoltorio ligero de pestaña que renderiza la pantalla persistente de IV Check
export default function StatsJudgeTabRoute(): React.JSX.Element {
  return <StatsJudgeContainer showBackButton={false} bottomTabClearance />;
}
