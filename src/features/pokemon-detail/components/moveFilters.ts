import type {
  PokemonMoveDamageClass,
  PokemonMoveLearnMethod,
  PokemonMoveSummary,
} from '../types';

// English: Filter state values for move learn method and damage category chips
// Español: Valores de estado de filtro para los chips de método de aprendizaje y categoría de daño
export type MoveMethodFilter = 'all' | PokemonMoveLearnMethod;
export type MoveCategoryFilter = 'all' | PokemonMoveDamageClass;

// English: Canonical display ordering for learn methods and damage categories
// Español: Orden canónico de visualización para métodos de aprendizaje y categorías de daño
export const ORDERED_LEARN_METHODS: readonly PokemonMoveLearnMethod[] = [
  'level-up',
  'machine',
  'egg',
  'tutor',
  'other',
];

export const ORDERED_DAMAGE_CATEGORIES: readonly PokemonMoveDamageClass[] = [
  'physical',
  'special',
  'status',
];

// English: Returns only the learn methods actually present in the current Pokémon's move list in canonical order
// Español: Devuelve únicamente los métodos de aprendizaje presentes en el Pokémon actual en orden canónico
export const getAvailableLearnMethods = (
  moves: readonly PokemonMoveSummary[]
): PokemonMoveLearnMethod[] => {
  const presentMethods = new Set<PokemonMoveLearnMethod>();

  for (const move of moves) {
    presentMethods.add(move.learnMethod);
    for (const method of move.learnMethods) {
      presentMethods.add(method);
    }
  }

  return ORDERED_LEARN_METHODS.filter((method) => presentMethods.has(method));
};

// English: Filters enriched Pokémon moves by learn method and damage category while preserving deterministic order
// Español: Filtra movimientos Pokémon enriquecidos por método de aprendizaje y categoría manteniendo el orden determinista
export const filterPokemonMoves = (
  moves: readonly PokemonMoveSummary[],
  methodFilter: MoveMethodFilter,
  categoryFilter: MoveCategoryFilter
): PokemonMoveSummary[] => {
  return moves.filter((move) => {
    const matchesMethod =
      methodFilter === 'all' ||
      move.learnMethod === methodFilter ||
      move.learnMethods.includes(methodFilter);
    const matchesCategory =
      categoryFilter === 'all' || move.damageClass === categoryFilter;

    return matchesMethod && matchesCategory;
  });
};
