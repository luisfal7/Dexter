import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import {
  ORDERED_JUDGE_STAT_KEYS, type DeducedStatIvRange, type JudgeStatKey, type PokemonEvMap,
  type PokemonNatureInfo, type PokemonObservedStatsMap, type PokemonStatBoundsMap, type ReverseStatCalcResult,
} from '../types';
import { createIvReverseStatInputsCardStyles } from './IvReverseStatInputsCard.styles';
import { usePressAndHoldStepper } from './usePressAndHoldStepper';

// English: Maximum official single-stat IV and touch opacity constants for stat steppers
// Español: Constantes de IV máximo oficial por estadística y opacidad táctil para los steppers
const MAX_IV_VALUE = 31;
const STEP_OPACITY = 0.72;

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
  resetSignature: string;
  nature: PokemonNatureInfo;
  statBounds: PokemonStatBoundsMap | null;
  showEvs: boolean;
  evs: PokemonEvMap;
  observedStats: PokemonObservedStatsMap;
  result: ReverseStatCalcResult | null;
  onStepStat: (stat: JudgeStatKey, delta: number) => void;
  onCommitStat: (stat: JudgeStatKey, value: number | null) => void;
  onEvTextChange: (stat: JudgeStatKey, text: string) => void;
}

interface StatStepButtonProps {
  icon: 'remove' | 'add';
  disabled: boolean;
  accessibilityLabel: string;
  onStep: () => void;
}

// English: Private tactile stepper button powered by press-and-hold repeat logic
// Español: Botón táctil privado de incremento/decremento impulsado por pulsación continua
const StatStepButton: React.FC<StatStepButtonProps> = React.memo(({ icon, disabled, accessibilityLabel, onStep }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createIvReverseStatInputsCardStyles);
  const handlers = usePressAndHoldStepper({ onStep, disabled });
  return (
    <TouchableOpacity style={[styles.stepButton, disabled && styles.stepButtonDisabled]} activeOpacity={STEP_OPACITY} disabled={disabled} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityState={{ disabled }} accessibilityLabel={accessibilityLabel} {...handlers}>
      <Ionicons name={icon} size={metrics.icons.xs} color={disabled ? colors.textSubtle : colors.textPrimary} />
    </TouchableOpacity>
  );
});

// English: Resolves a semantic pill color for a deduced IV range or confirmed out-of-range value
// Español: Resuelve un color semántico de píldora para un rango IV deducido o valor fuera de rango confirmado
const getDeducedBadgeColor = (deduced: DeducedStatIvRange, colors: ColorPalette): string => {
  if (deduced.isImpossible) return colors.danger;
  if (deduced.isExact && deduced.min === MAX_IV_VALUE) return colors.statsJudge.best;
  if (deduced.isExact && deduced.min === 0) return colors.statsJudge.strategicZero;
  return colors.categories.statsJudge;
};

// English: Interactive 6-stat card with bounded -/+ steppers, range hints, and deferred keyboard validation
// Español: Tarjeta interactiva de 6 stats con steppers -/+ acotados, rangos y validación diferida de teclado
const IvReverseStatInputsCardComponent: React.FC<IvReverseStatInputsCardProps> = ({
  resetSignature, nature, statBounds, showEvs, evs, observedStats, result,
  onStepStat, onCommitStat, onEvTextChange,
}) => {
  const { t } = useTranslation();
  const { colors, keyboardAppearance } = useTheme();
  const styles = useThemedStyles(createIvReverseStatInputsCardStyles);
  const [draftValues, setDraftValues] = useState<Partial<Record<JudgeStatKey, string>>>({});
  const draftValuesRef = useRef<Partial<Record<JudgeStatKey, string>>>({});

  // English: Discards pending keyboard drafts whenever Pokémon, Level, Nature, or EVs change
  // Español: Descarta borradores de teclado pendientes cuando cambia Pokémon, Nivel, Naturaleza o EVs
  useEffect(() => { draftValuesRef.current = {}; setDraftValues({}); }, [resetSignature]);

  const handleDraftChange = useCallback((stat: JudgeStatKey, text: string): void => {
    const next = { ...draftValuesRef.current, [stat]: text.replace(/[^0-9]/g, '') };
    draftValuesRef.current = next; setDraftValues(next);
  }, []);

  // English: Commits manual numeric text strictly on edit completion to avoid premature red errors
  // Español: Confirma texto numérico manual solo al finalizar la edición evitando errores rojos prematuros
  const handleCommitDraft = useCallback((stat: JudgeStatKey): void => {
    const raw = draftValuesRef.current[stat]; if (raw === undefined) return;
    const next = { ...draftValuesRef.current }; delete next[stat];
    draftValuesRef.current = next; setDraftValues(next);
    onCommitStat(stat, raw.length === 0 ? null : Number.parseInt(raw, 10));
  }, [onCommitStat]);

  const handleStep = useCallback((stat: JudgeStatKey, delta: number): void => {
    if (Object.keys(draftValuesRef.current).length > 0) { draftValuesRef.current = {}; setDraftValues({}); }
    onStepStat(stat, delta);
  }, [onStepStat]);

  return (
    <View style={styles.card}>
      {ORDERED_JUDGE_STAT_KEYS.map((statKey, index) => {
        const deduced = result?.stats[statKey];
        const bounds = statBounds?.[statKey] ?? null;
        const statLabel = t(STAT_LABEL_KEYS[statKey]);
        const currentValue = observedStats[statKey];
        const draftText = draftValues[statKey];
        const isDrafting = draftText !== undefined;
        const isShedinjaHp = Boolean(bounds?.isShedinjaHp);
        const isOutOfRange = !isDrafting && Boolean(deduced?.isImpossible);
        const canDecrease = !isShedinjaHp && bounds !== null && currentValue !== null && currentValue > bounds.minPossibleStat;
        const canIncrease = !isShedinjaHp && bounds !== null && currentValue !== null && currentValue < bounds.maxPossibleStat;
        const rangeHint = !bounds ? null : isShedinjaHp
          ? t('statsJudge.calculator.shedinjaFixedRangeHint')
          : t('statsJudge.calculator.validRangeHint', { min: bounds.minPossibleStat, max: bounds.maxPossibleStat });
        const badgeText = !deduced || deduced.isEmpty ? null
          : deduced.isImpossible ? t('statsJudge.calculator.impossibleStat')
          : deduced.isExact && deduced.min !== null ? t('statsJudge.calculator.deducedExact', { value: deduced.min })
          : deduced.min !== null && deduced.max !== null ? t('statsJudge.calculator.deducedRange', { min: deduced.min, max: deduced.max }) : null;

        return (
          <View key={statKey} style={[styles.statBlock, index > 0 && styles.statBlockDivider]}>
            <View style={styles.rowTop}>
              <View style={styles.labelGroup}>
                <Text style={styles.label} numberOfLines={1}>{statLabel}</Text>
                {nature.increasedStat === statKey ? <Ionicons name="caret-up" size={metrics.icons.xs} color={colors.statsJudge.best} /> : null}
                {nature.decreasedStat === statKey ? <Ionicons name="caret-down" size={metrics.icons.xs} color={colors.statsJudge.decent} /> : null}
                {rangeHint ? <Text style={styles.rangeHint} numberOfLines={1}>{rangeHint}</Text> : null}
              </View>
              <View style={[styles.deducedBadge, deduced && badgeText ? { backgroundColor: getDeducedBadgeColor(deduced, colors) } : null]}>
                <Text style={badgeText ? styles.deducedText : styles.deducedEmpty} numberOfLines={1}>{badgeText ?? t('pokemonDetail.moves.metrics.notAvailable')}</Text>
              </View>
            </View>
            <View style={styles.rowControls}>
              <View style={styles.stepperGroup}>
                <StatStepButton icon="remove" disabled={!canDecrease} accessibilityLabel={t('statsJudge.calculator.stepStatDecreaseA11y', { stat: statLabel })} onStep={() => handleStep(statKey, -1)} />
                <TextInput style={[styles.statInput, isShedinjaHp && styles.statInputDisabled, isOutOfRange && styles.statInputError]} value={isDrafting ? draftText : (currentValue !== null ? String(currentValue) : '')} editable={!isShedinjaHp} onChangeText={(text) => handleDraftChange(statKey, text)} onEndEditing={() => handleCommitDraft(statKey)} onSubmitEditing={() => handleCommitDraft(statKey)} placeholder={t('statsJudge.calculator.statPlaceholder')} placeholderTextColor={colors.textSubtle} selectionColor={colors.primary} keyboardType="number-pad" keyboardAppearance={keyboardAppearance} returnKeyType="done" maxLength={4} accessibilityLabel={statLabel} />
                <StatStepButton icon="add" disabled={!canIncrease} accessibilityLabel={t('statsJudge.calculator.stepStatIncreaseA11y', { stat: statLabel })} onStep={() => handleStep(statKey, 1)} />
              </View>
              {showEvs ? <TextInput style={styles.evInput} value={evs[statKey] > 0 ? String(evs[statKey]) : ''} onChangeText={(text) => onEvTextChange(statKey, text)} placeholder="0" placeholderTextColor={colors.textSubtle} selectionColor={colors.primary} keyboardType="number-pad" keyboardAppearance={keyboardAppearance} maxLength={3} accessibilityLabel={`${statLabel} EV`} /> : null}
            </View>
            {isOutOfRange && bounds ? <Text style={styles.outOfRangeText}>{t('statsJudge.calculator.outOfRangeHint', { min: bounds.minPossibleStat, max: bounds.maxPossibleStat })}</Text> : null}
          </View>
        );
      })}
    </View>
  );
};

// English: Memoized export keeping individual stat steppers and deductions responsive at 60fps
// Español: Exportación memoizada que mantiene ágiles los steppers y deducciones de cada estadística
export const IvReverseStatInputsCard = React.memo(IvReverseStatInputsCardComponent);
