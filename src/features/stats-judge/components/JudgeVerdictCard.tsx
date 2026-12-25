import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type {
  JudgeCompetitiveProfile,
  JudgePotentialTier,
  JudgeStatKey,
  StatsJudgeVerdict,
} from '../types';
import { createJudgeVerdictCardStyles } from './JudgeVerdictCard.styles';

// English: Strictly typed literal i18n keys for potential tiers, profiles, and stat names
// Español: Llaves literales estrictamente tipadas de i18n para bandas, perfiles y estadísticas
const TIER_LABEL_KEYS: Readonly<Record<JudgePotentialTier, `statsJudge.tiers.${JudgePotentialTier}`>> = {
  amazing: 'statsJudge.tiers.amazing',
  great: 'statsJudge.tiers.great',
  good: 'statsJudge.tiers.good',
  ok: 'statsJudge.tiers.ok',
};

const PROFILE_LABEL_KEYS: Readonly<Record<JudgeCompetitiveProfile, `statsJudge.profiles.${JudgeCompetitiveProfile}`>> = {
  perfect6Iv: 'statsJudge.profiles.perfect6Iv',
  perfect6IvBattleOnly: 'statsJudge.profiles.perfect6IvBattleOnly',
  competitivePhysical: 'statsJudge.profiles.competitivePhysical',
  competitiveSpecial: 'statsJudge.profiles.competitiveSpecial',
  competitiveSpecialZeroAtk: 'statsJudge.profiles.competitiveSpecialZeroAtk',
  trickRoomOptimal: 'statsJudge.profiles.trickRoomOptimal',
  nearOptimal: 'statsJudge.profiles.nearOptimal',
  solidCandidate: 'statsJudge.profiles.solidCandidate',
  needsTraining: 'statsJudge.profiles.needsTraining',
};

const STAT_LABEL_KEYS: Readonly<Record<JudgeStatKey, `pokemonDetail.stats.${JudgeStatKey}`>> = {
  hp: 'pokemonDetail.stats.hp', attack: 'pokemonDetail.stats.attack',
  defense: 'pokemonDetail.stats.defense', specialAttack: 'pokemonDetail.stats.specialAttack',
  specialDefense: 'pokemonDetail.stats.specialDefense', speed: 'pokemonDetail.stats.speed',
};

// English: Resolves a semantic accent color for each competitive diagnosis profile
// Español: Resuelve un color de acento semántico para cada perfil de diagnóstico competitivo
const getProfileColor = (profile: JudgeCompetitiveProfile, colors: ColorPalette): string => {
  if (profile === 'perfect6Iv' || profile === 'competitivePhysical' || profile === 'competitiveSpecial' || profile === 'competitiveSpecialZeroAtk') {
    return colors.statsJudge.best;
  }
  if (profile === 'perfect6IvBattleOnly') return colors.statsJudge.hyperTrained;
  if (profile === 'trickRoomOptimal') return colors.statsJudge.strategicZero;
  if (profile === 'nearOptimal' || profile === 'solidCandidate') return colors.statsJudge.prettyGood;
  return colors.statsJudge.decent;
};

// English: Strictly typed props for the private JudgeVerdictCard component
// Español: Props estrictamente tipadas para el componente privado JudgeVerdictCard
export interface JudgeVerdictCardProps {
  verdict: StatsJudgeVerdict;
}

// English: Real-time verdict card displaying potential tier, honest ranges, profile, breeding note, and Bottle Caps
// Español: Tarjeta de veredicto en tiempo real con banda, rangos honestos, perfil, crianza y recomendación de Chapas
const JudgeVerdictCardComponent: React.FC<JudgeVerdictCardProps> = ({ verdict }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createJudgeVerdictCardStyles);

  const tierTitle = verdict.isAmbiguousTier
    ? t('statsJudge.tierRange', { min: t(TIER_LABEL_KEYS[verdict.minTier]), max: t(TIER_LABEL_KEYS[verdict.maxTier]) })
    : t(TIER_LABEL_KEYS[verdict.maxTier]);

  const totalLabel = verdict.isExactTotal
    ? t('statsJudge.verdict.totalExact', { total: verdict.maxTotal })
    : t('statsJudge.verdict.totalRange', { min: verdict.minTotal, max: verdict.maxTotal });

  const percentLabel = verdict.isExactTotal
    ? t('statsJudge.verdict.percentExact', { percent: verdict.maxPercent })
    : t('statsJudge.verdict.percentRange', { min: verdict.minPercent, max: verdict.maxPercent });

  const bottleCapMessage =
    verdict.bottleCapPlan === 'none'
      ? t('statsJudge.bottleCaps.none')
      : verdict.bottleCapPlan === 'gold'
        ? t('statsJudge.bottleCaps.gold', { count: verdict.silverCapsNeeded })
        : verdict.bottleCapPlan === 'silverPreserveZero'
          ? t('statsJudge.bottleCaps.silverPreserveZero', { count: verdict.silverCapsNeeded })
          : t('statsJudge.bottleCaps.silver', { count: verdict.silverCapsNeeded });

  const hasStrategicZero = verdict.hasStrategicZeroAttack || verdict.hasStrategicZeroSpeed;
  const priorityChain = verdict.priorityStatsToTrain.map((statKey) => t(STAT_LABEL_KEYS[statKey])).join(' → ');

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.tierGroup}>
          <Ionicons name="sparkles" size={metrics.icons.sm} color={colors.categories.statsJudge} />
          <Text style={styles.tierTitle} numberOfLines={1} accessibilityRole="header">{tierTitle}</Text>
        </View>
        <View style={styles.totalsGroup}>
          <View style={styles.totalPill}><Text style={styles.totalText}>{totalLabel}</Text></View>
          <View style={styles.percentPill}><Text style={styles.percentText}>{percentLabel}</Text></View>
        </View>
      </View>

      {verdict.isAmbiguousTier ? <Text style={styles.ambiguousNote}>{t('statsJudge.verdict.ambiguousNote')}</Text> : null}

      <View style={styles.badgesRow}>
        <View style={[styles.profileBadge, { backgroundColor: getProfileColor(verdict.profile, colors) }]}>
          <Text style={styles.profileBadgeText} numberOfLines={1}>{t(PROFILE_LABEL_KEYS[verdict.profile])}</Text>
        </View>
        {hasStrategicZero ? (
          <View style={styles.zeroBadge}>
            <Text style={styles.zeroBadgeText} numberOfLines={1}>{t('statsJudge.verdict.strategicZeroBadge')}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.countsRow}>
        <View style={styles.countChip}>
          <Ionicons name="flash-outline" size={metrics.icons.xs} color={colors.statsJudge.best} />
          <Text style={styles.countChipText}>{t('statsJudge.verdict.combatMaxCount', { count: verdict.perfectCombatCount })}</Text>
        </View>
        <View style={styles.countChip}>
          <Ionicons name="egg-outline" size={metrics.icons.xs} color={colors.categories.statsJudge} />
          <Text style={styles.countChipText}>{t('statsJudge.verdict.breedingMaxCount', { count: verdict.perfectBreedingCount })}</Text>
        </View>
      </View>

      {verdict.hyperTrainedCount > 0 ? (
        <View style={styles.hyperNoteBox}>
          <Ionicons name="information-circle-outline" size={metrics.icons.sm} color={colors.statsJudge.hyperTrained} />
          <Text style={styles.hyperNoteText}>{t('statsJudge.verdict.hyperTrainedNote')}</Text>
        </View>
      ) : null}

      <View style={styles.capsBox}>
        <View style={styles.capsRow}>
          <Ionicons
            name={verdict.bottleCapPlan === 'none' ? 'checkmark-circle' : 'ribbon-outline'}
            size={metrics.icons.sm}
            color={verdict.bottleCapPlan === 'none' ? colors.statsJudge.best : colors.categories.statsJudge}
          />
          <Text style={styles.capsText}>{bottleCapMessage}</Text>
        </View>
        {priorityChain.length > 0 ? (
          <Text style={styles.priorityText}>{`${t('statsJudge.bottleCaps.priorityLabel')}: ${priorityChain}`}</Text>
        ) : null}
      </View>
    </View>
  );
};

// English: Memoized export keeping verdict card rendering instantaneous on each stat tap
// Español: Exportación memoizada que mantiene instantáneo el renderizado del veredicto en cada toque
export const JudgeVerdictCard = React.memo(JudgeVerdictCardComponent);
