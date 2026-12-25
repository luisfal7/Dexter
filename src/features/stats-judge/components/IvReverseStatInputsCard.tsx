import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import {
  ORDERED_JUDGE_STAT_KEYS,
  type DeducedStatIvRange,
  type JudgeStatKey,
  type PokemonEvMap,
  type PokemonNatureInfo,
  type PokemonObservedStatsMap,
  type ReverseStatCalcResult,
} from '../types';
import { styles } from './IvReverseStatInputsCard.styles';

// English: Maximum official single-stat IV constant for semantic badge highlighting
// Español: Constante de IV máximo oficial por estadística para resaltado semántico de insignia
const MAX_IV_VALUE = 31;

// English: Strictly typed i18n keys reusing pokemonDetail.stats labels without duplication
// Español: Llaves i18n estrictamente tipadas reutilizando pokemonDetail.stats sin duplicar
const STAT_LABEL_KEYS: Readonly<Record<JudgeStatKey, `pokemonDetail.stats.${JudgeStatKey}`>> = {
  hp: 'pokemonDetail.stats.hp', attack: 'pokemonDetail.stats.attack',
  defense: 'pokemonDetail.stats.defense', specialAttack: 'pokemonDetail.stats.specialAttack',
  specialDefense: 'pokemonDetail.stats.specialDefense', speed: 'pokemonDetail.stats.speed',
};

// English: Strictly typed props for the private IvReverseStatInputsCard subcomponent
// Español: Props estrictamente tipadas para el subcomponente privado IvReverseStatInputsCard
export interface IvReverseStatInputsCardProps {
  nature: PokemonNatureInfo;
  showEvs: boolean;
  evs: PokemonEvMap;
  observedStats: PokemonObservedStatsMap;
  result: ReverseStatCalcResult | null;
  onStatTextChange: (stat: JudgeStatKey, text: string) => void;
  onEvTextChange: (stat: JudgeStatKey, text: string) => void;
}

// English: Resolves a semantic pill color for a deduced IV range or impossible value
// Español: Resuelve un color semántico de píldora para un rango IV deducido o valor imposible
const getDeducedBadgeColor = (deduced: DeducedStatIvRange): string => {
  if (deduced.isImpossible) return colors.danger;
  if (deduced.isExact && deduced.min === MAX_IV_VALUE) return colors.statsJudge.best;
  if (deduced.isExact && deduced.min === 0) return colors.statsJudge.strategicZero;
  return colors.categories.statsJudge;
};

// English: Compact 6-stat numeric input card displaying inline nature arrows, optional EVs, and deduced IV badges
// Español: Tarjeta compacta de 6 entradas numéricas con flechas de naturaleza, EVs opcionales e insignias IV
const IvReverseStatInputsCardComponent: React.FC<IvReverseStatInputsCardProps> = ({
  nature, showEvs, evs, observedStats, result, onStatTextChange, onEvTextChange,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      {ORDERED_JUDGE_STAT_KEYS.map((statKey) => {
        const deduced = result?.stats[statKey];
        const isBoosted = nature.increasedStat === statKey;
        const isHindered = nature.decreasedStat === statKey;
        const badgeText = !deduced || deduced.isEmpty
          ? null
          : deduced.isImpossible
            ? t('statsJudge.calculator.impossibleStat')
            : deduced.isExact && deduced.min !== null
              ? t('statsJudge.calculator.deducedExact', { value: deduced.min })
              : deduced.min !== null && deduced.max !== null
                ? t('statsJudge.calculator.deducedRange', { min: deduced.min, max: deduced.max })
                : null;

        return (
          <View key={statKey} style={styles.row}>
            <View style={styles.labelGroup}>
              <Text style={styles.label} numberOfLines={1}>{t(STAT_LABEL_KEYS[statKey])}</Text>
              {isBoosted ? <Ionicons name="caret-up" size={metrics.icons.xs} color={colors.statsJudge.best} /> : null}
              {isHindered ? <Ionicons name="caret-down" size={metrics.icons.xs} color={colors.statsJudge.decent} /> : null}
            </View>

            <TextInput
              style={[styles.statInput, deduced?.isImpossible && styles.statInputError]}
              value={observedStats[statKey] !== null ? String(observedStats[statKey]) : ''}
              onChangeText={(text) => onStatTextChange(statKey, text)}
              placeholder={t('statsJudge.calculator.statPlaceholder')}
              placeholderTextColor={colors.textSubtle}
              keyboardType="number-pad"
              maxLength={4}
              accessibilityLabel={t(STAT_LABEL_KEYS[statKey])}
            />

            {showEvs ? (
              <TextInput
                style={styles.evInput}
                value={evs[statKey] > 0 ? String(evs[statKey]) : ''}
                onChangeText={(text) => onEvTextChange(statKey, text)}
                placeholder="0"
                placeholderTextColor={colors.textSubtle}
                keyboardType="number-pad"
                maxLength={3}
                accessibilityLabel={`${t(STAT_LABEL_KEYS[statKey])} EV`}
              />
            ) : null}

            <View style={[styles.deducedBadge, deduced && badgeText ? { backgroundColor: getDeducedBadgeColor(deduced) } : null]}>
              <Text style={badgeText ? styles.deducedText : styles.deducedEmpty} numberOfLines={1}>
                {badgeText ?? t('pokemonDetail.moves.metrics.notAvailable')}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

// English: Memoized export keeping individual stat deductions responsive while typing
// Español: Exportación memoizada que mantiene ágiles las deducciones de cada estadística al escribir
export const IvReverseStatInputsCard = React.memo(IvReverseStatInputsCardComponent);
