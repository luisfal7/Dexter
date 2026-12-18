import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
    normalizeAppLanguage,
    type LanguagePreference,
} from '@/shared/types';

// English: Persistent AsyncStorage key for storing the user's language preference
// Español: Clave persistente en AsyncStorage para almacenar la preferencia de idioma del usuario
const LANGUAGE_STORAGE_KEY = 'dexter-language-storage';

// English: Current persisted schema version supporting all 10 PokeAPI languages (backwards-compatible with v1)
// Español: Versión actual del esquema persistido con soporte para los 10 idiomas de PokéAPI (retrocompatible con v1)
export const LANGUAGE_STORE_VERSION = 2;

// English: Default language preference delegating detection to the operating system locale
// Español: Preferencia de idioma por defecto que delega la detección al locale del sistema operativo
export const DEFAULT_LANGUAGE_PREFERENCE: LanguagePreference = 'system';

// English: Persisted slice stored in AsyncStorage (excludes transient hydration flags and actions)
// Español: Porción persistida guardada en AsyncStorage (excluye banderas transitorias de hidratación y acciones)
export interface PersistedLanguageState {
    preference: LanguagePreference;
}

// English: State and actions contract for the persisted application language preference store
// Español: Contrato de estado y acciones para el store persistido de preferencia de idioma de la app
export interface LanguageStore {
    preference: LanguagePreference;
    hasHydrated: boolean;
    setPreference: (preference: LanguagePreference) => void;
    setHasHydrated: (hydrated: boolean) => void;
}

// English: Type guard verifying whether an unknown value is a non-null plain record
// Español: Type guard que verifica si un valor desconocido es un objeto registro no nulo
const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
};

// English: Normalizes raw persisted or regional language strings into a valid LanguagePreference via normalizeAppLanguage
// Español: Normaliza cadenas crudas o variantes regionales de idioma en una LanguagePreference válida mediante normalizeAppLanguage
const normalizeLanguagePreference = (rawValue: unknown): LanguagePreference => {
    if (typeof rawValue !== 'string') {
        return DEFAULT_LANGUAGE_PREFERENCE;
    }

    const trimmedLower = rawValue.trim().toLowerCase();
    if (trimmedLower === DEFAULT_LANGUAGE_PREFERENCE) {
        return DEFAULT_LANGUAGE_PREFERENCE;
    }

    return normalizeAppLanguage(rawValue) ?? DEFAULT_LANGUAGE_PREFERENCE;
};

// English: Pure migration helper validating and normalizing v1/v2 persisted language payloads into v2 state
// Español: Auxiliar puro de migración que valida y normaliza cargas persistidas v1/v2 de idioma a estado v2
export const migratePersistedLanguage = (
    persistedState: unknown
): PersistedLanguageState => {
    if (!isRecord(persistedState)) {
        return { preference: DEFAULT_LANGUAGE_PREFERENCE };
    }

    return {
        preference: normalizeLanguagePreference(persistedState.preference),
    };
};

// English: Global client-state store for persisted language preference with safe rehydration tracking
// Español: Store global de estado de cliente para la preferencia de idioma persistida con control seguro de hidratación
export const useLanguageStore = create<LanguageStore>()(
    persist(
        (set) => ({
            preference: DEFAULT_LANGUAGE_PREFERENCE,
            hasHydrated: false,
            setPreference: (preference: LanguagePreference): void => {
                set({ preference: normalizeLanguagePreference(preference) });
            },
            setHasHydrated: (hydrated: boolean): void => {
                set({ hasHydrated: hydrated });
            },
        }),
        {
            name: LANGUAGE_STORAGE_KEY,
            version: LANGUAGE_STORE_VERSION,
            storage: createJSONStorage<PersistedLanguageState>(() => AsyncStorage),
            partialize: (state: LanguageStore): PersistedLanguageState => ({
                preference: state.preference,
            }),
            migrate: (
                persistedState: unknown,
                _version: number
            ): PersistedLanguageState => {
                return migratePersistedLanguage(persistedState);
            },
            onRehydrateStorage: (state: LanguageStore) => {
                return (rehydratedState?: LanguageStore, error?: unknown): void => {
                    if (error && typeof __DEV__ !== 'undefined' && __DEV__) {
                        const reason =
                            error instanceof Error ? error.message : String(error);
                        console.warn(`[LanguageStore] Rehydration failed: ${reason}`);
                    }
                    if (rehydratedState) {
                        rehydratedState.setHasHydrated(true);
                    } else {
                        state.setHasHydrated(true);
                    }
                };
            },
        }
    )
);
