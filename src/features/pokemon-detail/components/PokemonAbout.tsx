import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

// English: Strictly typed props for the pure presentational PokemonAbout component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonAbout
export interface PokemonAboutProps {
  description: string;
  heightInMeters: number;
  weightInKg: number;
}

// English: Pure presentational section rendering localized description and pre-converted physical metrics
// Español: Sección presentacional pura que renderiza la descripción localizada y las medidas físicas ya convertidas
const PokemonAboutComponent: React.FC<PokemonAboutProps> = ({
  description,
  heightInMeters,
  weightInKg,
}) => {
  const { t } = useTranslation();
  const displayDescription =
    description.trim().length > 0
      ? description
      : t('pokemonDetail.about.noDescription');

  return (
    <View>
      <Text style={styles.description}>{displayDescription}</Text>

      <View style={styles.metricsCard}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>
            {t('pokemonDetail.about.height')}
          </Text>
          <Text style={styles.metricValue}>
            {t('common.units.meters', { value: heightInMeters })}
          </Text>
        </View>

        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>
            {t('pokemonDetail.about.weight')}
          </Text>
          <Text style={styles.metricValue}>
            {t('common.units.kilograms', { value: weightInKg })}
          </Text>
        </View>
      </View>
    </View>
  );
};

// English: Memoized export preventing unnecessary re-renders when switching tabs
// Español: Exportación memoizada que evita re-renderizados innecesarios al cambiar de pestaña
export const PokemonAbout = React.memo(PokemonAboutComponent);

const styles = StyleSheet.create({
  description: {
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  metricsCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    justifyContent: 'space-around',
    ...shadows.md,
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  metricValue: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
});
