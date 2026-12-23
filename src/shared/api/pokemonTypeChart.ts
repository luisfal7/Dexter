import type { PokemonTypeName } from '@/shared/types';

// English: Defensive type effectiveness multiplier thresholds for bucketing combined multipliers
// Español: Umbrales de multiplicadores de efectividad defensiva para agrupar multiplicadores combinados
const MULTIPLIER_SUPER_WEAK = 4;
const MULTIPLIER_WEAK = 2;
const MULTIPLIER_NORMAL = 1;
const MULTIPLIER_RESISTANT = 0.5;
const MULTIPLIER_SUPER_RESISTANT = 0.25;
const MULTIPLIER_IMMUNE = 0;

// English: Multiplicative factors applied when combining single- or dual-type defensive relations
// Español: Factores multiplicativos aplicados al combinar relaciones defensivas mono-tipo o doble-tipo
const DOUBLE_DAMAGE_FACTOR = 2;
const HALF_DAMAGE_FACTOR = 0.5;
const NO_DAMAGE_FACTOR = 0;

// English: Weighted scoring coefficients for computing the objective defensive solidity score
// Español: Coeficientes de ponderación para calcular el puntaje objetivo de solidez defensiva
const SOLIDITY_WEIGHT_IMMUNE = 3;
const SOLIDITY_WEIGHT_SUPER_RESISTANT = 2;
const SOLIDITY_WEIGHT_RESISTANT = 1;
const SOLIDITY_WEIGHT_WEAK = 1;
const SOLIDITY_WEIGHT_SUPER_WEAK = 2;

// English: Complete canonical ordered list of all 18 Pokémon elemental types
// Español: Lista canónica completa y ordenada de los 18 tipos elementales de Pokémon
export const ALL_POKEMON_TYPES: readonly PokemonTypeName[] = [
    'normal',
    'fire',
    'water',
    'electric',
    'grass',
    'ice',
    'fighting',
    'poison',
    'ground',
    'flying',
    'psychic',
    'bug',
    'rock',
    'ghost',
    'dragon',
    'steel',
    'dark',
    'fairy',
] as const;

// English: Lookup set for O(1) validation of canonical elemental type names
// Español: Conjunto de búsqueda para validación O(1) de nombres canónicos de tipos elementales
const CANONICAL_TYPE_SET: ReadonlySet<string> = new Set<string>(ALL_POKEMON_TYPES);

// English: Defensive type relation lists for a single defending elemental type in the Gen VI–IX chart
// Español: Listas de relaciones defensivas para un tipo elemental defensor en la tabla Gen VI–IX
export interface StaticTypeDefenseRelations {
    readonly doubleDamageFrom: readonly PokemonTypeName[];
    readonly halfDamageFrom: readonly PokemonTypeName[];
    readonly noDamageFrom: readonly PokemonTypeName[];
}

// English: Defensive effectiveness buckets grouped by combined damage multiplier
// Español: Grupos de efectividad defensiva clasificados por multiplicador combinado de daño
export interface TypeMatchupBuckets {
    superWeak: PokemonTypeName[];
    weak: PokemonTypeName[];
    normal: PokemonTypeName[];
    resistant: PokemonTypeName[];
    superResistant: PokemonTypeName[];
    immune: PokemonTypeName[];
}

// English: Immutable official Gen VI–IX defensive type effectiveness chart covering all 18 canonical types
// Español: Tabla oficial inmutable de efectividad defensiva Gen VI–IX cubriendo los 18 tipos canónicos
export const STATIC_TYPE_DEFENSE_CHART: Readonly<
    Record<PokemonTypeName, StaticTypeDefenseRelations>
> = {
    normal: {
        doubleDamageFrom: ['fighting'],
        halfDamageFrom: [],
        noDamageFrom: ['ghost'],
    },
    fire: {
        doubleDamageFrom: ['water', 'ground', 'rock'],
        halfDamageFrom: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'],
        noDamageFrom: [],
    },
    water: {
        doubleDamageFrom: ['electric', 'grass'],
        halfDamageFrom: ['fire', 'water', 'ice', 'steel'],
        noDamageFrom: [],
    },
    electric: {
        doubleDamageFrom: ['ground'],
        halfDamageFrom: ['electric', 'flying', 'steel'],
        noDamageFrom: [],
    },
    grass: {
        doubleDamageFrom: ['fire', 'ice', 'poison', 'flying', 'bug'],
        halfDamageFrom: ['water', 'electric', 'grass', 'ground'],
        noDamageFrom: [],
    },
    ice: {
        doubleDamageFrom: ['fire', 'fighting', 'rock', 'steel'],
        halfDamageFrom: ['ice'],
        noDamageFrom: [],
    },
    fighting: {
        doubleDamageFrom: ['flying', 'psychic', 'fairy'],
        halfDamageFrom: ['bug', 'rock', 'dark'],
        noDamageFrom: [],
    },
    poison: {
        doubleDamageFrom: ['ground', 'psychic'],
        halfDamageFrom: ['grass', 'fighting', 'poison', 'bug', 'fairy'],
        noDamageFrom: [],
    },
    ground: {
        doubleDamageFrom: ['water', 'grass', 'ice'],
        halfDamageFrom: ['poison', 'rock'],
        noDamageFrom: ['electric'],
    },
    flying: {
        doubleDamageFrom: ['electric', 'ice', 'rock'],
        halfDamageFrom: ['grass', 'fighting', 'bug'],
        noDamageFrom: ['ground'],
    },
    psychic: {
        doubleDamageFrom: ['bug', 'ghost', 'dark'],
        halfDamageFrom: ['fighting', 'psychic'],
        noDamageFrom: [],
    },
    bug: {
        doubleDamageFrom: ['fire', 'flying', 'rock'],
        halfDamageFrom: ['grass', 'fighting', 'ground'],
        noDamageFrom: [],
    },
    rock: {
        doubleDamageFrom: ['water', 'grass', 'fighting', 'ground', 'steel'],
        halfDamageFrom: ['normal', 'fire', 'poison', 'flying'],
        noDamageFrom: [],
    },
    ghost: {
        doubleDamageFrom: ['ghost', 'dark'],
        halfDamageFrom: ['poison', 'bug'],
        noDamageFrom: ['normal', 'fighting'],
    },
    dragon: {
        doubleDamageFrom: ['ice', 'dragon', 'fairy'],
        halfDamageFrom: ['fire', 'water', 'electric', 'grass'],
        noDamageFrom: [],
    },
    dark: {
        doubleDamageFrom: ['fighting', 'bug', 'fairy'],
        halfDamageFrom: ['ghost', 'dark'],
        noDamageFrom: ['psychic'],
    },
    steel: {
        doubleDamageFrom: ['fire', 'fighting', 'ground'],
        halfDamageFrom: [
            'normal',
            'grass',
            'ice',
            'flying',
            'psychic',
            'bug',
            'rock',
            'dragon',
            'steel',
            'fairy',
        ],
        noDamageFrom: ['poison'],
    },
    fairy: {
        doubleDamageFrom: ['poison', 'steel'],
        halfDamageFrom: ['fighting', 'bug', 'dark'],
        noDamageFrom: ['dragon'],
    },
};

// English: Type guard verifying whether a raw string belongs to the 18 canonical Pokémon elemental types
// Español: Type guard que verifica si una cadena cruda pertenece a los 18 tipos elementales canónicos
export const isCanonicalPokemonType = (value: string): value is PokemonTypeName => {
    return CANONICAL_TYPE_SET.has(value);
};

// English: Creates an empty TypeMatchupBuckets container with initialized arrays
// Español: Crea un contenedor TypeMatchupBuckets vacío con arreglos inicializados
export const createEmptyTypeMatchups = (): TypeMatchupBuckets => ({
    superWeak: [],
    weak: [],
    normal: [],
    resistant: [],
    superResistant: [],
    immune: [],
});

// English: Initializes a neutral 1x damage multiplier map covering all 18 canonical attacking types
// Español: Inicializa un mapa de multiplicadores neutrales 1x cubriendo los 18 tipos atacantes canónicos
const createNeutralDamageMultipliers = (): Record<PokemonTypeName, number> => {
    return ALL_POKEMON_TYPES.reduce<Record<PokemonTypeName, number>>(
        (accumulator, typeName) => {
            accumulator[typeName] = MULTIPLIER_NORMAL;
            return accumulator;
        },
        {} as Record<PokemonTypeName, number>
    );
};

// English: Groups finalized damage multipliers into the 6 defensive effectiveness buckets
// Español: Agrupa los multiplicadores finales de daño en los 6 grupos de efectividad defensiva
const bucketDamageMultipliers = (
    damageMultipliers: Readonly<Record<PokemonTypeName, number>>
): TypeMatchupBuckets => {
    const groups = createEmptyTypeMatchups();

    for (const attackingType of ALL_POKEMON_TYPES) {
        const multiplier = damageMultipliers[attackingType];

        if (multiplier === MULTIPLIER_SUPER_WEAK) {
            groups.superWeak.push(attackingType);
        } else if (multiplier === MULTIPLIER_WEAK) {
            groups.weak.push(attackingType);
        } else if (multiplier === MULTIPLIER_NORMAL) {
            groups.normal.push(attackingType);
        } else if (multiplier === MULTIPLIER_RESISTANT) {
            groups.resistant.push(attackingType);
        } else if (multiplier === MULTIPLIER_SUPER_RESISTANT) {
            groups.superResistant.push(attackingType);
        } else if (multiplier === MULTIPLIER_IMMUNE) {
            groups.immune.push(attackingType);
        }
    }

    return groups;
};

// English: Synchronously computes combined defensive type matchups from the static Gen VI–IX 18x18 chart (0 HTTP calls)
// Español: Calcula síncronamente las defensas combinadas desde la matriz estática 18x18 Gen VI–IX (0 llamadas HTTP)
export const calculateStaticTypeMatchups = (
    types: readonly PokemonTypeName[]
): TypeMatchupBuckets => {
    const uniqueTypes: PokemonTypeName[] = [];
    const seenTypes = new Set<PokemonTypeName>();

    for (const typeName of types) {
        if (isCanonicalPokemonType(typeName) && !seenTypes.has(typeName)) {
            seenTypes.add(typeName);
            uniqueTypes.push(typeName);
        }
    }

    if (uniqueTypes.length === 0) {
        return createEmptyTypeMatchups();
    }

    const damageMultipliers = createNeutralDamageMultipliers();

    for (const defendingType of uniqueTypes) {
        const relations = STATIC_TYPE_DEFENSE_CHART[defendingType];

        for (const sourceType of relations.doubleDamageFrom) {
            damageMultipliers[sourceType] *= DOUBLE_DAMAGE_FACTOR;
        }

        for (const sourceType of relations.halfDamageFrom) {
            damageMultipliers[sourceType] *= HALF_DAMAGE_FACTOR;
        }

        for (const sourceType of relations.noDamageFrom) {
            damageMultipliers[sourceType] *= NO_DAMAGE_FACTOR;
        }
    }

    return bucketDamageMultipliers(damageMultipliers);
};

// English: Computes the exact damage multiplier (4, 2, 1, 0.5, 0.25, or 0) of an attacking type against defending types
// Español: Calcula el multiplicador exacto de daño (4, 2, 1, 0.5, 0.25 o 0) de un tipo atacante frente a tipos defensores
export const getTypeEffectivenessMultiplier = (
    attackingType: PokemonTypeName,
    defendingTypes: readonly PokemonTypeName[]
): number => {
    if (!isCanonicalPokemonType(attackingType) || defendingTypes.length === 0) {
        return MULTIPLIER_NORMAL;
    }

    const seenTypes = new Set<PokemonTypeName>();
    let multiplier = MULTIPLIER_NORMAL;

    for (const defendingType of defendingTypes) {
        if (!isCanonicalPokemonType(defendingType) || seenTypes.has(defendingType)) {
            continue;
        }
        seenTypes.add(defendingType);

        const relations = STATIC_TYPE_DEFENSE_CHART[defendingType];
        if (relations.noDamageFrom.includes(attackingType)) {
            return MULTIPLIER_IMMUNE;
        }
        if (relations.doubleDamageFrom.includes(attackingType)) {
            multiplier *= DOUBLE_DAMAGE_FACTOR;
        } else if (relations.halfDamageFrom.includes(attackingType)) {
            multiplier *= HALF_DAMAGE_FACTOR;
        }
    }

    return multiplier;
};

// English: Computes the transparent integer Defensive Solidity Score from grouped defensive matchups
// Español: Calcula el puntaje entero transparente de Solidez Defensiva a partir de los grupos defensivos
export const computeDefensiveSolidityScore = (
    matchups: TypeMatchupBuckets
): number => {
    return (
        matchups.immune.length * SOLIDITY_WEIGHT_IMMUNE +
        matchups.superResistant.length * SOLIDITY_WEIGHT_SUPER_RESISTANT +
        matchups.resistant.length * SOLIDITY_WEIGHT_RESISTANT -
        matchups.weak.length * SOLIDITY_WEIGHT_WEAK -
        matchups.superWeak.length * SOLIDITY_WEIGHT_SUPER_WEAK
    );
};
