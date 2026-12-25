import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, radii, spacing, typography, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonStatItem } from '../types';

// English: Official Pokédex maximum single base stat cap and touch feedback constants
// Español: Tope oficial de estadística base individual y constantes de respuesta táctil
const MAX_BASE_STAT = 255;
const PERCENT_SCALE = 100;
const STAT_LABEL_WIDTH = 72;
const STAT_VALUE_WIDTH = 42;
const PROGRESS_BAR_HEIGHT = 6;
const TOTAL_DIVIDER_HEIGHT = 1;
const CTA_BORDER_WIDTH = 1;
const CTA_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the pure presentational PokemonStats component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonStats
export interface PokemonStatsProps {
  stats: readonly PokemonStatItem[];
  totalStats: number;
  accentColor: string;
  onOpenStatsJudge?: () => void;
}

// English: Builds reactive styles for PokemonStats from the active theme palette
// Español: Construye estilos reactivos para PokemonStats desde la paleta de tema activa
const createPokemonStatsStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { paddingVertical: spacing.xs },
    statRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.base },
    statName: { ...typography.badge, width: STAT_LABEL_WIDTH, color: colors.textMuted },
    statValue: {
      ...typography.badge,
      width: STAT_VALUE_WIDTH,
      color: colors.textPrimary,
      textAlign: 'right',
      marginRight: spacing.md,
    },
    progressTrack: {
      flex: 1,
      height: PROGRESS_BAR_HEIGHT,
      backgroundColor: colors.surfaceMuted,
      borderRadius: radii.pill,
      overflow: 'hidden',
    },
    progressFill: { height: PROGRESS_BAR_HEIGHT, borderRadius: radii.pill },
    totalRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.sm,
      paddingTop: spacing.md,
      borderTopWidth: TOTAL_DIVIDER_HEIGHT,
      borderTopColor: colors.border,
    },
    totalLabel: { ...typography.cardTitle, color: colors.textPrimary },
    totalValue: { ...typography.cardTitle },
    judgeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      marginTop: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.lg,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CTA_BORDER_WIDTH,
    },
    judgeButtonLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1, minWidth: 0 },
    judgeButtonText: { ...typography.badge, flexShrink: 1 },
  });

// English: Clamps a base stat value into a safe 0-100 percentage width
// Español: Acota un valor de estadística base dentro de un rango porcentual seguro de 0 a 100
const computeStatPercentage = (value: number): number => {
  const ratio = (value / MAX_BASE_STAT) * PERCENT_SCALE;
  return Math.max(0, Math.min(PERCENT_SCALE, ratio));
};

// English: Pure presentational base stats progress bars with localized labels and total summary
// Español: Barras de progreso presentacionales puras de estadísticas base con etiquetas localizadas y total
const PokemonStatsComponent: React.FC<PokemonStatsProps> = ({
  stats,
  totalStats,
  accentColor,
  onOpenStatsJudge,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createPokemonStatsStyles);

  return (
    <View style={styles.container}>
      {stats.map((stat) => {
        const fillPercentage = computeStatPercentage(stat.value);
        const localizedLabel = t(`pokemonDetail.stats.${stat.key}`, { defaultValue: stat.name });

        return (
          <View key={stat.key} style={styles.statRow}>
            <Text style={styles.statName} numberOfLines={1}>{localizedLabel}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${fillPercentage}%`, backgroundColor: accentColor }]} />
            </View>
          </View>
        );
      })}

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>{t('pokemonDetail.stats.total')}</Text>
        <Text style={[styles.totalValue, { color: accentColor }]}>{totalStats}</Text>
      </View>

      {onOpenStatsJudge ? (
        <TouchableOpacity
          style={[styles.judgeButton, { borderColor: accentColor }]}
          activeOpacity={CTA_ACTIVE_OPACITY}
          onPress={onOpenStatsJudge}
          accessibilityRole="button"
          accessibilityLabel={t('pokemonDetail.stats.evaluateIvsCta')}
        >
          <View style={styles.judgeButtonLeft}>
            <Ionicons name="shield-checkmark-outline" size={metrics.icons.sm} color={accentColor} />
            <Text style={[styles.judgeButtonText, { color: accentColor }]} numberOfLines={1}>
              {t('pokemonDetail.stats.evaluateIvsCta')}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={metrics.icons.sm} color={accentColor} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping stat bar rendering efficient
// Español: Exportación memoizada que mantiene eficiente el renderizado de las barras de estadísticas
export const PokemonStats = React.memo(PokemonStatsComponent);
