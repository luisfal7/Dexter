// English: Canonical camelCase stat keys aligned with pokemonDetail.stats i18n keys
// Español: Claves canónicas en camelCase alineadas con las llaves i18n de pokemonDetail.stats
export type JudgeStatKey =
    | 'hp'
    | 'attack'
    | 'defense'
    | 'specialAttack'
    | 'specialDefense'
    | 'speed';

// English: Official display order of the 6 Pokémon stats inside the Stats Judge
// Español: Orden oficial de visualización de las 6 estadísticas Pokémon en el Juez de Estadísticas
export const ORDERED_JUDGE_STAT_KEYS: readonly JudgeStatKey[] = [
    'hp',
    'attack',
    'defense',
    'specialAttack',
    'specialDefense',
    'speed',
] as const;

// English: Official modern (Gen VII-IX) Stats Judge stat ratings including Hyper Training
// Español: Calificaciones oficiales modernas (Gen VII-IX) del Juez de Estadísticas incluyendo Entrenamiento Extremo
export type JudgeStatRating =
    | 'noGood'
    | 'decent'
    | 'prettyGood'
    | 'veryGood'
    | 'fantastic'
    | 'best'
    | 'hyperTrained';

// English: Horizontal selector order from lowest IV (0) to highest (31) followed by Hyper Trained
// Español: Orden horizontal del selector desde el IV más bajo (0) hasta el máximo (31) seguido de Entrenamiento Extremo
export const ORDERED_JUDGE_RATINGS: readonly JudgeStatRating[] = [
    'noGood',
    'decent',
    'prettyGood',
    'veryGood',
    'fantastic',
    'best',
    'hyperTrained',
] as const;

// English: Official overall potential tier bands across the 0..186 combined IV sum
// Español: Bandas oficiales de Potencial Global sobre la suma combinada de IVs (0..186)
export type JudgePotentialTier = 'ok' | 'good' | 'great' | 'amazing';

// English: Synthesized competitive diagnosis profile mapped 1-to-1 to statsJudge.profiles i18n keys
// Español: Perfil de diagnóstico competitivo sintetizado mapeado 1-a-1 a las llaves i18n statsJudge.profiles
export type JudgeCompetitiveProfile =
    | 'perfect6Iv'
    | 'perfect6IvBattleOnly'
    | 'competitivePhysical'
    | 'competitiveSpecial'
    | 'competitiveSpecialZeroAtk'
    | 'trickRoomOptimal'
    | 'nearOptimal'
    | 'solidCandidate'
    | 'needsTraining';

// English: Actionable Bottle Cap recommendation plan protecting strategic 0 IVs from Gold Bottle Caps
// Español: Plan accionable de Chapas que protege los IVs 0 estratégicos frente a la Chapa Dorada
export type JudgeBottleCapPlan =
    | 'none'
    | 'silver'
    | 'gold'
    | 'silverPreserveZero';

// English: Supported one-tap quick preset identifiers for rapid IV evaluation
// Español: Identificadores de presets rápidos de 1 toque para evaluación ágil de IVs
export type JudgePresetId =
    | 'perfect6Iv'
    | 'competitivePhysical'
    | 'competitiveSpecialZeroAtk'
    | 'trickRoom';

// English: Ordered display list of one-tap quick preset identifiers for the Stats Judge presets bar
// Español: Lista ordenada de visualización de identificadores de presets rápidos en la barra del Juez
export const ORDERED_JUDGE_PRESET_IDS: readonly JudgePresetId[] = [
    'perfect6Iv',
    'competitivePhysical',
    'competitiveSpecialZeroAtk',
    'trickRoom',
] as const;

// English: Official Bulbapedia IV bounds and inheritance metadata for a single Judge rating
// Español: Límites oficiales de IV según Bulbapedia y metadatos de herencia para una calificación del Juez
export interface JudgeRatingRangeInfo {
    readonly rating: JudgeStatRating;
    readonly naturalMin: number;
    readonly naturalMax: number;
    readonly combatMin: number;
    readonly combatMax: number;
    readonly isBreedingInheritableMax: boolean;
    readonly isHyperTrained: boolean;
}

// English: Polymorphic per-stat input accepting Judge rating, exact 0..31 value, or deduced IV range
// Español: Entrada polimórfica por estadística aceptando calificación del Juez, valor exacto 0..31 o rango deducido
export type JudgeStatInput =
    | { readonly mode: 'rating'; readonly rating: JudgeStatRating }
    | { readonly mode: 'exact'; readonly value: number }
    | { readonly mode: 'range'; readonly min: number; readonly max: number };

// English: Complete 6-stat input record consumed by the Stats Judge engine and facade hook
// Español: Registro completo de entrada de 6 estadísticas consumido por el motor del Juez y su hook fachada
export type JudgeStatsInputMap = Readonly<Record<JudgeStatKey, JudgeStatInput>>;

// English: Reusable one-tap preset definition pairing an identifier with its 6 stat inputs
// Español: Definición reutilizable de preset en 1 toque que asocia un identificador con sus 6 estadísticas
export interface JudgePresetDefinition {
    readonly id: JudgePresetId;
    readonly inputs: JudgeStatsInputMap;
}

// English: Normalized evaluation range for a single stat distinguishing combat effectiveness from breeding inheritance
// Español: Rango normalizado de evaluación por estadística distinguiendo rendimiento en combate frente a herencia en crianza
export interface EvaluatedStatRange {
    readonly key: JudgeStatKey;
    readonly rating: JudgeStatRating | null;
    readonly naturalMin: number;
    readonly naturalMax: number;
    readonly min: number;
    readonly max: number;
    readonly combatMin: number;
    readonly combatMax: number;
    readonly isExact: boolean;
    readonly isMaxCombat: boolean;
    readonly isMaxBreeding: boolean;
    readonly isHyperTrained: boolean;
    readonly isZero: boolean;
    readonly isStrategicZero: boolean;
}

// English: Complete synthesized Stats Judge verdict covering potential bands, competitive profile, and Bottle Cap guidance
// Español: Veredicto completo sintetizado del Juez cubriendo potencial global, perfil competitivo y guía de Chapas
export interface StatsJudgeVerdict {
    readonly stats: Readonly<Record<JudgeStatKey, EvaluatedStatRange>>;
    readonly minTotal: number;
    readonly maxTotal: number;
    readonly isExactTotal: boolean;
    readonly minPercent: number;
    readonly maxPercent: number;
    readonly minTier: JudgePotentialTier;
    readonly maxTier: JudgePotentialTier;
    readonly isAmbiguousTier: boolean;
    readonly perfectCombatCount: number;
    readonly perfectBreedingCount: number;
    readonly hyperTrainedCount: number;
    readonly zeroCount: number;
    readonly hasStrategicZeroSpeed: boolean;
    readonly hasStrategicZeroAttack: boolean;
    readonly hasOptimalZeroAttack: boolean;
    readonly profile: JudgeCompetitiveProfile;
    readonly bottleCapPlan: JudgeBottleCapPlan;
    readonly silverCapsNeeded: number;
    readonly priorityStatsToTrain: readonly JudgeStatKey[];
}

// English: Non-HP stat keys eligible to receive a +10% or -10% Pokémon Nature modifier
// Español: Claves de estadísticas distintas de PS que pueden recibir modificador de Naturaleza (+10% o -10%)
export type NatureModifiableStatKey = Exclude<JudgeStatKey, 'hp'>;

// English: Relative effect of a Pokémon Nature on a single stat without floating-point representation
// Español: Efecto relativo de una Naturaleza Pokémon sobre una estadística sin representación flotante
export type NatureStatModifier = 'boosted' | 'hindered' | 'neutral';

// English: Canonical union of all 25 official Pokémon Nature identifiers mapped to statsJudge.natures.*
// Español: Unión canónica de los 25 identificadores oficiales de Naturalezas mapeados a statsJudge.natures.*
export type PokemonNatureId =
    | 'hardy'
    | 'lonely'
    | 'brave'
    | 'adamant'
    | 'naughty'
    | 'bold'
    | 'docile'
    | 'relaxed'
    | 'impish'
    | 'lax'
    | 'timid'
    | 'hasty'
    | 'serious'
    | 'jolly'
    | 'naive'
    | 'modest'
    | 'mild'
    | 'quiet'
    | 'bashful'
    | 'rash'
    | 'calm'
    | 'gentle'
    | 'sassy'
    | 'careful'
    | 'quirky';

// English: Immutable metadata describing one of the 25 official Pokémon Natures
// Español: Metadatos inmutables que describen una de las 25 Naturalezas oficiales de Pokémon
export interface PokemonNatureInfo {
    readonly id: PokemonNatureId;
    readonly increasedStat: NatureModifiableStatKey | null;
    readonly decreasedStat: NatureModifiableStatKey | null;
    readonly isNeutral: boolean;
}

// English: Flat camelCase map of a Pokémon's 6 base stats used by the reverse IV calculator
// Español: Mapa plano en camelCase con las 6 estadísticas base de un Pokémon usadas por la calculadora inversa
export type PokemonBaseStatsMap = Readonly<Record<JudgeStatKey, number>>;

// English: Flat camelCase map of optional per-stat EVs (0..252 each, combined total <= 510)
// Español: Mapa plano en camelCase de EVs opcionales por estadística (0..252 cada uno, total <= 510)
export type PokemonEvMap = Readonly<Record<JudgeStatKey, number>>;

// English: Flat camelCase map of user-entered visible stat values (null when not yet filled)
// Español: Mapa plano en camelCase de valores de estadísticas visibles ingresados (null mientras está vacío)
export type PokemonObservedStatsMap = Readonly<Record<JudgeStatKey, number | null>>;

// English: Valid inclusive minimum and maximum stat bounds for a single stat under active config
// Español: Límites mínimo y máximo válidos inclusivos para una estadística bajo la configuración activa
export interface StatValidBounds {
    readonly minPossibleStat: number;
    readonly maxPossibleStat: number;
    readonly isShedinjaHp: boolean;
}

// English: Complete 6-stat valid bounds map powering bounded steppers and range hints in "From Stats" mode
// Español: Mapa completo de límites válidos de 6 stats para steppers acotados y rangos en "Desde Stats"
export type PokemonStatBoundsMap = Readonly<Record<JudgeStatKey, StatValidBounds>>;

// English: Lightweight Pokémon reference selected inside the "From Stats" reverse IV calculator
// Español: Referencia ligera de Pokémon seleccionada dentro de la calculadora inversa "Desde Stats"
export interface SelectedJudgePokemon {
    readonly id: number;
    readonly name: string;
    readonly imageUrl?: string;
}

// English: Complete input bundle accepted by the exact-integer reverse IV deduction engine
// Español: Conjunto completo de entrada aceptado por el motor de deducción inversa entera de IVs
export interface ReverseStatCalcInput {
    readonly pokemonId: number;
    readonly baseStats: PokemonBaseStatsMap;
    readonly level: number;
    readonly natureId: PokemonNatureId;
    readonly evs: PokemonEvMap;
    readonly observedStats: PokemonObservedStatsMap;
}

// English: Per-stat deduction outcome distinguishing empty, valid range, Shedinja HP, and impossible values
// Español: Resultado de deducción por estadística distinguiendo vacío, rango válido, PS de Shedinja e imposibles
export interface DeducedStatIvRange {
    readonly key: JudgeStatKey;
    readonly observedValue: number | null;
    readonly min: number | null;
    readonly max: number | null;
    readonly validIvs: readonly number[];
    readonly isExact: boolean;
    readonly isEmpty: boolean;
    readonly isImpossible: boolean;
    readonly isShedinjaHp: boolean;
    readonly minPossibleStat: number;
    readonly maxPossibleStat: number;
}

// English: Unified reverse IV deduction result feeding directly into Track 1's evaluateStatsJudge verdict
// Español: Resultado unificado de deducción inversa de IVs conectado directamente al veredicto del Track 1
export interface ReverseStatCalcResult {
    readonly stats: Readonly<Record<JudgeStatKey, DeducedStatIvRange>>;
    readonly totalEvs: number;
    readonly isEvTotalExceeded: boolean;
    readonly hasInvalidIndividualEv: boolean;
    readonly isComplete: boolean;
    readonly hasImpossibleStats: boolean;
    readonly hasShedinjaHpNotice: boolean;
    readonly canEvaluateVerdict: boolean;
    readonly judgeInputs: JudgeStatsInputMap | null;
    readonly verdict: StatsJudgeVerdict | null;
}
