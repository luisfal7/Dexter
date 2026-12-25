import type {
    JudgeStatKey,
    NatureModifiableStatKey,
    NatureStatModifier,
    PokemonNatureId,
    PokemonNatureInfo,
} from '../types/statsJudge.types';

// English: Default neutral Pokémon Nature used when initializing the reverse IV calculator
// Español: Naturaleza Pokémon neutral predeterminada usada al inicializar la calculadora inversa de IVs
export const DEFAULT_POKEMON_NATURE_ID: PokemonNatureId = 'hardy';

// English: Helper creating a neutral Pokémon Nature entry with no stat modifiers
// Español: Helper que crea una entrada de Naturaleza Pokémon neutral sin modificadores de estadísticas
const createNeutralNature = (id: PokemonNatureId): PokemonNatureInfo => ({
    id,
    increasedStat: null,
    decreasedStat: null,
    isNeutral: true,
});

// English: Helper creating a Pokémon Nature entry with +10% increasedStat and -10% decreasedStat
// Español: Helper que crea una entrada de Naturaleza Pokémon con +10% en increasedStat y -10% en decreasedStat
const createModifiedNature = (
    id: PokemonNatureId,
    increasedStat: NatureModifiableStatKey,
    decreasedStat: NatureModifiableStatKey
): PokemonNatureInfo => ({
    id,
    increasedStat,
    decreasedStat,
    isNeutral: false,
});

// English: Complete static catalog of all 25 official Pokémon Natures in canonical game order (0 HTTP)
// Español: Catálogo estático completo de las 25 Naturalezas oficiales de Pokémon en orden canónico (0 HTTP)
export const POKEMON_NATURES: readonly PokemonNatureInfo[] = [
    // English: Attack-focused row (Hardy is neutral)
    // Español: Fila orientada a Ataque (Hardy/Fuerte es neutral)
    createNeutralNature('hardy'),
    createModifiedNature('lonely', 'attack', 'defense'),
    createModifiedNature('brave', 'attack', 'speed'),
    createModifiedNature('adamant', 'attack', 'specialAttack'),
    createModifiedNature('naughty', 'attack', 'specialDefense'),

    // English: Defense-focused row (Docile is neutral)
    // Español: Fila orientada a Defensa (Docile/Dócil es neutral)
    createModifiedNature('bold', 'defense', 'attack'),
    createNeutralNature('docile'),
    createModifiedNature('relaxed', 'defense', 'speed'),
    createModifiedNature('impish', 'defense', 'specialAttack'),
    createModifiedNature('lax', 'defense', 'specialDefense'),

    // English: Speed-focused row (Serious is neutral)
    // Español: Fila orientada a Velocidad (Serious/Seria es neutral)
    createModifiedNature('timid', 'speed', 'attack'),
    createModifiedNature('hasty', 'speed', 'defense'),
    createNeutralNature('serious'),
    createModifiedNature('jolly', 'speed', 'specialAttack'),
    createModifiedNature('naive', 'speed', 'specialDefense'),

    // English: Special Attack-focused row (Bashful is neutral)
    // Español: Fila orientada a Ataque Especial (Bashful/Tímida es neutral)
    createModifiedNature('modest', 'specialAttack', 'attack'),
    createModifiedNature('mild', 'specialAttack', 'defense'),
    createModifiedNature('quiet', 'specialAttack', 'speed'),
    createNeutralNature('bashful'),
    createModifiedNature('rash', 'specialAttack', 'specialDefense'),

    // English: Special Defense-focused row (Quirky is neutral)
    // Español: Fila orientada a Defensa Especial (Quirky/Rara es neutral)
    createModifiedNature('calm', 'specialDefense', 'attack'),
    createModifiedNature('gentle', 'specialDefense', 'defense'),
    createModifiedNature('sassy', 'specialDefense', 'speed'),
    createModifiedNature('careful', 'specialDefense', 'specialAttack'),
    createNeutralNature('quirky'),
];

// English: O(1) lookup dictionary indexing all 25 official Pokémon Natures by PokemonNatureId
// Español: Diccionario de búsqueda O(1) que indexa las 25 Naturalezas oficiales por PokemonNatureId
export const POKEMON_NATURES_BY_ID: Readonly<
    Record<PokemonNatureId, PokemonNatureInfo>
> = {
    hardy: createNeutralNature('hardy'),
    lonely: createModifiedNature('lonely', 'attack', 'defense'),
    brave: createModifiedNature('brave', 'attack', 'speed'),
    adamant: createModifiedNature('adamant', 'attack', 'specialAttack'),
    naughty: createModifiedNature('naughty', 'attack', 'specialDefense'),
    bold: createModifiedNature('bold', 'defense', 'attack'),
    docile: createNeutralNature('docile'),
    relaxed: createModifiedNature('relaxed', 'defense', 'speed'),
    impish: createModifiedNature('impish', 'defense', 'specialAttack'),
    lax: createModifiedNature('lax', 'defense', 'specialDefense'),
    timid: createModifiedNature('timid', 'speed', 'attack'),
    hasty: createModifiedNature('hasty', 'speed', 'defense'),
    serious: createNeutralNature('serious'),
    jolly: createModifiedNature('jolly', 'speed', 'specialAttack'),
    naive: createModifiedNature('naive', 'speed', 'specialDefense'),
    modest: createModifiedNature('modest', 'specialAttack', 'attack'),
    mild: createModifiedNature('mild', 'specialAttack', 'defense'),
    quiet: createModifiedNature('quiet', 'specialAttack', 'speed'),
    bashful: createNeutralNature('bashful'),
    rash: createModifiedNature('rash', 'specialAttack', 'specialDefense'),
    calm: createModifiedNature('calm', 'specialDefense', 'attack'),
    gentle: createModifiedNature('gentle', 'specialDefense', 'defense'),
    sassy: createModifiedNature('sassy', 'specialDefense', 'speed'),
    careful: createModifiedNature('careful', 'specialDefense', 'specialAttack'),
    quirky: createNeutralNature('quirky'),
};

// English: Resolves whether a given Nature boosts (+10%), hinders (-10%), or leaves a stat neutral
// Español: Resuelve si una Naturaleza dada potencia (+10%), reduce (-10%) o deja neutral una estadística
export const getNatureModifierForStat = (
    natureId: PokemonNatureId,
    statKey: JudgeStatKey
): NatureStatModifier => {
    if (statKey === 'hp') {
        return 'neutral';
    }

    const nature = POKEMON_NATURES_BY_ID[natureId];
    if (nature.increasedStat === statKey) {
        return 'boosted';
    }
    if (nature.decreasedStat === statKey) {
        return 'hindered';
    }
    return 'neutral';
};
