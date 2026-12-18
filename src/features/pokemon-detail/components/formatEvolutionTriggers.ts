import type { TFunction } from 'i18next';
import type { EvolutionTriggerCondition } from '../types';

// English: Separator joining multiple conditions within a single evolution requirement group
// Español: Separador que une múltiples condiciones dentro de un mismo grupo de requisitos evolutivos
const CONDITION_SEPARATOR = ', ';

// English: Translates a single structured evolution trigger condition using i18next keys
// Español: Traduce una condición estructurada individual de gatillo de evolución usando llaves de i18next
export const formatEvolutionCondition = (
  condition: EvolutionTriggerCondition,
  t: TFunction
): string => {
  switch (condition.kind) {
    case 'level':
      return t('pokemonDetail.evolution.triggers.level', {
        level: condition.level,
      });
    case 'useItem':
      return t('pokemonDetail.evolution.triggers.useItem', {
        item: condition.item,
      });
    case 'trade':
      return t('pokemonDetail.evolution.triggers.trade');
    case 'tradeFor':
      return t('pokemonDetail.evolution.triggers.tradeFor', {
        species: condition.species,
      });
    case 'happiness':
      return t('pokemonDetail.evolution.triggers.happiness', {
        value: condition.value,
      });
    case 'affection':
      return t('pokemonDetail.evolution.triggers.affection', {
        value: condition.value,
      });
    case 'beauty':
      return t('pokemonDetail.evolution.triggers.beauty', {
        value: condition.value,
      });
    case 'holdItem':
      return t('pokemonDetail.evolution.triggers.holdItem', {
        item: condition.item,
      });
    case 'knowsMove':
      return t('pokemonDetail.evolution.triggers.knowsMove', {
        move: condition.move,
      });
    case 'knowsMoveType': {
      const translatedType = t(`pokedex.types.${condition.type.toLowerCase()}`, {
        defaultValue: condition.type,
      });
      return t('pokemonDetail.evolution.triggers.knowsMoveType', {
        type: translatedType,
      });
    }
    case 'location':
      return t('pokemonDetail.evolution.triggers.location', {
        location: condition.location,
      });
    case 'timeOfDay':
      return t(
        `pokemonDetail.evolution.triggers.timeOfDay.${condition.timeOfDay}`
      );
    case 'inRain':
      return t('pokemonDetail.evolution.triggers.inRain');
    case 'atkGtDef':
      return t('pokemonDetail.evolution.triggers.atkGtDef');
    case 'defGtAtk':
      return t('pokemonDetail.evolution.triggers.defGtAtk');
    case 'atkEqDef':
      return t('pokemonDetail.evolution.triggers.atkEqDef');
    case 'female':
      return t('pokemonDetail.evolution.triggers.female');
    case 'male':
      return t('pokemonDetail.evolution.triggers.male');
    case 'withSpecies':
      return t('pokemonDetail.evolution.triggers.withSpecies', {
        species: condition.species,
      });
    case 'withType': {
      const translatedType = t(`pokedex.types.${condition.type.toLowerCase()}`, {
        defaultValue: condition.type,
      });
      return t('pokemonDetail.evolution.triggers.withType', {
        type: translatedType,
      });
    }
    case 'turnUpsideDown':
      return t('pokemonDetail.evolution.triggers.turnUpsideDown');
    case 'custom':
      return condition.label;
  }
};

// English: Formats an array of simultaneous evolution conditions into a localized label
// Español: Formatea un arreglo de condiciones simultáneas de evolución en una etiqueta localizada
export const formatEvolutionTriggerGroup = (
  conditions: readonly EvolutionTriggerCondition[],
  t: TFunction
): string => {
  return conditions
    .map((condition) => formatEvolutionCondition(condition, t))
    .filter((label) => label.length > 0)
    .join(CONDITION_SEPARATOR);
};
