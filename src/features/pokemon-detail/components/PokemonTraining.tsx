import React from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from '@/shared/i18n';
import type { PokemonGrowthRateKey, PokemonTrainingProfile } from '../types';
import { styles } from './PokemonTraining.styles';

// English: Strictly typed literal i18n key map covering all 6 canonical PokéAPI growth rates
// Español: Mapa literal estrictamente tipado de llaves i18n cubriendo los 6 ritmos de crecimiento canónicos
const GROWTH_RATE_KEYS: Readonly<
  Record<PokemonGrowthRateKey, `pokemonDetail.training.growthRates.${PokemonGrowthRateKey}`>
> = {
  slow: 'pokemonDetail.training.growthRates.slow',
  medium: 'pokemonDetail.training.growthRates.medium',
  fast: 'pokemonDetail.training.growthRates.fast',
  mediumSlow: 'pokemonDetail.training.growthRates.mediumSlow',
  slowThenVeryFast: 'pokemonDetail.training.growthRates.slowThenVeryFast',
  fastThenVerySlow: 'pokemonDetail.training.growthRates.fastThenVerySlow',
};

// English: Strictly typed props for the private presentational PokemonTraining component
// Español: Props estrictamente tipadas para el componente presentacional privado PokemonTraining
export interface PokemonTrainingProps {
  training: PokemonTrainingProfile;
  accentColor: string;
}

// English: Pure presentational training card displaying EV yield pills, catch rate, base exp, friendship, and growth rate
// Español: Tarjeta presentacional pura de entrenamiento que muestra píldoras EV, captura, exp. base, amistad y crecimiento
const PokemonTrainingComponent: React.FC<PokemonTrainingProps> = ({
  training,
  accentColor,
}) => {
  const { t } = useTranslation();
  const notAvailable = t('pokemonDetail.moves.metrics.notAvailable');

  const catchRateLabel =
    training.captureRate !== null && training.captureRatePercent !== null
      ? t('pokemonDetail.training.catchRateFormat', {
          rate: training.captureRate,
          percent: training.captureRatePercent,
        })
      : notAvailable;

  const baseExpLabel =
    training.baseExperience !== null ? String(training.baseExperience) : notAvailable;
  const baseFriendshipLabel =
    training.baseHappiness !== null ? String(training.baseHappiness) : notAvailable;
  const growthRateLabel =
    training.growthRate !== null ? t(GROWTH_RATE_KEYS[training.growthRate]) : notAvailable;

  const metricRows = [
    { key: 'catchRate', label: t('pokemonDetail.training.catchRate'), value: catchRateLabel },
    { key: 'baseExp', label: t('pokemonDetail.training.baseExp'), value: baseExpLabel },
    { key: 'baseFriendship', label: t('pokemonDetail.training.baseFriendship'), value: baseFriendshipLabel },
    { key: 'growthRate', label: t('pokemonDetail.training.growthRate'), value: growthRateLabel },
  ] as const;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('pokemonDetail.training.title')}</Text>

      <View style={styles.card}>
        <View style={[styles.row, styles.rowDivider]}>
          <Text style={styles.rowLabel}>{t('pokemonDetail.training.evYield')}</Text>

          {training.evYields.length > 0 ? (
            <View style={styles.evPillGroup}>
              {training.evYields.map((item) => (
                <View
                  key={item.statKey}
                  style={[styles.evPill, { borderColor: accentColor }]}
                >
                  <Text
                    style={[styles.evPillText, { color: accentColor }]}
                    numberOfLines={1}
                  >
                    {t('pokemonDetail.training.evItem', {
                      value: item.value,
                      stat: t(`pokemonDetail.stats.${item.statKey}`),
                    })}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.rowValue, styles.rowValueMuted]}>{notAvailable}</Text>
          )}
        </View>

        {metricRows.map((row, index) => (
          <View
            key={row.key}
            style={[styles.row, index < metricRows.length - 1 && styles.rowDivider]}
          >
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Text
              style={[styles.rowValue, row.value === notAvailable && styles.rowValueMuted]}
              numberOfLines={2}
            >
              {row.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// English: Memoized export keeping Stats tab rendering lightweight
// Español: Exportación memoizada que mantiene ligero el renderizado de la pestaña Stats
export const PokemonTraining = React.memo(PokemonTrainingComponent);
