import React from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from '@/shared/i18n';
import type { PokemonBreedingProfile, PokemonEggGroupKey } from '../types';
import { styles } from './PokemonBreeding.styles';

// English: Percentage bounds for safe bipartite gender bar rendering
// Español: Límites porcentuales para renderizar de forma segura la barra bipartita de género
const MIN_PERCENT = 0;
const MAX_PERCENT = 100;

// English: Strictly typed literal i18n key map covering all 15 official PokéAPI egg groups
// Español: Mapa literal estrictamente tipado de llaves i18n cubriendo los 15 grupos huevo oficiales de PokéAPI
const EGG_GROUP_KEYS: Readonly<
  Record<PokemonEggGroupKey, `pokemonDetail.breeding.eggGroupNames.${PokemonEggGroupKey}`>
> = {
  monster: 'pokemonDetail.breeding.eggGroupNames.monster',
  water1: 'pokemonDetail.breeding.eggGroupNames.water1',
  bug: 'pokemonDetail.breeding.eggGroupNames.bug',
  flying: 'pokemonDetail.breeding.eggGroupNames.flying',
  ground: 'pokemonDetail.breeding.eggGroupNames.ground',
  fairy: 'pokemonDetail.breeding.eggGroupNames.fairy',
  plant: 'pokemonDetail.breeding.eggGroupNames.plant',
  humanshape: 'pokemonDetail.breeding.eggGroupNames.humanshape',
  water3: 'pokemonDetail.breeding.eggGroupNames.water3',
  mineral: 'pokemonDetail.breeding.eggGroupNames.mineral',
  indeterminate: 'pokemonDetail.breeding.eggGroupNames.indeterminate',
  water2: 'pokemonDetail.breeding.eggGroupNames.water2',
  ditto: 'pokemonDetail.breeding.eggGroupNames.ditto',
  dragon: 'pokemonDetail.breeding.eggGroupNames.dragon',
  noEggs: 'pokemonDetail.breeding.eggGroupNames.noEggs',
};

// English: Strictly typed props for the private presentational PokemonBreeding component
// Español: Props estrictamente tipadas para el componente presentacional privado PokemonBreeding
export interface PokemonBreedingProps {
  breeding: PokemonBreedingProfile;
}

// English: Clamps a gender ratio percentage within 0..100 for flex bar rendering without layout artifacts
// Español: Acota un porcentaje de género dentro de 0..100 para renderizar la barra flex sin artefactos visuales
const clampPercent = (value: number | null): number =>
  value === null || !Number.isFinite(value)
    ? MIN_PERCENT
    : Math.max(MIN_PERCENT, Math.min(MAX_PERCENT, value));

// English: Pure presentational card rendering gender ratio bar, localized egg groups, and hatch cycles
// Español: Tarjeta presentacional pura que renderiza barra de género, grupos huevo localizados y ciclos de eclosión
const PokemonBreedingComponent: React.FC<PokemonBreedingProps> = ({ breeding }) => {
  const { t } = useTranslation();
  const notAvailable = t('pokemonDetail.moves.metrics.notAvailable');

  const isGenderless =
    breeding.isGenderless ||
    (breeding.malePercent === null && breeding.femalePercent === null);
  const malePercent = clampPercent(breeding.malePercent);
  const femalePercent = clampPercent(breeding.femalePercent);

  const genderAccessibilityLabel = isGenderless
    ? t('pokemonDetail.breeding.genderless')
    : `${t('pokemonDetail.breeding.maleLabel')} ${malePercent}%, ${t('pokemonDetail.breeding.femaleLabel')} ${femalePercent}%`;

  const hatchLabel =
    breeding.canBreed && breeding.hatchCycles !== null && breeding.hatchSteps !== null
      ? t('pokemonDetail.breeding.hatchCyclesFormat', {
          cycles: breeding.hatchCycles,
          steps: breeding.hatchSteps.toLocaleString(),
        })
      : notAvailable;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('pokemonDetail.breeding.title')}</Text>

      <View style={styles.card}>
        <View
          style={[styles.row, styles.rowDivider]}
          accessible
          accessibilityLabel={`${t('pokemonDetail.breeding.gender')}: ${genderAccessibilityLabel}`}
        >
          <Text style={styles.rowLabel}>{t('pokemonDetail.breeding.gender')}</Text>

          {isGenderless ? (
            <View style={styles.genderlessPill}>
              <View style={styles.genderlessDot} />
              <Text style={styles.eggPillText} numberOfLines={1}>
                {t('pokemonDetail.breeding.genderless')}
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.genderBarTrack}>
                {malePercent > MIN_PERCENT ? (
                  <View style={[styles.genderBarMale, { flex: malePercent }]} />
                ) : null}
                {femalePercent > MIN_PERCENT ? (
                  <View style={[styles.genderBarFemale, { flex: femalePercent }]} />
                ) : null}
              </View>

              <View style={styles.genderLabelsRow}>
                {malePercent > MIN_PERCENT ? (
                  <Text style={styles.maleRatioText} numberOfLines={1}>
                    {t('pokemonDetail.breeding.maleRatio', { percent: malePercent })}
                  </Text>
                ) : <View />}
                {femalePercent > MIN_PERCENT ? (
                  <Text style={styles.femaleRatioText} numberOfLines={1}>
                    {t('pokemonDetail.breeding.femaleRatio', { percent: femalePercent })}
                  </Text>
                ) : null}
              </View>
            </>
          )}
        </View>

        <View style={[styles.inlineRow, styles.rowDivider]}>
          <Text style={styles.rowLabel}>{t('pokemonDetail.breeding.eggGroups')}</Text>

          {breeding.canBreed && breeding.eggGroups.length > 0 ? (
            <View style={styles.pillGroup}>
              {breeding.eggGroups.map((group) => (
                <View key={group} style={styles.eggPill}>
                  <Text style={styles.eggPillText} numberOfLines={1}>
                    {t(EGG_GROUP_KEYS[group])}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.eggPill}>
              <Text style={styles.eggPillText} numberOfLines={1}>
                {t('pokemonDetail.breeding.cannotBreed')}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.inlineRow}>
          <Text style={styles.rowLabel}>{t('pokemonDetail.breeding.hatchTime')}</Text>
          <Text
            style={[styles.rowValue, hatchLabel === notAvailable && styles.rowValueMuted]}
            numberOfLines={2}
          >
            {hatchLabel}
          </Text>
        </View>
      </View>
    </View>
  );
};

// English: Memoized export keeping About tab rendering lightweight
// Español: Exportación memoizada que mantiene ligero el renderizado de la pestaña About
export const PokemonBreeding = React.memo(PokemonBreedingComponent);
