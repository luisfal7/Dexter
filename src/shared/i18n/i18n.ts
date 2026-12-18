import * as Localization from 'expo-localization';
import i18next, { type i18n as I18nInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import {
  SUPPORTED_APP_LANGUAGES,
  isSupportedAppLanguage,
  type SupportedAppLanguage,
} from '@/shared/types';
import en from './locales/en.json';
import es from './locales/es.json';
import pt from './locales/pt.json';

// English: Supported application language codes re-exported under the historical i18n alias
// Español: Códigos de idioma soportados por la aplicación re-exportados bajo el alias histórico de i18n
export const SUPPORTED_LANGUAGES = SUPPORTED_APP_LANGUAGES;

// English: Union type of all supported language codes
// Español: Tipo unión de todos los códigos de idioma soportados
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

// English: Strongly typed map of i18next translation resources across EN, ES, and PT
// Español: Mapa estrictamente tipado de recursos de traducción para i18next en EN, ES y PT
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

// English: Validates at compile time that Spanish and Portuguese dictionaries match the English key structure
// Español: Valida en compilación que los diccionarios de español y portugués coincidan con la estructura en inglés
const esDictionary: TranslationDictionary = es;
const ptDictionary: TranslationDictionary = pt;

// English: Static in-memory translation resources bundled with the app
// Español: Recursos estáticos de traducción en memoria empaquetados con la aplicación
const resources: TranslationResources = {
  en: { [DEFAULT_NAMESPACE]: en },
  es: { [DEFAULT_NAMESPACE]: esDictionary },
  pt: { [DEFAULT_NAMESPACE]: ptDictionary },
};

// English: Type guard verifying whether a language code is supported by Dexter
// Español: Guarda de tipo que verifica si un código de idioma es soportado por Dexter
export const isSupportedLanguage = (
  languageCode: string | null | undefined,
): languageCode is SupportedLanguage => {
  return isSupportedAppLanguage(languageCode);
};

// English: Extracts the leading lowercase language subtag from a BCP-47 or underscore-delimited tag
// Español: Extrae el subtag inicial de idioma en minúsculas de una etiqueta BCP-47 o separada por guion bajo
const extractLeadingLanguageSubtag = (rawTag: string | null | undefined): string | null => {
  if (!rawTag) {
    return null;
  }

  const normalizedTag = rawTag.trim().replace(/_/g, '-');
  const leadSubtag = normalizedTag.split('-')[0]?.toLowerCase();
  return leadSubtag && leadSubtag.length > 0 ? leadSubtag : null;
};

// English: Resolves the best matching supported UI language from ordered device locales, falling back to English
// Español: Resuelve el idioma de interfaz soportado más adecuado según los locales ordenados del dispositivo, con respaldo en inglés
export const detectDeviceLanguage = (): SupportedLanguage => {
  try {
    const deviceLocales = Localization.getLocales();

    for (const locale of deviceLocales) {
      const normalizedCode = locale.languageCode?.trim().toLowerCase();
      if (isSupportedLanguage(normalizedCode)) {
        return normalizedCode;
      }

      const tagLeadSubtag = extractLeadingLanguageSubtag(locale.languageTag);
      if (isSupportedLanguage(tagLeadSubtag)) {
        return tagLeadSubtag;
      }
    }
  } catch {
    // English: Safely fall back to English if native locale detection is unavailable
    // Español: Respalda de forma segura al inglés si la detección nativa de idioma no está disponible
    return DEFAULT_LANGUAGE;
  }

  return DEFAULT_LANGUAGE;
};

// English: Initializes the shared i18next instance idempotently for React Native and Expo
// Español: Inicializa de forma idempotente la instancia compartida de i18next para React Native y Expo
export const initI18n = (): I18nInstance => {
  if (!i18next.isInitialized) {
    void i18next.use(initReactI18next).init({
      resources,
      lng: detectDeviceLanguage(),
      fallbackLng: DEFAULT_LANGUAGE,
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

// English: Returns the currently active supported language code
// Español: Devuelve el código de idioma soportado actualmente activo
export const getCurrentLanguage = (): SupportedLanguage => {
  const activeLanguage = i18next.resolvedLanguage ?? i18next.language;
  const baseCode = extractLeadingLanguageSubtag(activeLanguage);

  return isSupportedLanguage(baseCode) ? baseCode : DEFAULT_LANGUAGE;
};

// English: Shared initialized i18next singleton instance
// Español: Instancia singleton compartida e inicializada de i18next
export const i18n: I18nInstance = initI18n();
