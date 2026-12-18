// English: Public barrel export for the Dexter internationalization module (locales JSON remain private)
// Español: Exportación pública (barrel) del módulo de internacionalización de Dexter (los JSON de locales permanecen privados)
export {
  DEFAULT_LANGUAGE,
  DEFAULT_NAMESPACE,
  SUPPORTED_LANGUAGES,
  changeLanguage,
  detectDeviceLanguage,
  getCurrentLanguage,
  i18n,
  initI18n,
  isSupportedLanguage,
  type SupportedLanguage,
  type TranslationDictionary,
  type TranslationResources,
} from './i18n';

// English: Native device locale detection and localized date formatting utilities
// Español: Utilidades de detección de locale nativo del dispositivo y formateo localizado de fechas
export {
  DEFAULT_DEVICE_LANGUAGE,
  DEFAULT_DEVICE_REGION,
  DEFAULT_LANGUAGE_TAG,
  formatLocalizedDate,
  getDeviceLocale,
  useDeviceLocale,
  type DeviceLocale,
} from './deviceLocale';

// English: Pure language and effective locale resolution helpers (safe for Node/headless testing)
// Español: Auxiliares puros de resolución de idioma y locale efectivo (seguros para pruebas en Node)
export {
  DEFAULT_REGION_BY_APP_LANGUAGE,
  resolveActiveAppLanguage,
  resolveEffectiveLocale,
} from './localeResolution';

// English: React hooks synchronizing persisted language preferences and OS locale changes
// Español: Hooks de React que sincronizan la preferencia persistida de idioma y cambios de locale del SO
export {
  useEffectiveLocale,
  useSyncAppLanguage,
  type UseSyncAppLanguageReturn,
} from './useSyncAppLanguage';

// English: Re-export typed React hook for consuming translations across features and routes
// Español: Re-exporta el hook tipado de React para consumir traducciones en features y rutas
export { useTranslation } from 'react-i18next';
