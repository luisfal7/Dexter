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

// English: Touch feedback opacity for the header classic-guide button
// Español: Opacidad de respuesta táctil para el botón de guía clásica en cabecera
const HEADER_BUTTON_OPACITY = 0.72;

// English: Strictly typed props for the pure presentational StatsJudgeView screen
// Español: Props estrictamente tipadas para la pantalla presentacional pura StatsJudgeView
export interface StatsJudgeViewProps {
  pokemonName: string | null;
  inputs: JudgeStatsInputMap;
  verdict: StatsJudgeVerdict;
  activePresetId: JudgePresetId | null;
  onSelectPreset: (presetId: JudgePresetId) => void;
  onReset: () => void;
  onSelectRating: (stat: JudgeStatKey, rating: JudgeStatRating) => void;
  onChangeExactValue: (stat: JudgeStatKey, value: number) => void;
  onToggleExactMode: (stat: JudgeStatKey) => void;
  onOpenClassicGuide: () => void;
  onBack: () => void;
}

// English: Pure presentational Stats Judge screen combining presets, live verdict, and 6 stat selectors
// Español: Pantalla presentacional pura del Juez de IVs combinando presets, veredicto vivo y 6 selectores
const StatsJudgeViewComponent: React.FC<StatsJudgeViewProps> = ({
  pokemonName,
  inputs,
  verdict,
  activePresetId,
  onSelectPreset,
  onReset,
  onSelectRating,
  onChangeExactValue,
  onToggleExactMode,
  onOpenClassicGuide,
  onBack,
}) => {
  const { t } = useTranslation();

  const guideTrigger = (
    <TouchableOpacity
      style={styles.guideButton}
      activeOpacity={HEADER_BUTTON_OPACITY}
      hitSlop={metrics.hitSlop}
      onPress={onOpenClassicGuide}
      accessibilityRole="button"
      accessibilityLabel={t('statsJudge.classicGuideButton')}
    >
      <Ionicons name="help-circle-outline" size={metrics.icons.md} color={colors.categories.statsJudge} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={t('statsJudge.title')}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
        rightElement={guideTrigger}
      />

      <View style={styles.subHeader}>
        <Text style={styles.subtitle}>{t('statsJudge.subtitle')}</Text>
        {pokemonName ? (
          <View style={styles.contextChip}>
            <Ionicons name="sparkles-outline" size={metrics.icons.xs} color={colors.categories.statsJudge} />
            <Text style={styles.contextChipText} numberOfLines={1}>
              {t('statsJudge.evaluatingPokemon', { name: pokemonName })}
            </Text>
          </View>
        ) : null}
      </View>

      <JudgePresetsBar
        activePresetId={activePresetId}
        onSelectPreset={onSelectPreset}
        onReset={onReset}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <JudgeVerdictCard verdict={verdict} />

        <View style={styles.statsList}>
          {ORDERED_JUDGE_STAT_KEYS.map((statKey) => (
            <JudgeStatInputRow
              key={statKey}
              statKey={statKey}
              input={inputs[statKey]}
              evaluated={verdict.stats[statKey]}
              onSelectRating={onSelectRating}
              onChangeExactValue={onChangeExactValue}
              onToggleExactMode={onToggleExactMode}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// English: Memoized export keeping Stats Judge screen interactions fluid on every rating tap
// Español: Exportación memoizada que mantiene fluidas las interacciones del Juez en cada toque
export const StatsJudgeView = React.memo(StatsJudgeViewComponent);
