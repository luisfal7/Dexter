import * as Localization from 'expo-localization';
import i18next, { type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import {
  SUPPORTED_APP_LANGUAGES,
  isSupportedAppLanguage,
  normalizeAppLanguage,
  type SupportedAppLanguage,
} from '@/shared/types';
import de from './locales/de.json';
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import it from './locales/it.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import pt from './locales/pt.json';
import zhHans from './locales/zh-Hans.json';
import zhHant from './locales/zh-Hant.json';

// English: Supported application language codes re-exported under the historical i18n alias
// Español: Códigos de idioma soportados por la aplicación re-exportados bajo el alias histórico de i18n
export const SUPPORTED_LANGUAGES = SUPPORTED_APP_LANGUAGES;

// English: Union type of all supported language codes across all 10 official PokeAPI languages
// Español: Tipo unión de todos los códigos de idioma soportados en los 10 idiomas oficiales de PokéAPI
export type SupportedLanguage = SupportedAppLanguage;

// English: Default fallback language when device locale is unsupported
// Español: Idioma de respaldo por defecto cuando el idioma del dispositivo no está soportado
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

// English: Default i18next namespace for Dexter translations
// Español: Espacio de nombres por defecto de i18next para las traducciones de Dexter
export const DEFAULT_NAMESPACE = 'translation' as const;

// English: Recursive helper type enforcing identical key structure across locale dictionaries
// Español: Tipo auxiliar recursivo que garantiza una estructura de llaves idéntica entre diccionarios
type DeepStringDictionary<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepStringDictionary<T[K]>;
};

// English: Canonical translation dictionary schema derived from the English locale
// Español: Esquema canónico de diccionario de traducciones derivado del idioma inglés
export type TranslationDictionary = DeepStringDictionary<typeof en>;

// English: Strongly typed map of i18next translation resources across all 10 supported languages
// Español: Mapa estrictamente tipado de recursos de traducción para i18next en los 10 idiomas soportados
export type TranslationResources = {
  readonly [L in SupportedLanguage]: {
    readonly [DEFAULT_NAMESPACE]: TranslationDictionary;
  };
};

// English: Augment i18next module types so `t()` and `useTranslation()` validate keys at compile time
// Español: Extiende los tipos de i18next para que `t()` y `useTranslation()` validen llaves en tiempo de compilación
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof DEFAULT_NAMESPACE;
    returnNull: false;
    resources: {
      translation: typeof en;
    };
  }
}

// English: Validates at compile time that all 9 secondary dictionaries match the English key structure
// Español: Valida en compilación que los 9 diccionarios secundarios coincidan con la estructura de llaves en inglés
const esDictionary: TranslationDictionary = es;
const ptDictionary: TranslationDictionary = pt;
const frDictionary: TranslationDictionary = fr;
const deDictionary: TranslationDictionary = de;
const itDictionary: TranslationDictionary = it;
const jaDictionary: TranslationDictionary = ja;
const koDictionary: TranslationDictionary = ko;
const zhHansDictionary: TranslationDictionary = zhHans;
const zhHantDictionary: TranslationDictionary = zhHant;

// English: Static in-memory translation resources bundled with the app for all 10 official languages
// Español: Recursos estáticos de traducción en memoria empaquetados con la aplicación para los 10 idiomas oficiales
const resources: TranslationResources = {
  en: { [DEFAULT_NAMESPACE]: en },
  es: { [DEFAULT_NAMESPACE]: esDictionary },
  pt: { [DEFAULT_NAMESPACE]: ptDictionary },
  fr: { [DEFAULT_NAMESPACE]: frDictionary },
  de: { [DEFAULT_NAMESPACE]: deDictionary },
  it: { [DEFAULT_NAMESPACE]: itDictionary },
  ja: { [DEFAULT_NAMESPACE]: jaDictionary },
  ko: { [DEFAULT_NAMESPACE]: koDictionary },
  'zh-Hans': { [DEFAULT_NAMESPACE]: zhHansDictionary },
  'zh-Hant': { [DEFAULT_NAMESPACE]: zhHantDictionary },
};

// English: Type guard verifying whether a language code is supported by Dexter
// Español: Guarda de tipo que verifica si un código de idioma es soportado por Dexter
export const isSupportedLanguage = (
  languageCode: string | null | undefined,
): languageCode is SupportedLanguage => {
  return isSupportedAppLanguage(languageCode);
};

// English: Resolves the best matching supported UI language from ordered device locales, inspecting languageTag first to preserve scripts (e.g. zh-Hant-US)
// Español: Resuelve el idioma de interfaz soportado desde los locales ordenados del dispositivo, evaluando languageTag primero para preservar scripts (ej. zh-Hant-US)
export const detectDeviceLanguage = (): SupportedLanguage => {
  try {
    const deviceLocales = Localization.getLocales();

    for (const locale of deviceLocales) {
      const resolvedLanguage =
        normalizeAppLanguage(locale.languageTag, locale.regionCode) ??
        normalizeAppLanguage(locale.languageCode, locale.regionCode);

      if (resolvedLanguage) {
        return resolvedLanguage;
      }
    }
  } catch {
    // English: Safely fall back to English if native locale detection is unavailable
    // Español: Respalda de forma segura al inglés si la detección nativa de idioma no está disponible
    return DEFAULT_LANGUAGE;
  }

  return DEFAULT_LANGUAGE;
};

// English: Initializes the shared i18next instance idempotently preserving hyphenated script codes (zh-Hans, zh-Hant)
// Español: Inicializa de forma idempotente la instancia compartida de i18next preservando códigos con script (zh-Hans, zh-Hant)
export const initI18n = (): I18nInstance => {
  if (!i18next.isInitialized) {
    void i18next.use(initReactI18next).init({
      resources,
      lng: detectDeviceLanguage(),
      fallbackLng: DEFAULT_LANGUAGE,
      supportedLngs: [...SUPPORTED_APP_LANGUAGES],
      load: 'currentOnly',
      defaultNS: DEFAULT_NAMESPACE,
      ns: [DEFAULT_NAMESPACE],
      returnNull: false,
      interpolation: {
        // English: React and React Native already escape interpolated values safely
        // Español: React y React Native ya escapan de forma segura los valores interpolados
        escapeValue: false,
      },
      react: {
        // English: Disable Suspense to avoid unexpected loading boundaries in React Native
        // Español: Desactiva Suspense para evitar límites de carga inesperados en React Native
        useSuspense: false,
      },
    });
  }

  return i18next;
};

// English: Updates the active application language at runtime
// Español: Actualiza el idioma activo de la aplicación en tiempo de ejecución
export const changeLanguage = async (language: SupportedLanguage): Promise<void> => {
  await initI18n().changeLanguage(language);
};

// English: Returns the currently active supported language code preserving script-tagged Chinese codes
// Español: Devuelve el código de idioma soportado actualmente activo preservando los códigos chinos con script
export const getCurrentLanguage = (): SupportedLanguage => {
  const activeLanguage = i18next.resolvedLanguage ?? i18next.language;
  return normalizeAppLanguage(activeLanguage) ?? DEFAULT_LANGUAGE;
};

// English: Shared initialized i18next singleton instance
// Español: Instancia singleton compartida e inicializada de i18next
export const i18n: I18nInstance = initI18n();
