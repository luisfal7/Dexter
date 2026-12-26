import React, { useCallback } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader, useTabBarScroll } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import {
  ORDERED_JUDGE_STAT_KEYS,
  type JudgePresetId, type JudgeStatKey, type JudgeStatRating,
  type JudgeStatsInputMap, type StatsJudgeVerdict,
} from '../types';
import { JudgePresetsBar } from './JudgePresetsBar';
import { JudgeStatInputRow } from './JudgeStatInputRow';
import { JudgeVerdictCard } from './JudgeVerdictCard';
import { createStatsJudgeViewStyles } from './StatsJudgeView.styles';

// English: Supported input modes for the unified IV Check screen (From Stats primary, Quick Judge secondary)
// Español: Modos de entrada soportados para IV Check (Desde Stats principal, Juez Rápido secundario)
export type StatsJudgeMode = 'fromStats' | 'quick';

// English: Touch feedback opacity and safe-area edge configuration for floating tab bar clearance
// Español: Opacidad de respuesta táctil y bordes de área segura para el margen de la barra flotante
const HEADER_BUTTON_OPACITY = 0.72;
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed props for the pure presentational StatsJudgeView screen
// Español: Props estrictamente tipadas para la pantalla presentacional pura StatsJudgeView
export interface StatsJudgeViewProps {
  mode: StatsJudgeMode;
  onChangeMode: (mode: StatsJudgeMode) => void;
  pokemonName: string | null;
  inputs: JudgeStatsInputMap;
  quickVerdict: StatsJudgeVerdict;
  activePresetId: JudgePresetId | null;
  onSelectPreset: (presetId: JudgePresetId) => void;
  onReset: () => void;
  onSelectRating: (stat: JudgeStatKey, rating: JudgeStatRating) => void;
  onChangeExactValue: (stat: JudgeStatKey, value: number) => void;
  onToggleExactMode: (stat: JudgeStatKey) => void;
  onOpenClassicGuide: () => void;
  onBack?: () => void;
  bottomTabClearance?: boolean;
  reverseCalculatorSection: React.ReactNode;
}

// English: Pure presentational IV Check screen with directional tab-bar auto-hide and mode reset
// Español: Pantalla presentacional pura de IV Check con auto-ocultado direccional y reinicio por modo
const StatsJudgeViewComponent: React.FC<StatsJudgeViewProps> = ({
  mode, onChangeMode, pokemonName, inputs, quickVerdict, activePresetId,
  onSelectPreset, onReset, onSelectRating, onChangeExactValue, onToggleExactMode,
  onOpenClassicGuide, onBack, reverseCalculatorSection,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStatsJudgeViewStyles);
  const { onScroll, scrollEventThrottle, bottomClearance, resetTabBar } = useTabBarScroll();
  const isFromStatsMode = mode === 'fromStats';

  // English: Switches between From Stats and Quick Judge while restoring tab bar visibility
  // Español: Alterna entre Desde Stats y Juez Rápido restaurando la visibilidad del Tab Bar
  const handleSelectMode = useCallback(
    (nextMode: StatsJudgeMode): void => {
      onChangeMode(nextMode);
      resetTabBar();
    },
    [onChangeMode, resetTabBar]
  );

  const guideTrigger = (
    <TouchableOpacity style={styles.guideButton} activeOpacity={HEADER_BUTTON_OPACITY} hitSlop={metrics.hitSlop} onPress={onOpenClassicGuide} accessibilityRole="button" accessibilityLabel={t('statsJudge.classicGuideButton')}>
      <Ionicons name="help-circle-outline" size={metrics.icons.md} color={colors.categories.statsJudge} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={TAB_SAFE_AREA_EDGES}>
      <ScreenHeader title={t('statsJudge.title')} onBack={onBack} backAccessibilityLabel={t('common.back')} rightElement={guideTrigger} />

      <View style={styles.subHeader}>
        <Text style={styles.subtitle}>{t('statsJudge.subtitle')}</Text>
        {!isFromStatsMode && pokemonName ? (
          <View style={styles.contextChip}>
            <Ionicons name="sparkles-outline" size={metrics.icons.xs} color={colors.categories.statsJudge} />
            <Text style={styles.contextChipText} numberOfLines={1}>{t('statsJudge.evaluatingPokemon', { name: pokemonName })}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.modeSwitch} accessibilityRole="tablist">
        <TouchableOpacity
          style={[styles.modeTab, isFromStatsMode && styles.modeTabActive]}
          activeOpacity={HEADER_BUTTON_OPACITY}
          onPress={() => handleSelectMode('fromStats')}
          accessibilityRole="tab"
          accessibilityState={{ selected: isFromStatsMode }}
        >
          <Text style={[styles.modeTabText, isFromStatsMode && styles.modeTabTextActive]} numberOfLines={1}>
            {t('statsJudge.calculator.modeFromStats')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeTab, !isFromStatsMode && styles.modeTabActive]}
          activeOpacity={HEADER_BUTTON_OPACITY}
          onPress={() => handleSelectMode('quick')}
          accessibilityRole="tab"
          accessibilityState={{ selected: !isFromStatsMode }}
        >
          <Text style={[styles.modeTabText, !isFromStatsMode && styles.modeTabTextActive]} numberOfLines={1}>
            {t('statsJudge.calculator.modeQuick')}
          </Text>
        </TouchableOpacity>
      </View>

      {!isFromStatsMode ? (
        <JudgePresetsBar activePresetId={activePresetId} onSelectPreset={onSelectPreset} onReset={onReset} />
      ) : null}

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomClearance }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
      >
        {isFromStatsMode ? (
          reverseCalculatorSection
        ) : (
          <>
            <JudgeVerdictCard verdict={quickVerdict} />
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
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// English: Memoized export keeping IV Check screen interactions fluid across both input modes
// Español: Exportación memoizada que mantiene fluidas las interacciones de IV Check en ambos modos
export const StatsJudgeView = React.memo(StatsJudgeViewComponent);
