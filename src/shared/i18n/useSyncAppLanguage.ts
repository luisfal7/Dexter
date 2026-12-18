import { useEffect, useMemo, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useLanguageStore } from '@/shared/store';
import type { SupportedAppLanguage } from '@/shared/types';
import { useDeviceLocale, type DeviceLocale } from './deviceLocale';
import { changeLanguage, detectDeviceLanguage, getCurrentLanguage } from './i18n';
import { resolveActiveAppLanguage, resolveEffectiveLocale } from './localeResolution';

// English: Foreground AppState value that triggers re-evaluating OS language preferences
// Español: Valor de AppState en primer plano que dispara la reevaluación de las preferencias de idioma del SO
const ACTIVE_APP_STATE: AppStateStatus = 'active';

// English: Failsafe ceiling ensuring the root layout never blocks indefinitely if AsyncStorage stalls
// Español: Límite de seguridad que asegura que el layout raíz nunca se bloquee si AsyncStorage se demora
const HYDRATION_FAILSAFE_TIMEOUT_MS = 1500;

// English: Public return contract exposed by useSyncAppLanguage for the root layout
// Español: Contrato público de retorno expuesto por useSyncAppLanguage para el layout raíz
export interface UseSyncAppLanguageReturn {
  readonly isLanguageReady: boolean;
  readonly activeLanguage: SupportedAppLanguage;
  readonly effectiveLocale: DeviceLocale;
}

// English: Hook combining persisted user preference with reactive OS locale for News RSS and date formatting
// Español: Hook que combina la preferencia persistida del usuario con el locale reactivo del SO para News RSS y fechas
export const useEffectiveLocale = (): DeviceLocale => {
  const preference = useLanguageStore((state) => state.preference);
  const deviceLocale = useDeviceLocale();

  return useMemo(
    () => resolveEffectiveLocale(preference, deviceLocale),
    [deviceLocale, preference],
  );
};

// English: Root hook syncing persisted language preference and foreground OS changes into i18next without cold-start flicker
// Español: Hook raíz que sincroniza la preferencia de idioma persistida y cambios del SO en primer plano con i18next sin parpadeo al arrancar
export const useSyncAppLanguage = (): UseSyncAppLanguageReturn => {
  const preference = useLanguageStore((state) => state.preference);
  const hasHydrated = useLanguageStore((state) => state.hasHydrated);
  const deviceLocale = useDeviceLocale();
  const [foregroundTick, setForegroundTick] = useState<number>(0);

  // English: Re-evaluate ordered OS locales whenever Dexter returns to foreground in system mode
  // Español: Reevalúa los locales ordenados del SO cada vez que Dexter regresa a primer plano en modo sistema
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus): void => {
      if (nextAppState === ACTIVE_APP_STATE) {
        setForegroundTick((current) => current + 1);
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  const effectiveLocale = useMemo(
    () => resolveEffectiveLocale(preference, deviceLocale),
    [deviceLocale, preference],
  );

  // English: Resolve target UI language; system mode inspects the full ordered OS locale list
  // Español: Resuelve el idioma objetivo de UI; el modo sistema inspecciona la lista completa ordenada de locales del SO
  const targetLanguage = useMemo<SupportedAppLanguage>(() => {
    void foregroundTick;
    if (preference === 'system') {
      return detectDeviceLanguage();
    }
    return resolveActiveAppLanguage(preference, deviceLocale);
  }, [deviceLocale, foregroundTick, preference]);

  // English: Monotonic readiness latch preventing Stack unmounts during subsequent runtime language switches
  // Español: Cerrojo monotónico de disponibilidad que evita desmontar el Stack en cambios posteriores de idioma
  const [isReadyLatched, setIsReadyLatched] = useState<boolean>(
    () => hasHydrated && getCurrentLanguage() === targetLanguage,
  );

  // English: Avoid unnecessary async cycles on immediate system-mode boot when i18next already matches targetLanguage
  // Español: Evita ciclos async innecesarios en el arranque inmediato en modo sistema cuando i18next ya coincide con targetLanguage
  const isLanguageReady =
    isReadyLatched || (hasHydrated && getCurrentLanguage() === targetLanguage);

  // English: Failsafe timer releasing the boot gate if persisted storage hydration takes longer than expected
  // Español: Temporizador de seguridad que libera el arranque si la hidratación del almacenamiento demora más de lo esperado
  useEffect(() => {
    if (isLanguageReady) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setIsReadyLatched(true);
    }, HYDRATION_FAILSAFE_TIMEOUT_MS);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [isLanguageReady]);

  // English: Synchronize i18next only when the active language actually differs from targetLanguage after hydration
  // Español: Sincroniza i18next solo cuando el idioma activo difiere realmente de targetLanguage tras la hidratación
  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (getCurrentLanguage() === targetLanguage) {
      setIsReadyLatched(true);
      return;
    }

    let cancelled = false;

    void changeLanguage(targetLanguage)
      .catch(() => {
        // English: Absorb unexpected runtime switch errors so the application never stalls on startup
        // Español: Absorbe errores inesperados al cambiar idioma para que la aplicación nunca se bloquee al arrancar
      })
      .finally(() => {
        if (!cancelled) {
          setIsReadyLatched(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, targetLanguage]);

  return {
    isLanguageReady,
    activeLanguage: targetLanguage,
    effectiveLocale,
  };
};
