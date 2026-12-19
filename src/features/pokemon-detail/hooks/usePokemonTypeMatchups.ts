import { useMemo } from 'react';
import type { PokemonTypeName } from '@/shared/types';
import {
    calculateStaticTypeMatchups,
    createEmptyTypeMatchups,
} from '../services';
import type { TypeMatchupGroups } from '../types';

// English: Stable empty matchups fallback preventing new object allocations when no types are provided
// Español: Respaldo estable de enfrentamientos vacíos que evita nuevas asignaciones cuando no hay tipos
const EMPTY_TYPE_MATCHUPS: TypeMatchupGroups = createEmptyTypeMatchups();

// English: Stable no-op refetch preserving UsePokemonTypeMatchupsReturn compatibility without HTTP calls
// Español: Refetch estable sin operación que preserva el contrato UsePokemonTypeMatchupsReturn sin llamadas HTTP
const NOOP_REFETCH = async (): Promise<void> => {
    return;
};

// English: Public return contract exposed by the Pokémon defensive type matchups facade hook
// Español: Contrato de retorno público expuesto por el hook fachada de enfrentamientos defensivos de tipos
export interface UsePokemonTypeMatchupsReturn {
    matchups: TypeMatchupGroups;
    isLoading: boolean;
    isError: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

// English: Synchronous facade hook computing defensive type effectiveness from the static Gen VI–IX 18x18 chart (0 HTTP calls)
// Español: Hook fachada síncrono que calcula la efectividad defensiva desde la matriz estática 18x18 Gen VI–IX (0 llamadas HTTP)
export const usePokemonTypeMatchups = (
    types: readonly PokemonTypeName[] | undefined
): UsePokemonTypeMatchupsReturn => {
    // English: Deduplicate and sort types before computing matchups so dual-type combinations stay deterministic
    // Español: Deduplica y ordena los tipos antes de calcular defensas para mantener combinaciones dobles deterministas
    const normalizedTypes = useMemo<readonly PokemonTypeName[]>(() => {
        if (!types || types.length === 0) {
            return [];
        }
        return Array.from(new Set<PokemonTypeName>(types)).sort();
    }, [types]);

    // English: Instantaneous synchronous computation replacing legacy /type/{name} network requests
    // Español: Cálculo síncrono instantáneo que reemplaza las peticiones de red legacy a /type/{name}
    const matchups = useMemo<TypeMatchupGroups>(() => {
        if (normalizedTypes.length === 0) {
            return EMPTY_TYPE_MATCHUPS;
        }
        return calculateStaticTypeMatchups(normalizedTypes);
    }, [normalizedTypes]);

    return {
        matchups,
        isLoading: false,
        isError: false,
        error: null,
        refetch: NOOP_REFETCH,
    };
};
