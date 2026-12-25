import { useCallback, useEffect, useRef } from 'react';
import { triggerLightImpact } from '@/shared/platform';

// English: Timing constants controlling press-and-hold repeat cadence with zero external dependencies
// Español: Constantes de tiempo que controlan la cadencia de pulsación continua sin dependencias externas
const INITIAL_REPEAT_DELAY_MS = 350;
const REPEAT_INTERVAL_MS = 75;

// English: Configuration and press handlers for the private usePressAndHoldStepper UI hook
// Español: Configuración y manejadores táctiles para el hook privado de UI usePressAndHoldStepper
export interface UsePressAndHoldStepperParams {
  onStep: () => void;
  disabled?: boolean;
}

export interface PressAndHoldStepperHandlers {
  onPressIn: () => void;
  onPressOut: () => void;
  onPress: () => void;
}

// English: Reusable press-and-hold stepper hook firing immediate feedback and clean bounded repeats
// Español: Hook reutilizable de pulsación continua con respuesta inmediata y repetición acotada limpia
export const usePressAndHoldStepper = ({
  onStep,
  disabled = false,
}: UsePressAndHoldStepperParams): PressAndHoldStepperHandlers => {
  const onStepRef = useRef(onStep);
  const disabledRef = useRef(disabled);
  const delayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const handledPressInRef = useRef(false);

  onStepRef.current = onStep;
  disabledRef.current = disabled;

  const stop = useCallback((): void => {
    if (delayTimeoutRef.current !== null) { clearTimeout(delayTimeoutRef.current); delayTimeoutRef.current = null; }
    if (repeatIntervalRef.current !== null) { clearInterval(repeatIntervalRef.current); repeatIntervalRef.current = null; }
  }, []);

  // English: Immediately cancels active repeat timers when limits are reached or component unmounts
  // Español: Cancela de inmediato los temporizadores activos al llegar a límites o desmontar
  useEffect(() => { if (disabled) stop(); }, [disabled, stop]);
  useEffect(() => stop, [stop]);

  const onPressIn = useCallback((): void => {
    if (disabledRef.current) return;
    stop();
    handledPressInRef.current = true;
    triggerLightImpact();
    onStepRef.current();
    delayTimeoutRef.current = setTimeout(() => {
      delayTimeoutRef.current = null;
      repeatIntervalRef.current = setInterval(() => {
        if (disabledRef.current) { stop(); return; }
        triggerLightImpact();
        onStepRef.current();
      }, REPEAT_INTERVAL_MS);
    }, INITIAL_REPEAT_DELAY_MS);
  }, [stop]);

  const onPress = useCallback((): void => {
    if (handledPressInRef.current) { handledPressInRef.current = false; return; }
    if (disabledRef.current) return;
    triggerLightImpact();
    onStepRef.current();
  }, []);

  return { onPressIn, onPressOut: stop, onPress };
};
