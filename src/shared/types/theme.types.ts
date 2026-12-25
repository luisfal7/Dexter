// English: Supported persisted theme preference values (OS automatic detection or manual override)
// Español: Valores soportados de preferencia de tema persistida (detección del SO o selección manual)
export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;

// English: Union type representing the user's 3-state theme preference
// Español: Tipo unión que representa la preferencia de tema de 3 estados del usuario
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

// English: Concrete visual theme resolved for rendering surfaces and palettes
// Español: Tema visual concreto resuelto para renderizar superficies y paletas
export type ResolvedTheme = 'light' | 'dark';

// English: Default theme preference delegating appearance detection to the operating system
// Español: Preferencia de tema por defecto que delega la detección de apariencia al sistema operativo
export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system';

// English: Lookup set for O(1) validation of canonical ThemePreference identifiers
// Español: Conjunto de búsqueda para validación O(1) de identificadores canónicos de ThemePreference
const THEME_PREFERENCE_SET: ReadonlySet<string> = new Set<string>(
    THEME_PREFERENCES
);

// English: Type guard verifying whether an unknown value is a valid canonical ThemePreference
// Español: Type guard que verifica si un valor desconocido es una ThemePreference canónica válida
export const isThemePreference = (value: unknown): value is ThemePreference => {
    return typeof value === 'string' && THEME_PREFERENCE_SET.has(value);
};

// English: Safely normalizes any unknown persisted or input value into a valid ThemePreference (fallback 'system')
// Español: Normaliza de forma segura cualquier valor persistido o de entrada a una ThemePreference válida (respaldo 'system')
export const normalizeThemePreference = (rawValue: unknown): ThemePreference => {
    if (typeof rawValue !== 'string') {
        return DEFAULT_THEME_PREFERENCE;
    }

    const normalized = rawValue.trim().toLowerCase();
    if (isThemePreference(normalized)) {
        return normalized;
    }

    return DEFAULT_THEME_PREFERENCE;
};

// English: Deterministically resolves the effective visual theme from user preference and OS color scheme
// Español: Resuelve determinísticamente el tema visual efectivo a partir de la preferencia y el esquema del SO
export const resolveEffectiveTheme = (
    preference: ThemePreference,
    osScheme: string | null | undefined
): ResolvedTheme => {
    const normalizedPreference = normalizeThemePreference(preference);

    if (normalizedPreference === 'light' || normalizedPreference === 'dark') {
        return normalizedPreference;
    }

    const normalizedOsScheme = osScheme?.trim().toLowerCase();
    return normalizedOsScheme === 'dark' ? 'dark' : 'light';
};
