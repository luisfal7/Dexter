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

// English: Re-export typed React hook for consuming translations across features and routes
// Español: Re-exporta el hook tipado de React para consumir traducciones en features y rutas
export { useTranslation } from 'react-i18next';
