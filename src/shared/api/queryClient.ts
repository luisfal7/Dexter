import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';

// English: Time unit constants used to compose cache durations cleanly
// Español: Constantes de unidades de tiempo usadas para componer duraciones de caché con claridad
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;

// English: Default stale window (15 minutes) before a cached query is refetched in the background
// Español: Ventana predeterminada de vigencia (15 minutos) antes de revalidar una consulta en segundo plano
const DEFAULT_STALE_TIME_MS = 15 * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: Default garbage-collection window (72 hours) for retaining persisted query cache entries
// Español: Ventana predeterminada de recolección de basura (72 horas) para conservar entradas cacheadas
const DEFAULT_GC_TIME_MS = 72 * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

// English: Default retry attempts for transient network errors
// Español: Número predeterminado de reintentos ante errores transitorios de red
const DEFAULT_RETRY_COUNT = 2;

// English: AsyncStorage key namespace for the persisted TanStack Query cache
// Español: Clave de espacio de nombres en AsyncStorage para la caché persistida de TanStack Query
const QUERY_CACHE_STORAGE_KEY = 'DEXTER_REACT_QUERY_OFFLINE_CACHE';

// English: Singleton TanStack Query client with shared caching defaults
// Español: Cliente Singleton de TanStack Query con valores predeterminados de caché compartidos
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: DEFAULT_STALE_TIME_MS,
            gcTime: DEFAULT_GC_TIME_MS,
            retry: DEFAULT_RETRY_COUNT,
        },
    },
});

// English: AsyncStorage persister for offline TanStack Query cache hydration
// Español: Persistidor de AsyncStorage para hidratar la caché offline de TanStack Query
export const asyncStoragePersister = createAsyncStoragePersister({
    storage: AsyncStorage,
    key: QUERY_CACHE_STORAGE_KEY,
});

// English: Centralized root query keys to prevent cache key collisions across features
// Español: Claves raíz de consulta centralizadas para evitar colisiones de caché entre features
export const queryKeys = {
    pokedex: ['pokedex'] as const,
    pokemonDetail: ['pokemon-detail'] as const,
    topTier: ['top-tier'] as const,
    news: ['news'] as const,
    favorites: ['favorites'] as const,
    items: ['items'] as const,
    compare: ['compare'] as const,
} as const;
