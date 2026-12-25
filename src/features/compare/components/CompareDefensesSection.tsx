import React, { useCallback, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { TypeBadge } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonTypeName } from '@/shared/types';
import type { CompareDefensiveProfile, ComparePokemonEntry } from '../types';
import { createCompareDefensesSectionStyles } from './CompareDefensesSection.styles';

// English: Touch feedback opacity for per-card defensive breakdown toggles
// Español: Opacidad táctil para los interruptores de desglose defensivo por tarjeta
const TOGGLE_ACTIVE_OPACITY = 0.72;

// English: Strictly typed props for the private CompareDefensesSection component
// Español: Props estrictamente tipadas para el componente privado CompareDefensesSection
export interface CompareDefensesSectionProps {
  profiles: readonly CompareDefensiveProfile[];
  entries: readonly ComparePokemonEntry[];
}

// English: Formats an integer solidity score with an explicit positive sign when above zero
// Español: Formatea un puntaje entero de solidez con signo positivo explícito cuando es mayor a cero
const formatSignedScore = (value: number): string => (value > 0 ? `+${value}` : String(value));

// English: Defensive type comparison cards with 4x/2x/resist/immune counts, solidity leader, and optional breakdown
// Español: Tarjetas de perfil defensivo por tipos con conteos 4x/2x/resiste/inmune, líder de solidez y desglose opcional
const CompareDefensesSectionComponent: React.FC<CompareDefensesSectionProps> = ({ profiles, entries }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createCompareDefensesSectionStyles);
  const [expandedMap, setExpandedMap] = useState<Readonly<Record<number, boolean>>>({});

  const entryById = useMemo(() => {
    const map = new Map<number, ComparePokemonEntry>();
    for (const entry of entries) map.set(entry.id, entry);
    return map;
  }, [entries]);

  // English: Expands or collapses the detailed type badges for a single Pokémon card
  // Español: Despliega u oculta las insignias detalladas de tipos para una sola tarjeta Pokémon
  const handleToggleBreakdown = useCallback((pokemonId: number): void => {
    setExpandedMap((prev) => ({ ...prev, [pokemonId]: !prev[pokemonId] }));
  }, []);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{t('compare.defenses.title')}</Text>

      <View style={styles.list}>
        {profiles.map((profile) => {
          const entry = entryById.get(profile.pokemonId);
          if (!entry) return null;

          const isExpanded = Boolean(expandedMap[profile.pokemonId]);
          const solidityText = `${t('compare.defenses.solidityLabel')} ${t('compare.verdict.solidityValue', { value: formatSignedScore(profile.solidityScore) })}`;
          const leaderLabel = profile.isTopDefenderTie
            ? `${t('compare.defenses.bestDefenseBadge')} · ${t('compare.verdict.tieLabel')}`
            : t('compare.defenses.bestDefenseBadge');

          const counters = [
            { key: 'critical', count: profile.superWeakCount, label: t('compare.defenses.criticalCount'), color: colors.matchupBadges.superWeak },
            { key: 'weak', count: profile.weakCount, label: t('compare.defenses.weaknessesCount'), color: colors.matchupBadges.weak },
            { key: 'resist', count: profile.totalResistancesCount, label: t('compare.defenses.resistancesCount'), color: colors.matchupBadges.resistant },
            { key: 'immune', count: profile.immuneCount, label: t('compare.defenses.immunitiesCount'), color: colors.matchupBadges.immune },
          ];

          const breakdownBuckets: { key: string; mult: string; color: string; types: readonly PokemonTypeName[] }[] = [
            { key: 'x4', mult: t('pokemonDetail.matchups.multipliers.x4'), color: colors.matchupBadges.superWeak, types: profile.superWeak },
            { key: 'x2', mult: t('pokemonDetail.matchups.multipliers.x2'), color: colors.matchupBadges.weak, types: profile.weak },
            { key: 'xQuarter', mult: t('pokemonDetail.matchups.multipliers.xQuarter'), color: colors.matchupBadges.superResistant, types: profile.superResistant },
            { key: 'xHalf', mult: t('pokemonDetail.matchups.multipliers.xHalf'), color: colors.matchupBadges.resistant, types: profile.resistant },
            { key: 'x0', mult: t('pokemonDetail.matchups.multipliers.x0'), color: colors.matchupBadges.immune, types: profile.immune },
          ].filter((bucket) => bucket.types.length > 0);

          return (
            <View key={profile.pokemonId} style={[styles.card, profile.isTopDefender && styles.cardTop, profile.isTopDefender && profile.isTopDefenderTie && styles.cardTie]}>
              <View style={styles.headerRow}>
                <View style={styles.identityGroup}>
                  <Image source={{ uri: entry.spriteUrl }} recyclingKey={String(entry.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.sprite} />
                  <View style={styles.nameBlock}>
                    <Text style={styles.pokemonName} numberOfLines={1}>{entry.localizedName}</Text>
                    <View style={styles.typesRow}>
                      {profile.types.map((typeName) => (
                        <TypeBadge key={typeName} type={typeName} label={t(`pokedex.types.${typeName}`, { defaultValue: typeName })} variant="pill" size="sm" />
                      ))}
                    </View>
                  </View>
                </View>

                <View style={styles.scoreBlock}>
                  <View style={styles.solidityPill}><Text style={styles.solidityText} numberOfLines={1}>{solidityText}</Text></View>
                  {profile.isTopDefender ? (
                    <View style={[styles.leaderBadge, profile.isTopDefenderTie && styles.leaderBadgeTie]}>
                      <Text style={styles.leaderBadgeText} numberOfLines={1}>{leaderLabel}</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <View style={styles.countersRow}>
                {counters.map((item) => (
                  <View key={item.key} style={styles.counterTile}>
                    <Text style={[styles.counterValue, item.count === 0 ? styles.counterValueMuted : { color: item.color }]}>{item.count}</Text>
                    <Text style={styles.counterLabel} numberOfLines={1}>{item.label}</Text>
                  </View>
                ))}
              </View>

              {breakdownBuckets.length > 0 ? (
                <TouchableOpacity
                  style={styles.toggleButton}
                  activeOpacity={TOGGLE_ACTIVE_OPACITY}
                  onPress={() => handleToggleBreakdown(profile.pokemonId)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isExpanded }}
                  accessibilityLabel={`${entry.localizedName}: ${isExpanded ? t('compare.defenses.hideTypes') : t('compare.defenses.showTypes')}`}
                >
                  <Text style={styles.toggleText}>{isExpanded ? t('compare.defenses.hideTypes') : t('compare.defenses.showTypes')}</Text>
                  <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={metrics.icons.xs} color={colors.compare.winnerAccent} />
                </TouchableOpacity>
              ) : null}

              {isExpanded ? (
                <View style={styles.breakdownList}>
                  {breakdownBuckets.map((bucket) => (
                    <View key={bucket.key} style={styles.bucketRow}>
                      <View style={[styles.multiplierPill, { backgroundColor: bucket.color }]}><Text style={styles.multiplierText}>{bucket.mult}</Text></View>
                      <View style={styles.bucketBadges}>
                        {bucket.types.map((typeName) => (
                          <TypeBadge key={typeName} type={typeName} label={t(`pokedex.types.${typeName}`, { defaultValue: typeName })} variant="pill" size="sm" />
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
};

// English: Memoized export keeping defensive cards snappy when toggling individual breakdowns
// Español: Exportación memoizada que mantiene ágiles las tarjetas defensivas al desplegar cada desglose
export const CompareDefensesSection = React.memo(CompareDefensesSectionComponent);
