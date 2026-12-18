import { useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Localization from 'expo-localization';

// English: Default device locale constants used when OS locale detection is unavailable or invalid
// Español: Constantes de locale de dispositivo por defecto cuando la detección del SO no está disponible o es inválida
export const DEFAULT_DEVICE_LANGUAGE = 'en';
export const DEFAULT_DEVICE_REGION = 'US';
export const DEFAULT_LANGUAGE_TAG = 'en-US';

// English: Validation patterns for ISO 639 language codes, ISO 3166-1 alpha-2 regions, and BCP-47 tags
// Español: Patrones de validación para códigos de idioma ISO 639, regiones ISO 3166-1 alpha-2 y etiquetas BCP-47
const LANGUAGE_CODE_PATTERN = /^[a-z]{2,3}$/;
const REGION_CODE_PATTERN = /^[A-Z]{2}$/;
const BCP47_LANGUAGE_TAG_PATTERN = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/;

// English: Foreground AppState value that triggers locale re-evaluation after OS settings changes
// Español: Valor de AppState en primer plano que dispara la reevaluación de locale tras cambios en ajustes del SO
const ACTIVE_APP_STATE: AppStateStatus = 'active';

// English: Standard short-month date presentation options shared across localized date formatting
// Español: Opciones estándar de presentación de fecha con mes abreviado compartidas en el formateo localizado
const LOCALIZED_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
};

// English: Normalized representation of the device's active OS locale for localized content and caching
// Español: Representación normalizada del locale activo del SO del dispositivo para contenido localizado y caché
export interface DeviceLocale {
  readonly languageCode: string;
  readonly regionCode: string | null;
  readonly languageTag: string;
  readonly cacheKey: string;
}

// English: Immutable fallback DeviceLocale aligned with en-US defaults
// Español: DeviceLocale de respaldo inmutable alineado con los valores por defecto en-US
const DEFAULT_DEVICE_LOCALE: DeviceLocale = {
  languageCode: DEFAULT_DEVICE_LANGUAGE,
  regionCode: DEFAULT_DEVICE_REGION,
  languageTag: DEFAULT_LANGUAGE_TAG,
  cacheKey: DEFAULT_LANGUAGE_TAG,
};

// English: Normalizes and validates an ISO 639 language code in lowercase
// Español: Normaliza y valida un código de idioma ISO 639 en minúsculas
const normalizeLanguageCode = (rawCode: string | null | undefined): string | null => {
  if (!rawCode) {
    return null;
  }

  const normalized = rawCode.trim().toLowerCase();
  return LANGUAGE_CODE_PATTERN.test(normalized) ? normalized : null;
};

// English: Normalizes and validates an ISO 3166-1 alpha-2 region code in uppercase
// Español: Normaliza y valida un código de región ISO 3166-1 alpha-2 en mayúsculas
const normalizeRegionCode = (rawRegion: string | null | undefined): string | null => {
  if (!rawRegion) {
    return null;
  }

  const normalized = rawRegion.trim().toUpperCase();
  return REGION_CODE_PATTERN.test(normalized) ? normalized : null;
};

// English: Builds a deterministic cache key combining language and optional region
// Español: Construye una clave de caché determinista combinando idioma y región opcional
const buildLocaleCacheKey = (languageCode: string, regionCode: string | null): string => {
  return regionCode ? `${languageCode}-${regionCode}` : languageCode;
};

// English: Resolves a valid BCP-47 language tag, falling back to the normalized language-region pair
// Español: Resuelve una etiqueta BCP-47 válida, respaldando en el par normalizado idioma-región
const normalizeLanguageTag = (
  rawTag: string | null | undefined,
  languageCode: string,
  regionCode: string | null,
): string => {
  const fallbackTag = buildLocaleCacheKey(languageCode, regionCode);

  if (!rawTag) {
    return fallbackTag;
  }

  const sanitizedTag = rawTag.trim().replace(/_/g, '-');
  if (!BCP47_LANGUAGE_TAG_PATTERN.test(sanitizedTag)) {
    return fallbackTag;
  }

  const primarySubtag = sanitizedTag.split('-')[0]?.toLowerCase();
  return primarySubtag === languageCode ? sanitizedTag : fallbackTag;
};

// English: Reads and normalizes the device's primary OS locale with safe fallback to en-US
// Español: Lee y normaliza el locale primario del SO del dispositivo con respaldo seguro a en-US
export const getDeviceLocale = (): DeviceLocale => {
  try {
    const deviceLocales = Localization.getLocales();
    const primaryLocale = deviceLocales[0];

    if (!primaryLocale) {
      return DEFAULT_DEVICE_LOCALE;
    }

    const tagLeadSubtag = primaryLocale.languageTag?.trim().replace(/_/g, '-').split('-')[0];
    const languageCode =
      normalizeLanguageCode(primaryLocale.languageCode) ?? normalizeLanguageCode(tagLeadSubtag);

    if (!languageCode) {
      return DEFAULT_DEVICE_LOCALE;
    }

    const regionCode = normalizeRegionCode(primaryLocale.regionCode);
    const languageTag = normalizeLanguageTag(primaryLocale.languageTag, languageCode, regionCode);
    const cacheKey = buildLocaleCacheKey(languageCode, regionCode);

    return {
      languageCode,
      regionCode,
      languageTag,
      cacheKey,
    };
  } catch {
    // English: Safely fall back to en-US if native locale inspection fails
    // Español: Respalda de forma segura a en-US si falla la inspección nativa de locale
    return DEFAULT_DEVICE_LOCALE;
  }
};

// English: React hook returning the active DeviceLocale and refreshing it when the app returns to foreground
// Español: Hook de React que devuelve el DeviceLocale activo y lo actualiza cuando la app vuelve a primer plano
export const useDeviceLocale = (): DeviceLocale => {
  const [deviceLocale, setDeviceLocale] = useState<DeviceLocale>(() => getDeviceLocale());

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus): void => {
      if (nextAppState !== ACTIVE_APP_STATE) {
        return;
      }

      const nextLocale = getDeviceLocale();
      setDeviceLocale((currentLocale) =>
        nextLocale.cacheKey !== currentLocale.cacheKey ? nextLocale : currentLocale,
      );
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  return deviceLocale;
};

// English: Formats an ISO or RFC date string using Intl.DateTimeFormat with progressive safe fallbacks
// Español: Formatea una cadena de fecha ISO o RFC usando Intl.DateTimeFormat con respaldos seguros progresivos
export const formatLocalizedDate = (dateInput: string, localeTag?: string): string => {
  if (dateInput.trim().length === 0) {
    return dateInput;
  }

  const parsedDate = new Date(dateInput);
  if (Number.isNaN(parsedDate.getTime())) {
    return dateInput;
  }

  const sanitizedTag = localeTag?.trim().replace(/_/g, '-');
  const resolvedTag =
    sanitizedTag && sanitizedTag.length > 0 ? sanitizedTag : getDeviceLocale().languageTag;

  try {
    return new Intl.DateTimeFormat(resolvedTag, LOCALIZED_DATE_OPTIONS).format(parsedDate);
  } catch {
    // English: Fall back to en-US formatting when Intl rejects a non-standard locale tag
    // Español: Respalda al formato en-US cuando Intl rechaza una etiqueta de locale no estándar
  }

  if (resolvedTag !== DEFAULT_LANGUAGE_TAG) {
    try {
      return new Intl.DateTimeFormat(DEFAULT_LANGUAGE_TAG, LOCALIZED_DATE_OPTIONS).format(
        parsedDate,
      );
    } catch {
      // English: Fall back to Date.prototype.toDateString if Intl is unavailable in the runtime
      // Español: Respalda a Date.prototype.toDateString si Intl no está disponible en el entorno
    }
  }

  return parsedDate.toDateString();
};
