import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useIvReverseCalculator, useStatsJudge } from '../hooks';
import type { PokemonNatureId, SelectedJudgePokemon } from '../types';
import { ClassicJudgeGuideModal } from './ClassicJudgeGuideModal';
import { IvReverseCalculatorSection } from './IvReverseCalculatorSection';
import { JudgePokemonPickerModal } from './JudgePokemonPickerModal';
import { JudgeVerdictCard } from './JudgeVerdictCard';
import { NaturePickerModal } from './NaturePickerModal';
import { StatsJudgeView, type StatsJudgeMode } from './StatsJudgeView';

// English: Strictly typed optional route parameters accepted when launched from a Pokémon detail screen
// Español: Parámetros opcionales de ruta estrictamente tipados al abrir desde una ficha de Pokémon
type StatsJudgeRouteParams = {
  pokemonId?: string;
  pokemonName?: string;
};

// English: Public props contract supporting both standalone stack screens and the persistent root tab
// Español: Contrato público de props soportando tanto pantallas del stack como la pestaña raíz persistente
export interface StatsJudgeContainerProps {
  pokemonId?: number | string;
  pokemonName?: string;
  showBackButton?: boolean;
  bottomTabClearance?: boolean;
  testID?: string;
}

// English: Normalizes optional string and numeric route parameters cleanly
// Español: Normaliza de forma limpia parámetros opcionales de ruta en cadena y número
const resolveParamValue = (value: string | string[] | undefined): string | null => {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
};

const parseNumericId = (value: number | string | null | undefined): number | null => {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return Math.trunc(value);
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

// English: Container orchestrating IV Check while preserving active calculation across root tab switches
// Español: Contenedor que orquesta IV Check preservando el cálculo activo al alternar pestañas raíz
export const StatsJudgeContainer: React.FC<StatsJudgeContainerProps> = ({
  pokemonId: propPokemonId,
  pokemonName: propPokemonName,
  showBackButton = true,
  bottomTabClearance = false,
}) => {
  const router = useRouter();
  const routeParams = useLocalSearchParams<StatsJudgeRouteParams>();
  const [mode, setMode] = useState<StatsJudgeMode>('fromStats');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isPokemonPickerOpen, setIsPokemonPickerOpen] = useState(false);
  const [isNaturePickerOpen, setIsNaturePickerOpen] = useState(false);

  const resolvedPokemonId = parseNumericId(propPokemonId ?? resolveParamValue(routeParams.pokemonId));
  const resolvedPokemonName = resolveParamValue(propPokemonName) ?? resolveParamValue(routeParams.pokemonName);
  const lastAppliedRouteParamIdRef = useRef<number | null>(resolvedPokemonId);

  const initialPokemon = useMemo<SelectedJudgePokemon | null>(() => {
    if (resolvedPokemonId === null) return null;
    return { id: resolvedPokemonId, name: resolvedPokemonName ?? `#${resolvedPokemonId}` };
  }, [resolvedPokemonId, resolvedPokemonName]);

  const {
    inputs, verdict, activePresetId, setStatRating, setStatExactValue,
    toggleStatExactMode, applyPreset, resetInputs,
  } = useStatsJudge();

  const {
    selectedPokemon, baseStats, statBounds, isLoadingBaseStats, isErrorBaseStats, level, natureId,
    evs, observedStats, result, selectPokemon, setLevel, setNature, setStatEv,
    stepObservedStat, commitObservedStat, refetchBaseStats,
  } = useIvReverseCalculator(initialPokemon);

  // English: Applies a new non-null pokemonId arriving from /pokemon/[id] without resetting manual tab switches
  // Español: Aplica un pokemonId nuevo no nulo llegado desde /pokemon/[id] sin reiniciar cambios manuales de tab
  useEffect(() => {
    if (resolvedPokemonId === null || lastAppliedRouteParamIdRef.current === resolvedPokemonId) {
      return;
    }
    lastAppliedRouteParamIdRef.current = resolvedPokemonId;
    selectPokemon({
      id: resolvedPokemonId,
      name: resolvedPokemonName ?? `#${resolvedPokemonId}`,
    });
    setMode('fromStats');
  }, [resolvedPokemonId, resolvedPokemonName, selectPokemon]);

  // English: Navigation and modal visibility callbacks keeping child components memoized
  // Español: Callbacks de navegación y visibilidad de modales que preservan la memoización hija
  const handleBack = useCallback((): void => { router.back(); }, [router]);
  const handleOpenGuide = useCallback((): void => { setIsGuideOpen(true); }, []);
  const handleCloseGuide = useCallback((): void => { setIsGuideOpen(false); }, []);
  const handleOpenPokemonPicker = useCallback((): void => { setIsPokemonPickerOpen(true); }, []);
  const handleClosePokemonPicker = useCallback((): void => { setIsPokemonPickerOpen(false); }, []);
  const handleOpenNaturePicker = useCallback((): void => { setIsNaturePickerOpen(true); }, []);
  const handleCloseNaturePicker = useCallback((): void => { setIsNaturePickerOpen(false); }, []);
  const handleRetryBaseStats = useCallback((): void => { void refetchBaseStats(); }, [refetchBaseStats]);

  // English: Applies Pokémon or Nature selections from modals and closes the picker immediately
  // Español: Aplica las selecciones de Pokémon o Naturaleza desde los modales y cierra el selector al instante
  const handleSelectPokemon = useCallback((pokemon: SelectedJudgePokemon): void => {
    selectPokemon(pokemon);
    setIsPokemonPickerOpen(false);
  }, [selectPokemon]);

  const handleSelectNature = useCallback((nextNatureId: PokemonNatureId): void => {
    setNature(nextNatureId);
    setIsNaturePickerOpen(false);
  }, [setNature]);

  const reverseVerdict = result && result.canEvaluateVerdict ? result.verdict : null;

  return (
    <>
      <StatsJudgeView
        mode={mode}
        onChangeMode={setMode}
        pokemonName={resolvedPokemonName}
        inputs={inputs}
        quickVerdict={verdict}
        activePresetId={activePresetId}
        onSelectPreset={applyPreset}
        onReset={resetInputs}
        onSelectRating={setStatRating}
        onChangeExactValue={setStatExactValue}
        onToggleExactMode={toggleStatExactMode}
        onOpenClassicGuide={handleOpenGuide}
        onBack={showBackButton ? handleBack : undefined}
        bottomTabClearance={bottomTabClearance}
        reverseCalculatorSection={
          <IvReverseCalculatorSection
            selectedPokemon={selectedPokemon}
            baseStats={baseStats}
            statBounds={statBounds}
            isLoadingBaseStats={isLoadingBaseStats}
            isErrorBaseStats={isErrorBaseStats}
            level={level}
            natureId={natureId}
            evs={evs}
            observedStats={observedStats}
            result={result}
            verdictCard={reverseVerdict ? <JudgeVerdictCard verdict={reverseVerdict} /> : null}
            onOpenPokemonPicker={handleOpenPokemonPicker}
            onOpenNaturePicker={handleOpenNaturePicker}
            onChangeLevel={setLevel}
            onChangeStatEv={setStatEv}
            onStepObservedStat={stepObservedStat}
            onCommitObservedStat={commitObservedStat}
            onRetryBaseStats={handleRetryBaseStats}
          />
        }
      />

      <ClassicJudgeGuideModal visible={isGuideOpen} onClose={handleCloseGuide} />
      <JudgePokemonPickerModal visible={isPokemonPickerOpen} selectedPokemonId={selectedPokemon?.id ?? null} onSelectPokemon={handleSelectPokemon} onClose={handleClosePokemonPicker} />
      <NaturePickerModal visible={isNaturePickerOpen} selectedNatureId={natureId} onSelectNature={handleSelectNature} onClose={handleCloseNaturePicker} />
    </>
  );
};
