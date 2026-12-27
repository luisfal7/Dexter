import { useMemo } from 'react';
import {
    getPokemonPrimaryColorPair,
    resolvePokemonCardPalette,
} from '@/shared/api';
import type { PokemonCardPalette } from '@/shared/types';

// English: Memoized facade hook resolving a Pokémon's O(1) primary color pair and WCAG AA dual-gradient palette
// Español: Hook fachada memoizado que resuelve en O(1) el par de colores primarios y la paleta dual WCAG AA
export const usePokemonCardPalette = (
    id: number,
    isDark: boolean
): PokemonCardPalette => {
    return useMemo<PokemonCardPalette>(() => {
        const primaryColors = getPokemonPrimaryColorPair(id);
        return resolvePokemonCardPalette(primaryColors, isDark);
    }, [id, isDark]);
};
