import React, { useCallback } from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerLightImpact } from '@/shared/platform';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { ORDERED_JUDGE_PRESET_IDS, type JudgePresetId } from '../types';
import { createJudgePresetsBarStyles } from './JudgePresetsBar.styles';

// English: Touch feedback opacity for preset and reset chips
// Español: Opacidad de respuesta táctil para chips de presets y reinicio
const CHIP_ACTIVE_OPACITY = 0.75;

// English: Strictly typed literal i18n keys mapping all 4 one-tap competitive presets
// Español: Llaves literales estrictamente tipadas de i18n mapeando los 4 presets competitivos
const PRESET_LABEL_KEYS: Readonly<Record<JudgePresetId, `statsJudge.presets.${'perfect6' | 'physical5' | 'special5' | 'trickRoom'}`>> = {
  perfect6Iv: 'statsJudge.presets.perfect6',
  competitivePhysical: 'statsJudge.presets.physical5',
  competitiveSpecialZeroAtk: 'statsJudge.presets.special5',
  trickRoom: 'statsJudge.presets.trickRoom',
};

// English: Strictly typed props for the private JudgePresetsBar component
// Español: Props estrictamente tipadas para el componente privado JudgePresetsBar
export interface JudgePresetsBarProps {
  activePresetId: JudgePresetId | null;
  onSelectPreset: (presetId: JudgePresetId) => void;
  onReset: () => void;
}

// English: Horizontal one-tap competitive presets bar with instant reset and light haptic feedback
// Español: Barra horizontal de presets competitivos en 1 toque con reinicio inmediato y háptica ligera
const JudgePresetsBarComponent: React.FC<JudgePresetsBarProps> = ({
  activePresetId, onSelectPreset, onReset,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createJudgePresetsBarStyles);

  // English: Applies a competitive preset or resets all 6 stats with light haptic confirmation
  // Español: Aplica un preset competitivo o restablece las 6 estadísticas con háptica ligera
  const handleSelectPreset = useCallback((presetId: JudgePresetId): void => {
    triggerLightImpact();
    onSelectPreset(presetId);
  }, [onSelectPreset]);

  const handleReset = useCallback((): void => {
    triggerLightImpact();
    onReset();
  }, [onReset]);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.wrapper} contentContainerStyle={styles.content}>
      {ORDERED_JUDGE_PRESET_IDS.map((presetId) => {
        const isActive = activePresetId === presetId;
        const label = t(PRESET_LABEL_KEYS[presetId]);
        return (
          <TouchableOpacity
            key={presetId}
            style={[styles.chip, isActive && styles.chipActive]}
            activeOpacity={CHIP_ACTIVE_OPACITY}
            onPress={() => handleSelectPreset(presetId)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={label}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]} numberOfLines={1}>{label}</Text>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity
        style={styles.resetChip}
        activeOpacity={CHIP_ACTIVE_OPACITY}
        onPress={handleReset}
        accessibilityRole="button"
        accessibilityLabel={t('statsJudge.presets.reset')}
      >
        <Ionicons name="refresh-outline" size={metrics.icons.xs} color={colors.textMuted} />
        <Text style={styles.resetText} numberOfLines={1}>{t('statsJudge.presets.reset')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

// English: Memoized export keeping quick preset interactions smooth
// Español: Exportación memoizada que mantiene fluidas las interacciones de presets rápidos
export const JudgePresetsBar = React.memo(JudgePresetsBarComponent);
