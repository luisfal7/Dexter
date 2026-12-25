import React, { type ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonEncounterConditionKey, PokemonEncounterEntry, PokemonEncounterMethodKey } from '../types';
import { createPokemonEncounterRowStyles } from './PokemonEncounterRow.styles';

// English: Semantic capture chance thresholds separating high, medium, and rare encounter probabilities
// Español: Umbrales semánticos de probabilidad que distinguen encuentros frecuentes, medios y raros
const HIGH_CHANCE_THRESHOLD = 30;
const MEDIUM_CHANCE_THRESHOLD = 10;

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Strictly typed literal i18n keys for all 16 canonical capture methods
// Español: Llaves literales estrictamente tipadas de i18n para los 16 métodos canónicos de captura
const METHOD_LABEL_KEYS: Readonly<
  Record<PokemonEncounterMethodKey, `pokemonDetail.encounters.methods.${PokemonEncounterMethodKey}`>
> = {
  walk: 'pokemonDetail.encounters.methods.walk',
  oldRod: 'pokemonDetail.encounters.methods.oldRod',
  goodRod: 'pokemonDetail.encounters.methods.goodRod',
  superRod: 'pokemonDetail.encounters.methods.superRod',
  surf: 'pokemonDetail.encounters.methods.surf',
  rockSmash: 'pokemonDetail.encounters.methods.rockSmash',
  headbutt: 'pokemonDetail.encounters.methods.headbutt',
  darkGrass: 'pokemonDetail.encounters.methods.darkGrass',
  grassSpots: 'pokemonDetail.encounters.methods.grassSpots',
  caveSpots: 'pokemonDetail.encounters.methods.caveSpots',
  bridgeSpots: 'pokemonDetail.encounters.methods.bridgeSpots',
  surfSpots: 'pokemonDetail.encounters.methods.surfSpots',
  superRodSpots: 'pokemonDetail.encounters.methods.superRodSpots',
  gift: 'pokemonDetail.encounters.methods.gift',
  giftEgg: 'pokemonDetail.encounters.methods.giftEgg',
  onlyOne: 'pokemonDetail.encounters.methods.onlyOne',
};

// English: Strictly typed literal i18n keys for all 11 canonical active encounter conditions
// Español: Llaves literales estrictamente tipadas de i18n para las 11 condiciones activas canónicas
const CONDITION_LABEL_KEYS: Readonly<
  Record<PokemonEncounterConditionKey, `pokemonDetail.encounters.conditions.${PokemonEncounterConditionKey}`>
> = {
  timeMorning: 'pokemonDetail.encounters.conditions.timeMorning',
  timeDay: 'pokemonDetail.encounters.conditions.timeDay',
  timeNight: 'pokemonDetail.encounters.conditions.timeNight',
  seasonSpring: 'pokemonDetail.encounters.conditions.seasonSpring',
  seasonSummer: 'pokemonDetail.encounters.conditions.seasonSummer',
  seasonAutumn: 'pokemonDetail.encounters.conditions.seasonAutumn',
  seasonWinter: 'pokemonDetail.encounters.conditions.seasonWinter',
  swarmYes: 'pokemonDetail.encounters.conditions.swarmYes',
  radarOn: 'pokemonDetail.encounters.conditions.radarOn',
  radioHoenn: 'pokemonDetail.encounters.conditions.radioHoenn',
  radioSinnoh: 'pokemonDetail.encounters.conditions.radioSinnoh',
};

// English: Recognizable MaterialCommunityIcons glyphs paired with each capture method
// Español: Íconos reconocibles de MaterialCommunityIcons emparejados con cada método de captura
const METHOD_ICONS: Readonly<Record<PokemonEncounterMethodKey, MaterialIconName>> = {
  walk: 'grass', oldRod: 'fish', goodRod: 'fish', superRod: 'fish',
  surf: 'waves', rockSmash: 'hammer', headbutt: 'tree', darkGrass: 'sprout',
  grassSpots: 'leaf', caveSpots: 'terrain', bridgeSpots: 'bridge',
  surfSpots: 'water', superRodSpots: 'fish', gift: 'gift-outline',
  giftEgg: 'egg-outline', onlyOne: 'star-outline',
};
const FALLBACK_METHOD_ICON: MaterialIconName = 'map-marker-outline';

// English: Resolves the semantic pill color token from the consolidated encounter percentage
// Español: Resuelve el token de color semántico de la píldora a partir del porcentaje consolidado
const getEncounterChanceColor = (chance: number, colors: ColorPalette): string => {
  if (chance >= HIGH_CHANCE_THRESHOLD) return colors.encounterChance.high;
  if (chance >= MEDIUM_CHANCE_THRESHOLD) return colors.encounterChance.medium;
  return colors.encounterChance.low;
};

// English: Strictly typed props for the private presentational PokemonEncounterRow component
// Español: Props estrictamente tipadas para el componente presentacional privado PokemonEncounterRow
export interface PokemonEncounterRowProps {
  entry: PokemonEncounterEntry;
}

// English: Scannable wild encounter row displaying location, chance badge, method icon, level range, and conditions
// Español: Fila escaneable de encuentro salvaje con ubicación, probabilidad, ícono de método, nivel y condiciones
const PokemonEncounterRowComponent: React.FC<PokemonEncounterRowProps> = ({ entry }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonEncounterRowStyles);

  const methodLabel = entry.methodKey ? t(METHOD_LABEL_KEYS[entry.methodKey]) : entry.methodFallbackLabel;
  const methodIcon = entry.methodKey ? METHOD_ICONS[entry.methodKey] : FALLBACK_METHOD_ICON;
  const levelLabel =
    entry.maxLevel > 0
      ? entry.minLevel === entry.maxLevel
        ? t('pokemonDetail.encounters.levelSingle', { level: entry.minLevel })
        : t('pokemonDetail.encounters.levelRange', { min: entry.minLevel, max: entry.maxLevel })
      : null;

  return (
    <View style={styles.row}>
      <View style={styles.topRow}>
        <Text style={styles.locationName} numberOfLines={2}>{entry.locationName}</Text>
        {entry.chance !== null ? (
          <View style={[styles.chancePill, { backgroundColor: getEncounterChanceColor(entry.chance, colors) }]}>
            <Text style={styles.chanceText} numberOfLines={1}>
              {t('pokemonDetail.encounters.chanceValue', { chance: entry.chance })}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.metaRow}>
        <View style={styles.methodGroup}>
          <MaterialCommunityIcons name={methodIcon} size={metrics.icons.sm} color={colors.textMuted} />
          <Text style={styles.methodLabel} numberOfLines={1}>{methodLabel}</Text>
        </View>
        {levelLabel ? (
          <View style={styles.levelPill}>
            <Text style={styles.levelText} numberOfLines={1}>{levelLabel}</Text>
          </View>
        ) : null}
      </View>

      {entry.conditions.length > 0 ? (
        <View style={styles.conditionsRow}>
          {entry.conditions.map((condition) => (
            <View key={condition.slug} style={styles.conditionChip}>
              <Text style={styles.conditionText} numberOfLines={1}>
                {condition.conditionKey ? t(CONDITION_LABEL_KEYS[condition.conditionKey]) : condition.fallbackLabel}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping expanded accordion location lists lightweight
// Español: Exportación memoizada que mantiene ligeras las listas de ubicaciones en acordeones expandidos
export const PokemonEncounterRow = React.memo(PokemonEncounterRowComponent);
