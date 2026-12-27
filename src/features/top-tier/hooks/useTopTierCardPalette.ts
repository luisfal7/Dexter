import { useMemo } from 'react';
import {
    getPokemonPrimaryColorPair,
    resolveTopTierCardPalette,
} from '@/shared/api';
import type { TopTierCardPalette } from '@/shared/types';

// English: Memoized facade hook resolving a Pokémon's WCAG AA horizontal Top Tier card palette in O(1)
// Español: Hook fachada memoizado que resuelve en O(1) la paleta horizontal WCAG AA de una tarjeta Top Tier
export const useTopTierCardPalette = (
    id: number,
    isDark: boolean
): TopTierCardPalette => {
    return useMemo<TopTierCardPalette>(() => {
        const primaryColors = getPokemonPrimaryColorPair(id);
        return resolveTopTierCardPalette(primaryColors, isDark);
    }, [id, isDark]);
};
