import type {
    JudgePresetDefinition,
    JudgePresetId,
    JudgeStatInput,
    JudgeStatRating,
    JudgeStatsInputMap,
} from '../types/statsJudge.types';

// English: Pure helper creating an immutable rating-mode stat input
// Español: Helper puro que crea una entrada de estadística inmutable en modo calificación
const ratingInput = (rating: JudgeStatRating): JudgeStatInput => ({
    mode: 'rating',
    rating,
});

// English: Individual preset 6-stat templates avoiding indexed tuple access for strict TypeScript safety
// Español: Plantillas individuales de 6 estadísticas por preset evitando acceso indexado para tipado estricto
const PERFECT_6IV_INPUTS: JudgeStatsInputMap = {
    hp: ratingInput('best'),
    attack: ratingInput('best'),
    defense: ratingInput('best'),
    specialAttack: ratingInput('best'),
    specialDefense: ratingInput('best'),
    speed: ratingInput('best'),
};

const COMPETITIVE_PHYSICAL_INPUTS: JudgeStatsInputMap = {
    hp: ratingInput('best'),
    attack: ratingInput('best'),
    defense: ratingInput('best'),
    specialAttack: ratingInput('decent'),
    specialDefense: ratingInput('best'),
    speed: ratingInput('best'),
};

const COMPETITIVE_SPECIAL_ZERO_ATK_INPUTS: JudgeStatsInputMap = {
    hp: ratingInput('best'),
    attack: ratingInput('noGood'),
    defense: ratingInput('best'),
    specialAttack: ratingInput('best'),
    specialDefense: ratingInput('best'),
    speed: ratingInput('best'),
};

const TRICK_ROOM_INPUTS: JudgeStatsInputMap = {
    hp: ratingInput('best'),
    attack: ratingInput('best'),
    defense: ratingInput('best'),
    specialAttack: ratingInput('best'),
    specialDefense: ratingInput('best'),
    speed: ratingInput('noGood'),
};

// English: Default 6x Best (31) initial state so users evaluating raid/bred Pokémon only adjust 1-2 imperfect stats
// Español: Estado inicial por defecto 6x Inmejorable (31) para que el usuario ajuste solo 1-2 estadísticas imperfectas
export const DEFAULT_JUDGE_STATS_INPUT: JudgeStatsInputMap = PERFECT_6IV_INPUTS;

// English: Ordered one-tap quick presets covering the 4 most common competitive Pokémon IV archetypes
// Español: Presets ordenados en 1 toque cubriendo los 4 arquetipos competitivos más frecuentes de IVs Pokémon
export const STATS_JUDGE_PRESETS: readonly JudgePresetDefinition[] = [
    { id: 'perfect6Iv', inputs: PERFECT_6IV_INPUTS },
    { id: 'competitivePhysical', inputs: COMPETITIVE_PHYSICAL_INPUTS },
    {
        id: 'competitiveSpecialZeroAtk',
        inputs: COMPETITIVE_SPECIAL_ZERO_ATK_INPUTS,
    },
    { id: 'trickRoom', inputs: TRICK_ROOM_INPUTS },
];

// English: Lookup map indexing one-tap preset inputs by JudgePresetId for O(1) application
// Español: Mapa de consulta que indexa las entradas de presets en 1 toque por JudgePresetId en O(1)
const PRESET_INPUTS_BY_ID: Readonly<Record<JudgePresetId, JudgeStatsInputMap>> =
    {
        perfect6Iv: PERFECT_6IV_INPUTS,
        competitivePhysical: COMPETITIVE_PHYSICAL_INPUTS,
        competitiveSpecialZeroAtk: COMPETITIVE_SPECIAL_ZERO_ATK_INPUTS,
        trickRoom: TRICK_ROOM_INPUTS,
    };

// English: Returns a fresh copy of the default 6x Best (31) judge inputs
// Español: Devuelve una copia limpia de las entradas iniciales por defecto 6x Inmejorable (31)
export const createDefaultJudgeInputs = (): JudgeStatsInputMap => ({
    ...DEFAULT_JUDGE_STATS_INPUT,
});

// English: Returns a fresh copy of the 6-stat input map for a requested quick preset ID
// Español: Devuelve una copia limpia del mapa de 6 estadísticas para un identificador de preset rápido
export const getPresetJudgeInputs = (
    presetId: JudgePresetId
): JudgeStatsInputMap => ({
    ...PRESET_INPUTS_BY_ID[presetId],
});
