import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { TypeBadge } from '@/shared/components';
import { metrics, useTheme, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { CompareDirectMatchupEdge, CompareHeadToHeadSummary, ComparePokemonEntry } from '../types';
import { createCompareHeadToHeadSectionStyles } from './CompareHeadToHeadSection.styles';

// English: Neutral 1x multiplier fallback text used when a direct 1v1 STAB attack deals standard damage
// Español: Texto de respaldo de multiplicador neutro 1x usado cuando un ataque STAB 1v1 causa daño estándar
const NEUTRAL_MULTIPLIER_LABEL = '1×';

// English: Strictly typed props for the private CompareHeadToHeadSection component
// Español: Props estrictamente tipadas para el componente privado CompareHeadToHeadSection
export interface CompareHeadToHeadSectionProps {
  summary: CompareHeadToHeadSummary;
  entries: readonly ComparePokemonEntry[];
}

// English: Resolves the semantic pill color token matching a direct STAB effectiveness multiplier
// Español: Resuelve el token de color semántico correspondiente a un multiplicador STAB directo
const getMultiplierColor = (multiplier: number, colors: ColorPalette): string => {
  if (multiplier >= 4) return colors.matchupBadges.superWeak;
  if (multiplier >= 2) return colors.matchupBadges.weak;
  if (multiplier === 0) return colors.matchupBadges.immune;
  if (multiplier < 1) return colors.matchupBadges.resistant;
  return colors.textMuted;
};

// English: Direct STAB elemental matchup section adapting cleanly between 1v1 pair view and 3-5 overview
// Español: Sección de ventaja directa STAB que se adapta limpiamente entre vista 1v1 y resumen de 3 a 5 Pokémon
const CompareHeadToHeadSectionComponent: React.FC<CompareHeadToHeadSectionProps> = ({ summary, entries }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createCompareHeadToHeadSectionStyles);

  const entryById = useMemo(() => new Map(entries.map((entry) => [entry.id, entry])), [entries]);

  const formatMultiplier = (multiplier: number): string => {
    const raw = multiplier >= 4 ? t('pokemonDetail.matchups.multipliers.x4') : multiplier >= 2 ? t('pokemonDetail.matchups.multipliers.x2') : multiplier === 0 ? t('pokemonDetail.matchups.multipliers.x0') : multiplier <= 0.25 ? t('pokemonDetail.matchups.multipliers.xQuarter') : multiplier < 1 ? t('pokemonDetail.matchups.multipliers.xHalf') : NEUTRAL_MULTIPLIER_LABEL;
    return t('compare.matchups.hitsFor', { multiplier: raw });
  };

  const renderPairEdge = (edge: CompareDirectMatchupEdge): React.ReactNode => {
    const attacker = entryById.get(edge.attackerId);
    const defender = entryById.get(edge.defenderId);
    if (!attacker || !defender) return null;

    return (
      <View key={`${edge.attackerId}-${edge.defenderId}`} style={styles.pairEdgeRow}>
        <View style={styles.pairActors}>
          <Image source={{ uri: attacker.spriteUrl }} recyclingKey={String(attacker.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.miniSprite} />
          <Text style={styles.actorName} numberOfLines={1}>{attacker.localizedName}</Text>
          <Ionicons name="arrow-forward" size={metrics.icons.xs} color={colors.textSubtle} />
          <Image source={{ uri: defender.spriteUrl }} recyclingKey={String(defender.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.miniSprite} />
          <Text style={styles.actorName} numberOfLines={1}>{defender.localizedName}</Text>
        </View>
        <View style={styles.edgeOutcome}>
          {edge.bestAttackingType ? (
            <TypeBadge type={edge.bestAttackingType} label={t(`pokedex.types.${edge.bestAttackingType}`, { defaultValue: edge.bestAttackingType })} variant="pill" size="sm" />
          ) : null}
          <View style={[styles.multiplierBadge, { backgroundColor: getMultiplierColor(edge.bestMultiplier, colors) }]}>
            <Text style={styles.multiplierText}>{formatMultiplier(edge.bestMultiplier)}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (summary.pair) {
    const advantaged = summary.pair.advantagedPokemonId !== null ? entryById.get(summary.pair.advantagedPokemonId) : null;
    const isEven = summary.pair.advantageSide === 'even' || !advantaged;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">{t('compare.matchups.title')}</Text>
        <View style={styles.card}>
          <View style={styles.pairBanner}>
            <MaterialCommunityIcons name={isEven ? 'scale-balance' : 'flash'} size={metrics.icons.sm} color={isEven ? colors.compare.tieAccent : colors.compare.winnerAccent} />
            <Text style={[styles.pairBannerText, isEven && styles.pairBannerTextEven]} numberOfLines={2}>
              {isEven ? t('compare.matchups.pairEven') : t('compare.matchups.pairAdvantage', { name: advantaged.localizedName })}
            </Text>
          </View>
          {renderPairEdge(summary.pair.firstToSecond)}
          {renderPairEdge(summary.pair.secondToFirst)}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{t('compare.matchups.title')}</Text>
      {!summary.hasAnySuperEffectiveAdvantage ? (
        <View style={styles.card}>
          <View style={styles.neutralRow}>
            <MaterialCommunityIcons name="scale-balance" size={metrics.icons.md} color={colors.textMuted} />
            <Text style={styles.neutralText}>{t('compare.matchups.noAdvantage')}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.groupList}>
          {summary.advantagesByPokemon.map((item) => {
            const attacker = entryById.get(item.attackerId);
            if (!attacker) return null;
            return (
              <View key={item.attackerId} style={styles.card}>
                <View style={styles.groupHeader}>
                  <Image source={{ uri: attacker.spriteUrl }} recyclingKey={String(attacker.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.rowSprite} />
                  <Text style={styles.groupName} numberOfLines={1}>{attacker.localizedName}</Text>
                </View>
                {item.strongAgainst.length === 0 ? (
                  <Text style={styles.noAdvantageHint}>{t('compare.matchups.noAdvantage')}</Text>
                ) : (
                  <>
                    <Text style={styles.strongLabel}>{t('compare.matchups.strongAgainst')}</Text>
                    <View style={styles.chipsGrid}>
                      {item.strongAgainst.map((edge) => {
                        const defender = entryById.get(edge.defenderId);
                        if (!defender) return null;
                        return (
                          <View key={edge.defenderId} style={styles.advantageChip}>
                            <Image source={{ uri: defender.spriteUrl }} recyclingKey={String(defender.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.miniSprite} />
                            <Text style={styles.chipName} numberOfLines={1}>{defender.localizedName}</Text>
                            <View style={[styles.multiplierBadge, { backgroundColor: getMultiplierColor(edge.bestMultiplier, colors) }]}><Text style={styles.multiplierText}>{formatMultiplier(edge.bestMultiplier)}</Text></View>
                          </View>
                        );
                      })}
                    </View>
                  </>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

// English: Memoized export keeping STAB matchup views smooth across slot changes
// Español: Exportación memoizada que mantiene fluidas las vistas de ventaja STAB al cambiar slots
export const CompareHeadToHeadSection = React.memo(CompareHeadToHeadSectionComponent);
