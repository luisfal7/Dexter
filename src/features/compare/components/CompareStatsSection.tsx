import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getPokemonTypeColor, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type {
  ComparePokemonEntry,
  CompareStatRow,
  CompareStatRowKey,
} from '../types';
import { createCompareStatsSectionStyles } from './CompareStatsSection.styles';

// English: Percentage scale and crown icon sizing constants for grouped stat bars
// Español: Constantes de escala porcentual y tamaño de corona para las barras agrupadas de estadísticas
const FULL_PERCENT = 100;
const MIN_BAR_PERCENT = 4;
const CROWN_ICON_SIZE = 12;

// English: Strictly typed literal i18n keys reusing pokemonDetail.stats labels without duplication
// Español: Llaves literales estrictamente tipadas de i18n reutilizando pokemonDetail.stats sin duplicación
const STAT_LABEL_KEYS: Readonly<Record<CompareStatRowKey, `pokemonDetail.stats.${CompareStatRowKey}`>> = {
  hp: 'pokemonDetail.stats.hp',
  attack: 'pokemonDetail.stats.attack',
  defense: 'pokemonDetail.stats.defense',
  specialAttack: 'pokemonDetail.stats.specialAttack',
  specialDefense: 'pokemonDetail.stats.specialDefense',
  speed: 'pokemonDetail.stats.speed',
  total: 'pokemonDetail.stats.total',
};

// English: Strictly typed props for the private CompareStatsSection component
// Español: Props estrictamente tipadas para el componente privado CompareStatsSection
export interface CompareStatsSectionProps {
  statRows: readonly CompareStatRow[];
  entries: readonly ComparePokemonEntry[];
}

// English: Computes a proportional percentage bar width relative to the leading Pokémon in the row
// Español: Calcula un ancho proporcional de barra relativo al Pokémon líder de la fila
const computeBarWidthPercent = (value: number, maxValue: number): `${number}%` => {
  if (maxValue <= 0 || value <= 0) return '0%';
  const percent = Math.round((value / maxValue) * FULL_PERCENT);
  return `${Math.min(FULL_PERCENT, Math.max(MIN_BAR_PERCENT, percent))}%`;
};

// English: Grouped horizontal base-stat and Total comparison bars readable for 2-5 Pokémon on narrow screens
// Español: Barras horizontales agrupadas de estadísticas base y Total legibles para 2-5 Pokémon en pantallas estrechas
const CompareStatsSectionComponent: React.FC<CompareStatsSectionProps> = ({ statRows, entries }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createCompareStatsSectionStyles);

  const entryById = useMemo(() => {
    const map = new Map<number, ComparePokemonEntry>();
    for (const entry of entries) map.set(entry.id, entry);
    return map;
  }, [entries]);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{t('compare.stats.title')}</Text>

      <View style={styles.list}>
        {statRows.map((row) => {
          const statLabel = t(STAT_LABEL_KEYS[row.key]);
          const badgeLabel = row.isTie ? t('compare.stats.tieBadge') : t('compare.stats.winnerBadge');

          return (
            <View key={row.key} style={[styles.statCard, row.key === 'total' && styles.totalCard]}>
              <View style={styles.statHeader}>
                <Text style={styles.statTitle}>{statLabel}</Text>
                <View style={styles.leaderPill}>
                  <Text style={[styles.leaderPillText, row.isTie && styles.leaderPillTextTie]}>
                    {`${badgeLabel} · ${row.maxValue}`}
                  </Text>
                </View>
              </View>

              {row.values.map((cell) => {
                const entry = entryById.get(cell.pokemonId);
                if (!entry) return null;
                const barColor =
                  entry.types.length > 0 ? getPokemonTypeColor(entry.types[0], colors) : colors.compare.winnerAccent;
                const barWidth = computeBarWidthPercent(cell.value, row.maxValue);
                const crownColor = row.isTie ? colors.compare.tieAccent : colors.compare.winnerAccent;

                return (
                  <View
                    key={cell.pokemonId}
                    style={[styles.pokemonRow, cell.isWinner && styles.pokemonRowWinner]}
                    accessible
                    accessibilityLabel={`${statLabel}, ${entry.localizedName}: ${cell.value}`}
                  >
                    <Image
                      source={{ uri: entry.spriteUrl }}
                      recyclingKey={String(entry.id)}
                      cachePolicy="memory-disk"
                      contentFit="contain"
                      style={styles.pokemonSprite}
                    />
                    <Text
                      style={[styles.pokemonName, cell.isWinner && styles.pokemonNameWinner]}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {entry.localizedName}
                    </Text>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: barWidth, backgroundColor: barColor }]} />
                    </View>
                    <View style={styles.valueGroup}>
                      {cell.isWinner ? (
                        <MaterialCommunityIcons name="crown" size={CROWN_ICON_SIZE} color={crownColor} />
                      ) : null}
                      <Text
                        style={[
                          styles.valueText,
                          cell.isWinner && styles.valueTextWinner,
                          cell.isWinner && row.isTie && styles.valueTextTie,
                        ]}
                        numberOfLines={1}
                      >
                        {cell.value}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>
    </View>
  );
};

// English: Memoized export keeping grouped stat bars responsive across slot additions and replacements
// Español: Exportación memoizada que mantiene ágiles las barras agrupadas al añadir o reemplazar slots
export const CompareStatsSection = React.memo(CompareStatsSectionComponent);
