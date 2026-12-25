import { useCallback, useMemo, useState } from 'react';
import {
    JUDGE_RATING_RANGES,
    STATS_JUDGE_PRESETS,
    clampIvValue,
    createDefaultJudgeInputs,
    evaluateStatsJudge,
    getPresetJudgeInputs,
    resolveRatingFromExactIv,
} from '../services';
import type {
    JudgePresetId,
    JudgeStatInput,
    JudgeStatKey,
    JudgeStatRating,
    JudgeStatsInputMap,
    StatsJudgeVerdict,
} from '../types';

// English: Re-exported read-only rating ranges and preset catalog shielding UI from direct service imports
// Español: Re-exportación de rangos de calificación y catálogo de presets aislando la UI de importar services
export { JUDGE_RATING_RANGES, STATS_JUDGE_PRESETS };

// English: Public return contract exposed by the Stats Judge facade hook
// Español: Contrato de retorno público expuesto por el hook fachada del Juez de Estadísticas
export interface UseStatsJudgeReturn {
    inputs: JudgeStatsInputMap;
    verdict: StatsJudgeVerdict;
    activePresetId: JudgePresetId | null;
    setStatRating: (stat: JudgeStatKey, rating: JudgeStatRating) => void;
    setStatExactValue: (stat: JudgeStatKey, value: number) => void;
    toggleStatExactMode: (stat: JudgeStatKey) => void;
    applyPreset: (presetId: JudgePresetId) => void;
    resetInputs: () => void;
}

// English: Zero-network facade hook managing the 6 Stats Judge inputs, presets, and memoized live verdict
// Español: Hook fachada sin red que gestiona las 6 entradas del Juez, presets y veredicto memoizado en vivo
export const useStatsJudge = (): UseStatsJudgeReturn => {
    const [inputs, setInputs] = useState<JudgeStatsInputMap>(
        createDefaultJudgeInputs
    );
    const [activePresetId, setActivePresetId] = useState<JudgePresetId | null>(
        'perfect6Iv'
    );

    // English: Memoizes full deterministic evaluation across all 6 stats in O(1) without network overhead
    // Español: Memoiza la evaluación determinista completa de las 6 estadísticas en O(1) sin tráfico de red
    const verdict = useMemo<StatsJudgeVerdict>(() => {
        return evaluateStatsJudge(inputs);
    }, [inputs]);

    // English: Sets a single stat to one of the 7 official modern Judge ratings
    // Español: Asigna a una estadística una de las 7 calificaciones oficiales modernas del Juez
    const setStatRating = useCallback(
        (stat: JudgeStatKey, rating: JudgeStatRating): void => {
            const nextInput: JudgeStatInput = { mode: 'rating', rating };
            setInputs((current) => ({
                ...current,
                [stat]: nextInput,
            }));
            setActivePresetId(null);
        },
        []
    );

    // English: Sets a single stat to a clamped exact integer IV value (0..31)
    // Español: Asigna a una estadística un valor entero exacto acotado de IV (0..31)
    const setStatExactValue = useCallback(
        (stat: JudgeStatKey, value: number): void => {
            const nextInput: JudgeStatInput = {
                mode: 'exact',
                value: clampIvValue(value),
            };
            setInputs((current) => ({
                ...current,
                [stat]: nextInput,
            }));
            setActivePresetId(null);
        },
        []
    );

    // English: Switches a single stat seamlessly between rating-chip mode and exact 0..31 stepper mode
    // Español: Alterna una estadística entre modo calificación por chip y modo valor exacto 0..31
    const toggleStatExactMode = useCallback((stat: JudgeStatKey): void => {
        setInputs((current) => {
            const existing = current[stat];
            if (existing.mode === 'exact') {
                const nextRatingInput: JudgeStatInput = {
                    mode: 'rating',
                    rating: resolveRatingFromExactIv(existing.value),
                };
                return {
                    ...current,
                    [stat]: nextRatingInput,
                };
            }

            const nextExactValue =
                existing.mode === 'rating'
                    ? JUDGE_RATING_RANGES[existing.rating].combatMax
                    : clampIvValue(existing.max);
            const nextExactInput: JudgeStatInput = {
                mode: 'exact',
                value: nextExactValue,
            };

            return {
                ...current,
                [stat]: nextExactInput,
            };
        });
        setActivePresetId(null);
    }, []);

    // English: Applies one of the 4 curated one-tap competitive presets
    // Español: Aplica uno de los 4 presets competitivos curados de 1 toque
    const applyPreset = useCallback((presetId: JudgePresetId): void => {
        setInputs(getPresetJudgeInputs(presetId));
        setActivePresetId(presetId);
    }, []);

    // English: Restores all 6 stats to the clean default 6x Best (31) state
    // Español: Restablece las 6 estadísticas al estado inicial limpio 6x Inmejorable (31)
    const resetInputs = useCallback((): void => {
        setInputs(createDefaultJudgeInputs());
        setActivePresetId(null);
    }, []);

    return {
        inputs,
        verdict,
        activePresetId,
        setStatRating,
        setStatExactValue,
        toggleStatExactMode,
        applyPreset,
        resetInputs,
    };
};
