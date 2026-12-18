// English: Supported application UI language codes in canonical order
// Español: Códigos de idioma de interfaz soportados por la aplicación en orden canónico
export const SUPPORTED_APP_LANGUAGES = ['en', 'es', 'pt'] as const;

// English: Union type of all supported application language codes
// Español: Tipo unión de todos los códigos de idioma soportados por la aplicación
export type SupportedAppLanguage = (typeof SUPPORTED_APP_LANGUAGES)[number];

// English: Supported persisted language preference values (automatic OS detection or manual override)
// Español: Valores soportados de preferencia de idioma persistida (detección automática del SO o selección manual)
export const LANGUAGE_PREFERENCES = ['system', 'en', 'es', 'pt'] as const;

// English: Union type representing the user's persisted language preference
// Español: Tipo unión que representa la preferencia de idioma persistida por el usuario
export type LanguagePreference = (typeof LANGUAGE_PREFERENCES)[number];

// English: Lookup set for O(1) validation of supported application language codes
// Español: Conjunto de búsqueda para validación O(1) de códigos de idioma soportados por la aplicación
const SUPPORTED_APP_LANGUAGE_SET: ReadonlySet<string> = new Set<string>(
    SUPPORTED_APP_LANGUAGES
);

// English: Type guard verifying whether a language code matches one of Dexter's supported UI languages
// Español: Type guard que verifica si un código de idioma coincide con los idiomas de UI soportados por Dexter
export const isSupportedAppLanguage = (
    value: string | null | undefined
): value is SupportedAppLanguage => {
    if (!value) {
        return false;
    }

    const normalized = value.trim().toLowerCase();
    return SUPPORTED_APP_LANGUAGE_SET.has(normalized);
};
