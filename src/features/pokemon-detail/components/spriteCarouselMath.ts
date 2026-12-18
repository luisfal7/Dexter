// English: Default upper bound for visible pagination dots in the sprite carousel
// Español: Límite superior por defecto de puntos de paginación visibles en el carrusel de sprites
export const DEFAULT_MAX_VISIBLE_DOTS = 5;

// English: Computes the next circular sprite index for any positive or negative step without out-of-bounds jumps
// Español: Calcula el siguiente índice circular de sprite para cualquier paso positivo o negativo sin saltos fuera de rango
export const getCircularSpriteIndex = (
  currentIndex: number,
  step: number,
  total: number
): number => {
  if (!Number.isFinite(total)) {
    return 0;
  }

  const safeTotal = Math.floor(total);
  if (safeTotal <= 1) {
    return 0;
  }

  const safeCurrent = Number.isFinite(currentIndex)
    ? Math.trunc(currentIndex)
    : 0;
  const safeStep = Number.isFinite(step) ? Math.trunc(step) : 0;
  const wrapped = (safeCurrent + safeStep) % safeTotal;

  return wrapped < 0 ? wrapped + safeTotal : wrapped;
};

// English: Returns a bounded window of consecutive dot indices centered around activeIndex
// Español: Devuelve una ventana acotada de índices consecutivos de puntos centrada alrededor de activeIndex
export const getVisibleDotIndices = (
  activeIndex: number,
  total: number,
  maxDots: number = DEFAULT_MAX_VISIBLE_DOTS
): readonly number[] => {
  if (!Number.isFinite(total) || !Number.isFinite(maxDots)) {
    return [];
  }

  const safeTotal = Math.floor(total);
  const safeMaxDots = Math.floor(maxDots);

  if (safeTotal <= 0 || safeMaxDots <= 0) {
    return [];
  }

  const windowSize = Math.min(safeTotal, safeMaxDots);
  const safeActive = Number.isFinite(activeIndex) ? Math.trunc(activeIndex) : 0;
  const clampedActive = Math.max(0, Math.min(safeActive, safeTotal - 1));
  const halfWindow = Math.floor(windowSize / 2);
  const maxStart = safeTotal - windowSize;
  const start = Math.max(0, Math.min(clampedActive - halfWindow, maxStart));

  const indices: number[] = [];
  for (let offset = 0; offset < windowSize; offset += 1) {
    indices.push(start + offset);
  }

  return indices;
};
