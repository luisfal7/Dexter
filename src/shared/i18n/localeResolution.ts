import {
  isSupportedAppLanguage,
  type LanguagePreference,
  type SupportedAppLanguage,
} from '@/shared/types';
import type { DeviceLocale } from './deviceLocale';

// English: Default fallback application language when the OS locale is not in Dexter's supported set
// Español: Idioma de aplicación de respaldo por defecto cuando el locale del SO no está soportado por Dexter
const DEFAULT_APP_LANGUAGE: SupportedAppLanguage = 'en';

// English: Preference sentinel delegating active language and locale resolution to the operating system
// Español: Valor centinela de preferencia que delega la resolución de idioma y locale al sistema operativo
const SYSTEM_PREFERENCE: LanguagePreference = 'system';

// English: Validation pattern for canonical ISO 3166-1 alpha-2 region codes
// Español: Patrón de validación para códigos de región canónicos ISO 3166-1 alpha-2
const REGION_CODE_PATTERN = /^[A-Z]{2}$/;

// English: Default region code applied when a manual language override does not match the device language
// Español: Código de región por defecto aplicado cuando un idioma manual no coincide con el idioma del dispositivo
export const DEFAULT_REGION_BY_APP_LANGUAGE: Readonly<Record<SupportedAppLanguage, string>> = {
  en: 'US',
  es: 'ES',
  pt: 'BR',
};

// English: Extracts and normalizes a valid two-letter uppercase region code when available
// Español: Extrae y normaliza un código de región válido de dos letras en mayúsculas cuando está disponible
const normalizeRegionOrNull = (rawRegion: string | null | undefined): string | null => {
  if (!rawRegion) {
    return null;
  }

  const normalized = rawRegion.trim().toUpperCase();
  return REGION_CODE_PATTERN.test(normalized) ? normalized : null;
};

// English: Resolves the active UI language from user preference and device locale with safe fallback to English
// Español: Resuelve el idioma activo de interfaz desde la preferencia del usuario y el locale del dispositivo con respaldo en inglés
export const resolveActiveAppLanguage = (
  preference: LanguagePreference,
  deviceLocale: DeviceLocale,
): SupportedAppLanguage => {
  if (preference !== SYSTEM_PREFERENCE) {
    return preference;
  }

  const normalizedCode = deviceLocale.languageCode.trim().toLowerCase();
  if (isSupportedAppLanguage(normalizedCode)) {
    return normalizedCode;
  }

  const tagLeadSubtag = deviceLocale.languageTag.trim().replace(/_/g, '-').split('-')[0]?.toLowerCase();
  if (isSupportedAppLanguage(tagLeadSubtag)) {
    return tagLeadSubtag;
  }

  return DEFAULT_APP_LANGUAGE;
};

// English: Resolves the effective locale for News RSS and date formatting honoring manual overrides and regional precision
// Español: Resuelve el locale efectivo para noticias RSS y formato de fechas respetando overrides manuales y precisión regional
export const resolveEffectiveLocale = (
  preference: LanguagePreference,
  deviceLocale: DeviceLocale,
): DeviceLocale => {
  if (preference === SYSTEM_PREFERENCE) {
    return deviceLocale;
  }

  const normalizedDeviceLanguage = deviceLocale.languageCode.trim().toLowerCase();
  const normalizedDeviceRegion = normalizeRegionOrNull(deviceLocale.regionCode);
  const resolvedRegion =
    normalizedDeviceLanguage === preference && normalizedDeviceRegion !== null
      ? normalizedDeviceRegion
      : DEFAULT_REGION_BY_APP_LANGUAGE[preference];

  const resolvedTag = `${preference}-${resolvedRegion}`;

  return {
    languageCode: preference,
    regionCode: resolvedRegion,
    languageTag: resolvedTag,
    cacheKey: resolvedTag,
  };
};
