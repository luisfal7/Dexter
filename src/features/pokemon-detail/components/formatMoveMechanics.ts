import type { TFunction } from 'i18next';
import type { MoveMechanicsDetail, MoveStatKey } from '../types';

// English: Strictly typed formatted row displayed inside the Combat Mechanics section of MoveDetailCard
// Español: Fila formateada estrictamente tipada mostrada en la sección de Mecánicas de Combate de MoveDetailCard
export interface FormattedMoveMechanicRow {
  readonly key: string;
  readonly label: string;
  readonly value: string;
}

const STAT_CHANGE_SEPARATOR = ', ';

// English: Formats an unrecognized hyphenated API slug into title-cased fallback text
// Español: Formatea un slug con guiones no reconocido de la API en texto legible de respaldo
const formatSlugFallback = (slug: string): string =>
  slug
    .split('-')
    .filter((segment) => segment.length > 0)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');

// English: Resolves a localized stat label reusing pokemonDetail.stats.* plus accuracy and evasion
// Español: Resuelve una etiqueta localizada de estadística reutilizando pokemonDetail.stats.* más precisión y evasión
const resolveMoveStatLabel = (statKey: MoveStatKey, t: TFunction): string => {
  if (statKey === 'accuracy') return t('pokemonDetail.moveDetail.statAccuracy');
  if (statKey === 'evasion') return t('pokemonDetail.moveDetail.statEvasion');
  return t(`pokemonDetail.stats.${statKey}`);
};

// English: Formats a nullable min/max count pair into a localized range or exact integer string
// Español: Formatea un par anulable mín/máx en un rango localizado o entero exacto
const formatCountRange = (min: number | null, max: number | null, t: TFunction): string | null => {
  if (min === null && max === null) return null;
  if (min !== null && max !== null) {
    return min === max ? String(min) : t('pokemonDetail.moveDetail.rangeValue', { min, max });
  }
  return String(min ?? max);
};

// English: Builds only applicable localized combat mechanic rows, omitting null/zero/none fields to avoid noise
// Español: Construye solo las filas localizadas de mecánicas aplicables, omitiendo campos nulos/cero/none sin ruido
export const formatMoveMechanics = (
  mechanics: MoveMechanicsDetail,
  t: TFunction
): FormattedMoveMechanicRow[] => {
  const rows: FormattedMoveMechanicRow[] = [];
  const push = (key: string, label: string, value: string): void => {
    rows.push({ key, label, value });
  };

  if (mechanics.target && mechanics.target.trim().length > 0) {
    const slug = mechanics.target.trim();
    push(
      'target',
      t('pokemonDetail.moveDetail.target'),
      t(`pokemonDetail.moveDetail.targets.${slug}`, { defaultValue: formatSlugFallback(slug) })
    );
  }

  if (mechanics.generationNumber !== null && mechanics.generationNumber > 0) {
    push(
      'debutGeneration',
      t('pokemonDetail.moveDetail.debutGeneration'),
      t(`pokedex.generations.${mechanics.generationNumber}.name`, {
        defaultValue: String(mechanics.generationNumber),
      })
    );
  }

  if (mechanics.ailment && mechanics.ailment !== 'none') {
    const ailmentName = t(`pokemonDetail.moveDetail.ailments.${mechanics.ailment}`, {
      defaultValue: formatSlugFallback(mechanics.ailment),
    });
    const value =
      mechanics.ailmentChance > 0
        ? `${ailmentName} ${t('pokemonDetail.moveDetail.chanceSuffix', { chance: mechanics.ailmentChance })}`
        : ailmentName;
    push('ailment', t('pokemonDetail.moveDetail.ailment'), value);
  }

  if (mechanics.flinchChance > 0) {
    push(
      'flinchChance',
      t('pokemonDetail.moveDetail.flinchChance'),
      t('pokemonDetail.moveDetail.percentValue', { value: mechanics.flinchChance })
    );
  }

  if (mechanics.critRate > 0) {
    push('critRate', t('pokemonDetail.moveDetail.critRate'), `+${mechanics.critRate}`);
  }

  if (mechanics.drain > 0) {
    push('drain', t('pokemonDetail.moveDetail.drain'), `+${t('pokemonDetail.moveDetail.percentValue', { value: mechanics.drain })}`);
  } else if (mechanics.drain < 0) {
    push('recoil', t('pokemonDetail.moveDetail.recoil'), t('pokemonDetail.moveDetail.percentValue', { value: Math.abs(mechanics.drain) }));
  }

  if (mechanics.healing > 0) {
    push('healing', t('pokemonDetail.moveDetail.healing'), `+${t('pokemonDetail.moveDetail.percentValue', { value: mechanics.healing })}`);
  }

  const hitsRange = formatCountRange(mechanics.minHits, mechanics.maxHits, t);
  if (hitsRange !== null) push('hits', t('pokemonDetail.moveDetail.hits'), hitsRange);

  const turnsRange = formatCountRange(mechanics.minTurns, mechanics.maxTurns, t);
  if (turnsRange !== null) push('turns', t('pokemonDetail.moveDetail.turns'), turnsRange);

  if (mechanics.statChanges.length > 0) {
    const formatted = mechanics.statChanges
      .map((item) => `${resolveMoveStatLabel(item.statKey, t)} ${item.change > 0 ? `+${item.change}` : String(item.change)}`)
      .join(STAT_CHANGE_SEPARATOR);
    const value =
      mechanics.statChance > 0
        ? `${formatted} ${t('pokemonDetail.moveDetail.chanceSuffix', { chance: mechanics.statChance })}`
        : formatted;
    push('statChanges', t('pokemonDetail.moveDetail.statChanges'), value);
  }

  return rows;
};
