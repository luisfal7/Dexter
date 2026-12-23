// English: Public barrel export for compare feature facade hooks and session store
// Español: Barrel público de exportación para los hooks fachada y store de sesión del feature compare
export {
    EMPTY_COMPARE_ENTRIES,
    EMPTY_COMPARE_SLOTS,
    EMPTY_COMPARE_STAT_ROWS,
    EMPTY_DEFENSIVE_PROFILES,
    useComparePokemon,
} from './useComparePokemon';
export type { UseComparePokemonReturn } from './useComparePokemon';
export {
    MAX_COMPARE_SLOTS,
    MIN_COMPARE_SLOTS,
    buildComparePositionMap,
    useCompareStore,
} from './useCompareStore';
export type {
    CompareStoreState,
    CompareToggleResult,
} from './useCompareStore';
