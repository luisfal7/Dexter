import React, { useCallback, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { getSpriteUrl } from '@/shared/api';
import { LoadingState } from '@/shared/components';
import { triggerLightImpact } from '@/shared/platform';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { MAX_POKEMON_LEVEL, MAX_TOTAL_EV, MIN_POKEMON_LEVEL, POKEMON_NATURES_BY_ID, SHEDINJA_POKEMON_ID } from '../hooks';
import type {
  JudgeStatKey, PokemonBaseStatsMap, PokemonEvMap, PokemonNatureId,
  PokemonObservedStatsMap, ReverseStatCalcResult, SelectedJudgePokemon,
} from '../types';
import { styles } from './IvReverseCalculatorSection.styles';
import { IvReverseStatInputsCard } from './IvReverseStatInputsCard';
import { NATURE_LABEL_KEYS, NATURE_STAT_LABEL_KEYS } from './NaturePickerModal';

// English: Formatting and touch feedback constants for the From Stats reverse IV calculator
// Español: Constantes de formato y opacidad táctil para la calculadora inversa Desde Stats
const ID_PAD_LENGTH = 3;
const CONTROL_OPACITY = 0.75;

// English: Strictly typed props for the private IvReverseCalculatorSection component
// Español: Props estrictamente tipadas para el componente privado IvReverseCalculatorSection
export interface IvReverseCalculatorSectionProps {
  selectedPokemon: SelectedJudgePokemon | null;
  baseStats: PokemonBaseStatsMap | null;
  isLoadingBaseStats: boolean;
  isErrorBaseStats: boolean;
  level: number;
  natureId: PokemonNatureId;
  evs: PokemonEvMap;
  observedStats: PokemonObservedStatsMap;
  result: ReverseStatCalcResult | null;
  onOpenPokemonPicker: () => void;
  onOpenNaturePicker: () => void;
  onChangeLevel: (level: number) => void;
  onChangeStatEv: (stat: JudgeStatKey, ev: number) => void;
  onChangeObservedStat: (stat: JudgeStatKey, value: number | null) => void;
  onRetryBaseStats: () => void;
}

// English: Reverse IV deduction panel with Pokémon selector, Level, Nature, optional EVs, and notices
// Español: Panel de deducción inversa de IVs con Pokémon, Nivel, Naturaleza, EVs opcionales y avisos
const IvReverseCalculatorSectionComponent: React.FC<IvReverseCalculatorSectionProps> = ({
  selectedPokemon, baseStats, isLoadingBaseStats, isErrorBaseStats, level, natureId, evs,
  observedStats, result, onOpenPokemonPicker, onOpenNaturePicker, onChangeLevel,
  onChangeStatEv, onChangeObservedStat, onRetryBaseStats,
}) => {
  const { t } = useTranslation();
  const [showEvs, setShowEvs] = useState(false);

  const nature = POKEMON_NATURES_BY_ID[natureId];
  const natureEffect =
    nature.isNeutral || !nature.increasedStat || !nature.decreasedStat
      ? t('statsJudge.calculator.natureNeutral')
      : `+${t(NATURE_STAT_LABEL_KEYS[nature.increasedStat])} / -${t(NATURE_STAT_LABEL_KEYS[nature.decreasedStat])}`;
  const showShedinjaNotice = selectedPokemon?.id === SHEDINJA_POKEMON_ID || Boolean(result?.hasShedinjaHpNotice);

  // English: Adjusts level with light haptics and parses numeric inputs safely
  // Español: Ajusta el nivel con háptica ligera y parsea entradas numéricas de forma segura
  const handleStepLevel = useCallback((delta: number): void => {
    triggerLightImpact();
    onChangeLevel(Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_POKEMON_LEVEL, level + delta)));
  }, [level, onChangeLevel]);

  const handleLevelInput = useCallback((text: string): void => {
    const digits = text.replace(/[^0-9]/g, '');
    onChangeLevel(digits.length === 0 ? MIN_POKEMON_LEVEL : Number.parseInt(digits, 10));
  }, [onChangeLevel]);

  const handleStatInput = useCallback((stat: JudgeStatKey, text: string): void => {
    const digits = text.replace(/[^0-9]/g, '');
    onChangeObservedStat(stat, digits.length === 0 ? null : Number.parseInt(digits, 10));
  }, [onChangeObservedStat]);

  const handleEvInput = useCallback((stat: JudgeStatKey, text: string): void => {
    const digits = text.replace(/[^0-9]/g, '');
    onChangeStatEv(stat, digits.length === 0 ? 0 : Number.parseInt(digits, 10));
  }, [onChangeStatEv]);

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
          <Text style={styles.controlLabel}>{t('statsJudge.calculator.levelLabel')}</Text>
          <View style={styles.levelRow}>
            <TouchableOpacity style={styles.stepButton} activeOpacity={CONTROL_OPACITY} onPress={() => handleStepLevel(-1)} accessibilityRole="button" accessibilityLabel={`${t('statsJudge.calculator.levelLabel')} -1`}>
              <Ionicons name="remove" size={metrics.icons.xs} color={colors.textPrimary} />
            </TouchableOpacity>
            <TextInput style={styles.levelInput} value={String(level)} onChangeText={handleLevelInput} keyboardType="number-pad" maxLength={3} accessibilityLabel={t('statsJudge.calculator.levelLabel')} />
            <TouchableOpacity style={styles.stepButton} activeOpacity={CONTROL_OPACITY} onPress={() => handleStepLevel(1)} accessibilityRole="button" accessibilityLabel={`${t('statsJudge.calculator.levelLabel')} +1`}>
              <Ionicons name="add" size={metrics.icons.xs} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.controlTile} activeOpacity={CONTROL_OPACITY} onPress={onOpenNaturePicker} accessibilityRole="button" accessibilityLabel={t('statsJudge.calculator.natureLabel')}>
          <Text style={styles.controlLabel}>{t('statsJudge.calculator.natureLabel')}</Text>
          <Text style={styles.natureValue} numberOfLines={1}>{t(NATURE_LABEL_KEYS[natureId])}</Text>
          <Text style={styles.natureEffect} numberOfLines={1}>{natureEffect}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.evsHeader} activeOpacity={CONTROL_OPACITY} onPress={() => setShowEvs((prev) => !prev)} accessibilityRole="button" accessibilityState={{ expanded: showEvs }} accessibilityLabel={t('statsJudge.calculator.evsToggle')}>
        <View style={styles.evsToggleLeft}>
          <Ionicons name="options-outline" size={metrics.icons.sm} color={colors.categories.statsJudge} />
          <Text style={styles.evsToggleText} numberOfLines={1}>{t('statsJudge.calculator.evsToggle')}</Text>
        </View>
        <Text style={styles.controlLabel}>{`${result?.totalEvs ?? 0} / ${MAX_TOTAL_EV}`}</Text>
        <Ionicons name={showEvs ? 'chevron-up' : 'chevron-down'} size={metrics.icons.sm} color={colors.textMuted} />
      </TouchableOpacity>

      {showEvs ? <Text style={styles.evsHint}>{t('statsJudge.calculator.evsHint')}</Text> : null}
      {result?.isEvTotalExceeded ? <View style={styles.bannerError}><Text style={styles.bannerErrorText}>{t('statsJudge.calculator.evsLimitError')}</Text></View> : null}
      {showShedinjaNotice ? <View style={styles.bannerInfo}><Ionicons name="information-circle-outline" size={metrics.icons.sm} color={colors.categories.statsJudge} /><Text style={styles.bannerText}>{t('statsJudge.calculator.shedinjaHpNotice')}</Text></View> : null}
      {result?.hasImpossibleStats ? <View style={styles.bannerError}><Ionicons name="alert-circle-outline" size={metrics.icons.sm} color={colors.danger} /><Text style={styles.bannerErrorText}>{t('statsJudge.calculator.impossibleBanner')}</Text></View> : null}

      {selectedPokemon && baseStats ? (
        <IvReverseStatInputsCard nature={nature} showEvs={showEvs} evs={evs} observedStats={observedStats} result={result} onStatTextChange={handleStatInput} onEvTextChange={handleEvInput} />
      ) : null}
    </View>
  );
};

// English: Memoized export keeping reverse IV calculation inputs responsive while typing
// Español: Exportación memoizada que mantiene ágiles los campos de deducción inversa al escribir
export const IvReverseCalculatorSection = React.memo(IvReverseCalculatorSectionComponent);
