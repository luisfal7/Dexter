import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '@/shared/components';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import {
  ORDERED_JUDGE_STAT_KEYS,
  type JudgePresetId,
  type JudgeStatKey,
  type JudgeStatRating,
  type JudgeStatsInputMap,
  type StatsJudgeVerdict,
} from '../types';
import { JudgePresetsBar } from './JudgePresetsBar';
import { JudgeStatInputRow } from './JudgeStatInputRow';
import { JudgeVerdictCard } from './JudgeVerdictCard';
import { styles } from './StatsJudgeView.styles';

// English: Supported input modes for the unified Stats Judge screen
// Español: Modos de entrada soportados para la pantalla unificada del Juez de IVs
export type StatsJudgeMode = 'quick' | 'fromStats';

// English: Touch feedback opacity for header and segmented mode controls
// Español: Opacidad de respuesta táctil para botones de cabecera y selector de modo
const HEADER_BUTTON_OPACITY = 0.72;

// English: Strictly typed props for the pure presentational StatsJudgeView screen
// Español: Props estrictamente tipadas para la pantalla presentacional pura StatsJudgeView
export interface StatsJudgeViewProps {
  mode: StatsJudgeMode;
  onChangeMode: (mode: StatsJudgeMode) => void;
  pokemonName: string | null;
  inputs: JudgeStatsInputMap;
  quickVerdict: StatsJudgeVerdict;
  reverseVerdict: StatsJudgeVerdict | null;
  activePresetId: JudgePresetId | null;
  onSelectPreset: (presetId: JudgePresetId) => void;
  onReset: () => void;
  onSelectRating: (stat: JudgeStatKey, rating: JudgeStatRating) => void;
  onChangeExactValue: (stat: JudgeStatKey, value: number) => void;
  onToggleExactMode: (stat: JudgeStatKey) => void;
  onOpenClassicGuide: () => void;
  onBack: () => void;
  reverseCalculatorSection: React.ReactNode;
}

// English: Pure presentational Stats Judge screen supporting Quick Judge and From Stats modes seamlessly
// Español: Pantalla presentacional pura del Juez de IVs con modos Juez Rápido y Desde Stats integrados
const StatsJudgeViewComponent: React.FC<StatsJudgeViewProps> = ({
  mode, onChangeMode, pokemonName, inputs, quickVerdict, reverseVerdict, activePresetId,
  onSelectPreset, onReset, onSelectRating, onChangeExactValue, onToggleExactMode,
  onOpenClassicGuide, onBack, reverseCalculatorSection,
}) => {
  const { t } = useTranslation();
  const isQuickMode = mode === 'quick';
  const activeVerdict = isQuickMode ? quickVerdict : reverseVerdict;

  const guideTrigger = (
    <TouchableOpacity style={styles.guideButton} activeOpacity={HEADER_BUTTON_OPACITY} hitSlop={metrics.hitSlop} onPress={onOpenClassicGuide} accessibilityRole="button" accessibilityLabel={t('statsJudge.classicGuideButton')}>
      <Ionicons name="help-circle-outline" size={metrics.icons.md} color={colors.categories.statsJudge} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title={t('statsJudge.title')} onBack={onBack} backAccessibilityLabel={t('common.back')} rightElement={guideTrigger} />

      <View style={styles.subHeader}>
        <Text style={styles.subtitle}>{t('statsJudge.subtitle')}</Text>
        {isQuickMode && pokemonName ? (
          <View style={styles.contextChip}>
            <Ionicons name="sparkles-outline" size={metrics.icons.xs} color={colors.categories.statsJudge} />
            <Text style={styles.contextChipText} numberOfLines={1}>{t('statsJudge.evaluatingPokemon', { name: pokemonName })}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.modeSwitch} accessibilityRole="tablist">
        <TouchableOpacity
          style={[styles.modeTab, isQuickMode && styles.modeTabActive]}
          activeOpacity={HEADER_BUTTON_OPACITY}
          onPress={() => onChangeMode('quick')}
          accessibilityRole="tab"
          accessibilityState={{ selected: isQuickMode }}
        >
          <Text style={[styles.modeTabText, isQuickMode && styles.modeTabTextActive]} numberOfLines={1}>
            {t('statsJudge.calculator.modeQuick')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeTab, !isQuickMode && styles.modeTabActive]}
          activeOpacity={HEADER_BUTTON_OPACITY}
          onPress={() => onChangeMode('fromStats')}
          accessibilityRole="tab"
          accessibilityState={{ selected: !isQuickMode }}
        >
          <Text style={[styles.modeTabText, !isQuickMode && styles.modeTabTextActive]} numberOfLines={1}>
            {t('statsJudge.calculator.modeFromStats')}
          </Text>
        </TouchableOpacity>
      </View>

      {isQuickMode ? (
        <JudgePresetsBar activePresetId={activePresetId} onSelectPreset={onSelectPreset} onReset={onReset} />
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {activeVerdict ? <JudgeVerdictCard verdict={activeVerdict} /> : null}

        {isQuickMode ? (
          <View style={styles.statsList}>
            {ORDERED_JUDGE_STAT_KEYS.map((statKey) => (
              <JudgeStatInputRow
                key={statKey}
                statKey={statKey}
                input={inputs[statKey]}
                evaluated={quickVerdict.stats[statKey]}
                onSelectRating={onSelectRating}
                onChangeExactValue={onChangeExactValue}
                onToggleExactMode={onToggleExactMode}
              />
            ))}
          </View>
        ) : (
          reverseCalculatorSection
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// English: Memoized export keeping Stats Judge screen interactions fluid across both input modes
// Español: Exportación memoizada que mantiene fluidas las interacciones del Juez en ambos modos
export const StatsJudgeView = React.memo(StatsJudgeViewComponent);
