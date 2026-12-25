import React, { useCallback, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStatsJudge } from '../hooks';
import { ClassicJudgeGuideModal } from './ClassicJudgeGuideModal';
import { StatsJudgeView } from './StatsJudgeView';

// English: Strictly typed optional route parameters accepted when launched from a Pokémon detail screen
// Español: Parámetros opcionales de ruta estrictamente tipados al abrir desde una ficha de Pokémon
type StatsJudgeRouteParams = {
  pokemonId?: string;
  pokemonName?: string;
};

// English: Public props contract for the StatsJudgeContainer screen entry point
// Español: Contrato público de props para el punto de entrada de pantalla StatsJudgeContainer
export interface StatsJudgeContainerProps {
  pokemonId?: number | string;
  pokemonName?: string;
  testID?: string;
}

// English: Normalizes an optional route parameter that may arrive as a string array
// Español: Normaliza un parámetro opcional de ruta que puede llegar como arreglo de cadenas
const resolveParamValue = (value: string | string[] | undefined): string | null => {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
};

// English: Container connecting the zero-network useStatsJudge hook, route context, and classic guide modal
// Español: Contenedor que conecta el hook sin red useStatsJudge, el contexto de ruta y el modal de guía clásica
export const StatsJudgeContainer: React.FC<StatsJudgeContainerProps> = ({
  pokemonName: propPokemonName,
}) => {
  const router = useRouter();
  const routeParams = useLocalSearchParams<StatsJudgeRouteParams>();
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const resolvedPokemonName =
    resolveParamValue(propPokemonName) ?? resolveParamValue(routeParams.pokemonName);

  const {
    inputs,
    verdict,
    activePresetId,
    setStatRating,
    setStatExactValue,
    toggleStatExactMode,
    applyPreset,
    resetInputs,
  } = useStatsJudge();

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  // English: Opens the discrete classic Gen III-VI and Let's Go Judge reference modal
  // Español: Abre el modal discreto de referencia del Juez clásico de Gen III-VI y Let's Go
  const handleOpenClassicGuide = useCallback((): void => {
    setIsGuideOpen(true);
  }, []);

  // English: Closes the classic Judge reference modal
  // Español: Cierra el modal de referencia del Juez clásico
  const handleCloseClassicGuide = useCallback((): void => {
    setIsGuideOpen(false);
  }, []);

  return (
    <>
      <StatsJudgeView
        pokemonName={resolvedPokemonName}
        inputs={inputs}
        verdict={verdict}
        activePresetId={activePresetId}
        onSelectPreset={applyPreset}
        onReset={resetInputs}
        onSelectRating={setStatRating}
        onChangeExactValue={setStatExactValue}
        onToggleExactMode={toggleStatExactMode}
        onOpenClassicGuide={handleOpenClassicGuide}
        onBack={handleBack}
      />

      <ClassicJudgeGuideModal
        visible={isGuideOpen}
        onClose={handleCloseClassicGuide}
      />
    </>
  );
};
