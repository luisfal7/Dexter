import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { getSpriteUrl } from '@/shared/api';
import { LoadingState } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { MAX_POKEMON_LEVEL, MAX_TOTAL_EV, MIN_POKEMON_LEVEL, POKEMON_NATURES_BY_ID, SHEDINJA_POKEMON_ID } from '../hooks';
import type {
  JudgeStatKey, PokemonBaseStatsMap, PokemonEvMap, PokemonNatureId,
  PokemonObservedStatsMap, PokemonStatBoundsMap, ReverseStatCalcResult, SelectedJudgePokemon,
} from '../types';
import { createIvReverseCalculatorSectionStyles } from './IvReverseCalculatorSection.styles';
import { IvReverseStatInputsCard } from './IvReverseStatInputsCard';
import { NATURE_LABEL_KEYS, NATURE_STAT_LABEL_KEYS } from './NaturePickerModal';
import { usePressAndHoldStepper } from './usePressAndHoldStepper';

// English: Formatting and touch feedback constants for the From Stats reverse IV calculator
// Español: Constantes de formato y opacidad táctil para la calculadora inversa Desde Stats
const ID_PAD_LENGTH = 3;
const CONTROL_OPACITY = 0.75;

// English: Strictly typed props for the private IvReverseCalculatorSection component
// Español: Props estrictamente tipadas para el componente privado IvReverseCalculatorSection
export interface IvReverseCalculatorSectionProps {
  selectedPokemon: SelectedJudgePokemon | null;
  baseStats: PokemonBaseStatsMap | null;
  statBounds: PokemonStatBoundsMap | null;
  isLoadingBaseStats: boolean;
  isErrorBaseStats: boolean;
  level: number;
  natureId: PokemonNatureId;
  evs: PokemonEvMap;
  observedStats: PokemonObservedStatsMap;
  result: ReverseStatCalcResult | null;
  verdictCard: React.ReactNode;
  onOpenPokemonPicker: () => void;
  onOpenNaturePicker: () => void;
  onChangeLevel: (level: number) => void;
  onChangeStatEv: (stat: JudgeStatKey, ev: number) => void;
  onStepObservedStat: (stat: JudgeStatKey, delta: number) => void;
  onCommitObservedStat: (stat: JudgeStatKey, value: number | null) => void;
  onRetryBaseStats: () => void;
}

// English: Reverse IV deduction view ordering Pokémon, Level/Nature, live verdict, stat steppers, and EVs
// Español: Vista de deducción inversa ordenada en Pokémon, Nivel/Naturaleza, veredicto, steppers y EVs
const IvReverseCalculatorSectionComponent: React.FC<IvReverseCalculatorSectionProps> = ({
  selectedPokemon, baseStats, statBounds, isLoadingBaseStats, isErrorBaseStats, level, natureId, evs,
  observedStats, result, verdictCard, onOpenPokemonPicker, onOpenNaturePicker, onChangeLevel,
  onChangeStatEv, onStepObservedStat, onCommitObservedStat, onRetryBaseStats,
}) => {
  const { t } = useTranslation();
  const { colors, keyboardAppearance } = useTheme();
  const styles = useThemedStyles(createIvReverseCalculatorSectionStyles);
  const [showEvs, setShowEvs] = useState(false);
  const [levelDraft, setLevelDraft] = useState<string | null>(null);
  const levelDraftRef = useRef<string | null>(null);
  const levelRef = useRef(level);
  levelRef.current = level;

  useEffect(() => { levelDraftRef.current = null; setLevelDraft(null); }, [level, selectedPokemon?.id]);

  const nature = POKEMON_NATURES_BY_ID[natureId];
  const natureEffect = nature.isNeutral || !nature.increasedStat || !nature.decreasedStat
    ? t('statsJudge.calculator.natureNeutral')
    : `+${t(NATURE_STAT_LABEL_KEYS[nature.increasedStat])} / -${t(NATURE_STAT_LABEL_KEYS[nature.decreasedStat])}`;
  const showShedinjaNotice = selectedPokemon?.id === SHEDINJA_POKEMON_ID || Boolean(result?.hasShedinjaHpNotice);
  const levelLabel = t('statsJudge.calculator.levelLabel');
  const canDecLevel = level > MIN_POKEMON_LEVEL;
  const canIncLevel = level < MAX_POKEMON_LEVEL;

  // English: Bounded press-and-hold Level steppers discarding partial keyboard drafts cleanly
  // Español: Steppers acotados de Nivel con pulsación continua que descartan borradores parciales
  const stepLevel = useCallback((delta: number): void => {
    levelDraftRef.current = null; setLevelDraft(null);
    const next = Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_POKEMON_LEVEL, levelRef.current + delta));
    levelRef.current = next; onChangeLevel(next);
  }, [onChangeLevel]);

  const decLevelHandlers = usePressAndHoldStepper({ onStep: () => stepLevel(-1), disabled: !canDecLevel });
  const incLevelHandlers = usePressAndHoldStepper({ onStep: () => stepLevel(1), disabled: !canIncLevel });
  const handleLevelChange = useCallback((text: string): void => { const d = text.replace(/[^0-9]/g, ''); levelDraftRef.current = d; setLevelDraft(d); }, []);
  const handleCommitLevel = useCallback((): void => {
    const raw = levelDraftRef.current; if (raw === null) return;
    levelDraftRef.current = null; setLevelDraft(null);
    if (raw.length > 0) onChangeLevel(Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_POKEMON_LEVEL, Number.parseInt(raw, 10))));
  }, [onChangeLevel]);
  const handleEvInput = useCallback((stat: JudgeStatKey, text: string): void => {
    const d = text.replace(/[^0-9]/g, ''); onChangeStatEv(stat, d.length === 0 ? 0 : Number.parseInt(d, 10));
  }, [onChangeStatEv]);

  const resetSignature = `${selectedPokemon?.id ?? 0}-${level}-${natureId}-${result?.totalEvs ?? 0}`;

  return (
    <View style={styles.wrapper}>
      {selectedPokemon ? (
        <View style={styles.pokemonCard}>
          <View style={styles.pokemonLeft}>
            <Image source={{ uri: selectedPokemon.imageUrl ?? getSpriteUrl(selectedPokemon.id) }} recyclingKey={String(selectedPokemon.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.pokemonSprite} />
            <View style={styles.pokemonTextGroup}>
              <Text style={styles.pokemonId}>{`#${String(selectedPokemon.id).padStart(ID_PAD_LENGTH, '0')}`}</Text>
              <Text style={styles.pokemonName} numberOfLines={1}>{selectedPokemon.name}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.changeButton} activeOpacity={CONTROL_OPACITY} onPress={onOpenPokemonPicker} accessibilityRole="button" accessibilityLabel={t('statsJudge.calculator.changePokemon')}>
            <Text style={styles.changeButtonText}>{t('statsJudge.calculator.changePokemon')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.selectPromptButton} activeOpacity={CONTROL_OPACITY} onPress={onOpenPokemonPicker} accessibilityRole="button" accessibilityLabel={t('statsJudge.calculator.selectPokemon')}>
          <Ionicons name="search" size={metrics.icons.sm} color={colors.textInverse} />
          <Text style={styles.selectPromptText}>{t('statsJudge.calculator.selectPokemon')}</Text>
        </TouchableOpacity>
      )}

      {isLoadingBaseStats ? <LoadingState fullScreen={false} message={t('common.loading')} color={colors.categories.statsJudge} /> : null}
      {isErrorBaseStats ? (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{t('statsJudge.calculator.loadBaseStatsError')}</Text>
          <TouchableOpacity style={styles.changeButton} activeOpacity={CONTROL_OPACITY} onPress={onRetryBaseStats} accessibilityRole="button" accessibilityLabel={t('common.retry')}>
            <Text style={styles.changeButtonText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.controlsRow}>
        <View style={styles.controlTile}>
          <Text style={styles.controlLabel}>{levelLabel}</Text>
          <View style={styles.levelRow}>
            <TouchableOpacity style={[styles.stepButton, !canDecLevel && styles.stepButtonDisabled]} activeOpacity={CONTROL_OPACITY} disabled={!canDecLevel} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityState={{ disabled: !canDecLevel }} accessibilityLabel={t('statsJudge.calculator.stepStatDecreaseA11y', { stat: levelLabel })} {...decLevelHandlers}>
              <Ionicons name="remove" size={metrics.icons.xs} color={canDecLevel ? colors.textPrimary : colors.textSubtle} />
            </TouchableOpacity>
            <TextInput style={styles.levelInput} value={levelDraft ?? String(level)} onChangeText={handleLevelChange} onEndEditing={handleCommitLevel} onSubmitEditing={handleCommitLevel} keyboardType="number-pad" keyboardAppearance={keyboardAppearance} selectionColor={colors.primary} placeholderTextColor={colors.textSubtle} returnKeyType="done" maxLength={3} accessibilityLabel={levelLabel} />
            <TouchableOpacity style={[styles.stepButton, !canIncLevel && styles.stepButtonDisabled]} activeOpacity={CONTROL_OPACITY} disabled={!canIncLevel} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityState={{ disabled: !canIncLevel }} accessibilityLabel={t('statsJudge.calculator.stepStatIncreaseA11y', { stat: levelLabel })} {...incLevelHandlers}>
              <Ionicons name="add" size={metrics.icons.xs} color={canIncLevel ? colors.textPrimary : colors.textSubtle} />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity style={styles.controlTile} activeOpacity={CONTROL_OPACITY} onPress={onOpenNaturePicker} accessibilityRole="button" accessibilityLabel={t('statsJudge.calculator.natureLabel')}>
          <Text style={styles.controlLabel}>{t('statsJudge.calculator.natureLabel')}</Text>
          <Text style={styles.natureValue} numberOfLines={1}>{t(NATURE_LABEL_KEYS[natureId])}</Text>
          <Text style={styles.natureEffect} numberOfLines={1}>{natureEffect}</Text>
        </TouchableOpacity>
      </View>

      {verdictCard}
      {showShedinjaNotice ? <View style={styles.bannerInfo}><Ionicons name="information-circle-outline" size={metrics.icons.sm} color={colors.categories.statsJudge} /><Text style={styles.bannerText}>{t('statsJudge.calculator.shedinjaHpNotice')}</Text></View> : null}
      {result?.hasImpossibleStats ? <View style={styles.bannerError}><Ionicons name="alert-circle-outline" size={metrics.icons.sm} color={colors.danger} /><Text style={styles.bannerErrorText}>{t('statsJudge.calculator.impossibleBanner')}</Text></View> : null}
      {selectedPokemon && baseStats ? <IvReverseStatInputsCard resetSignature={resetSignature} nature={nature} statBounds={statBounds} showEvs={showEvs} evs={evs} observedStats={observedStats} result={result} onStepStat={onStepObservedStat} onCommitStat={onCommitObservedStat} onEvTextChange={handleEvInput} /> : null}

      <TouchableOpacity style={styles.evsHeader} activeOpacity={CONTROL_OPACITY} onPress={() => setShowEvs((prev) => !prev)} accessibilityRole="button" accessibilityState={{ expanded: showEvs }} accessibilityLabel={t('statsJudge.calculator.evsToggle')}>
        <View style={styles.evsToggleLeft}><Ionicons name="options-outline" size={metrics.icons.sm} color={colors.categories.statsJudge} /><Text style={styles.evsToggleText} numberOfLines={1}>{t('statsJudge.calculator.evsToggle')}</Text></View>
        <Text style={styles.controlLabel}>{`${result?.totalEvs ?? 0} / ${MAX_TOTAL_EV}`}</Text>
        <Ionicons name={showEvs ? 'chevron-up' : 'chevron-down'} size={metrics.icons.sm} color={colors.textMuted} />
      </TouchableOpacity>
      {showEvs ? <Text style={styles.evsHint}>{t('statsJudge.calculator.evsHint')}</Text> : null}
      {result?.isEvTotalExceeded ? <View style={styles.bannerError}><Text style={styles.bannerErrorText}>{t('statsJudge.calculator.evsLimitError')}</Text></View> : null}
    </View>
  );
};

// English: Memoized export keeping reverse IV calculation inputs and steppers responsive
// Español: Exportación memoizada que mantiene ágiles los campos y steppers de deducción inversa
export const IvReverseCalculatorSection = React.memo(IvReverseCalculatorSectionComponent);
