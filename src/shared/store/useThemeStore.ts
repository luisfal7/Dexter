import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
    DEFAULT_THEME_PREFERENCE,
    normalizeThemePreference,
    type ThemePreference,
} from '@/shared/types';

// English: Persistent AsyncStorage key for storing the user's theme preference
// Español: Clave persistente en AsyncStorage para almacenar la preferencia de tema del usuario
const THEME_STORAGE_KEY = 'dexter-theme-storage';

// English: Current persisted schema version for the 3-state theme preference store
// Español: Versión actual del esquema persistido para el store de preferencia de tema de 3 estados
export const THEME_STORE_VERSION = 1;

// English: Re-exported default theme preference for convenient access from @/shared/store
// Español: Re-exportación de la preferencia de tema por defecto para acceso cómodo desde @/shared/store
export { DEFAULT_THEME_PREFERENCE };

// English: Persisted slice stored in AsyncStorage (excludes transient hydration flags and actions)
// Español: Porción persistida guardada en AsyncStorage (excluye banderas transitorias de hidratación y acciones)
export interface PersistedThemeState {
    preference: ThemePreference;
}

// English: State and actions contract for the persisted application theme preference store
// Español: Contrato de estado y acciones para el store persistido de preferencia de tema de la app
export interface ThemeStore {
    preference: ThemePreference;
    hasHydrated: boolean;
    setPreference: (preference: ThemePreference) => void;
    setHasHydrated: (hydrated: boolean) => void;
}

// English: Type guard verifying whether an unknown value is a non-null plain record
// Español: Type guard que verifica si un valor desconocido es un objeto registro no nulo
const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
};

// English: Pure migration helper safely recovering null, corrupt, or unknown persisted theme payloads to 'system'
// Español: Auxiliar puro de migración que recupera cargas nulas, corruptas o desconocidas de tema a 'system'
export const migratePersistedTheme = (
    persistedState: unknown
): PersistedThemeState => {
    if (!isRecord(persistedState)) {
        return { preference: DEFAULT_THEME_PREFERENCE };
    }

    return {
        preference: normalizeThemePreference(persistedState.preference),
    };
};

// English: Global client-state store for persisted theme preference with resilient hydration tracking
// Español: Store global de estado de cliente para preferencia de tema persistida con hidratación resiliente
export const useThemeStore = create<ThemeStore>()(
    persist(
        (set) => ({
            preference: DEFAULT_THEME_PREFERENCE,
            hasHydrated: false,
            setPreference: (preference: ThemePreference): void => {
                set({ preference: normalizeThemePreference(preference) });
            },
            setHasHydrated: (hydrated: boolean): void => {
                set({ hasHydrated: hydrated });
            },
        }),
        {
            name: THEME_STORAGE_KEY,
            version: THEME_STORE_VERSION,
            storage: createJSONStorage<PersistedThemeState>(() => AsyncStorage),
            partialize: (state: ThemeStore): PersistedThemeState => ({
                preference: state.preference,
            }),
            migrate: (
                persistedState: unknown,
                _version: number
            ): PersistedThemeState => {
                return migratePersistedTheme(persistedState);
            },
            onRehydrateStorage: (state: ThemeStore) => {
                return (rehydratedState?: ThemeStore, error?: unknown): void => {
                    if (error && typeof __DEV__ !== 'undefined' && __DEV__) {
                        const reason =
                            error instanceof Error ? error.message : String(error);
                        console.warn(`[ThemeStore] Rehydration failed: ${reason}`);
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
