// English: Backwards-compatible re-export of the shared Compare selection store preserving @/features/compare contracts
// Español: Re-exportación retrocompatible del store compartido de Comparativa preservando contratos de @/features/compare
export {
    MAX_COMPARE_SLOTS,
    MIN_COMPARE_SLOTS,
    buildComparePositionMap,
    useCompareStore,
} from '@/shared/store';
export type {
    CompareAddResult,
    CompareReplaceResult,
    CompareSelectionSummary,
    CompareStoreState,
    CompareToggleResult,
} from '@/shared/store';
