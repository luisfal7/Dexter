import React, { useCallback } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerLightImpact } from '@/shared/platform';
import { metrics, useTheme, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { ORDERED_JUDGE_RATINGS, type EvaluatedStatRange, type JudgeStatInput, type JudgeStatKey, type JudgeStatRating } from '../types';
import { createJudgeStatInputRowStyles } from './JudgeStatInputRow.styles';

// English: Official IV bounds and touch opacity constants for per-stat selectors
// Español: Límites oficiales de IV y opacidad táctil para los selectores por estadística
const MIN_IV = 0;
const MAX_IV = 31;
const CONTROL_ACTIVE_OPACITY = 0.75;

// English: Strictly typed i18n keys and compact range hints for stats and all 7 Judge ratings
// Español: Llaves i18n estrictamente tipadas y rangos compactos para estadísticas y las 7 calificaciones
const STAT_LABEL_KEYS: Readonly<Record<JudgeStatKey, `pokemonDetail.stats.${JudgeStatKey}`>> = {
  hp: 'pokemonDetail.stats.hp', attack: 'pokemonDetail.stats.attack',
  defense: 'pokemonDetail.stats.defense', specialAttack: 'pokemonDetail.stats.specialAttack',
  specialDefense: 'pokemonDetail.stats.specialDefense', speed: 'pokemonDetail.stats.speed',
};

const RATING_LABEL_KEYS: Readonly<Record<JudgeStatRating, `statsJudge.ratings.${JudgeStatRating}`>> = {
  noGood: 'statsJudge.ratings.noGood', decent: 'statsJudge.ratings.decent',
  prettyGood: 'statsJudge.ratings.prettyGood', veryGood: 'statsJudge.ratings.veryGood',
  fantastic: 'statsJudge.ratings.fantastic', best: 'statsJudge.ratings.best',
  hyperTrained: 'statsJudge.ratings.hyperTrained',
};

const RATING_NUMERIC_HINTS: Readonly<Record<JudgeStatRating, string>> = {
  noGood: '0', decent: '1–15', prettyGood: '16–25', veryGood: '26–29',
  fantastic: '30', best: '31', hyperTrained: '31*',
};

// English: Resolves the semantic accent color protecting strategic 0 IVs from looking like errors
// Español: Resuelve el color semántico protegiendo los IV 0 estratégicos para que no parezcan errores
const resolveEvaluatedColor = (evaluated: EvaluatedStatRange, colors: ColorPalette): string => {
  if (evaluated.isStrategicZero) return colors.statsJudge.strategicZero;
  if (evaluated.isHyperTrained) return colors.statsJudge.hyperTrained;
  if (evaluated.rating) return colors.statsJudge[evaluated.rating];
  if (evaluated.combatMax >= MAX_IV) return colors.statsJudge.best;
  if (evaluated.combatMax >= 26) return colors.statsJudge.veryGood;
  if (evaluated.combatMax >= 16) return colors.statsJudge.prettyGood;
  return colors.statsJudge.decent;
};

// English: Strictly typed props for the private JudgeStatInputRow component
// Español: Props estrictamente tipadas para el componente privado JudgeStatInputRow
export interface JudgeStatInputRowProps {
  statKey: JudgeStatKey;
  input: JudgeStatInput;
  evaluated: EvaluatedStatRange;
  onSelectRating: (stat: JudgeStatKey, rating: JudgeStatRating) => void;
  onChangeExactValue: (stat: JudgeStatKey, value: number) => void;
  onToggleExactMode: (stat: JudgeStatKey) => void;
}

// English: Per-stat Judge selector offering 1-tap official ratings and optional exact 0-31 stepper input
// Español: Selector por estadística con calificaciones oficiales en 1 toque y modo opcional numérico 0-31
const JudgeStatInputRowComponent: React.FC<JudgeStatInputRowProps> = ({
  statKey, input, evaluated, onSelectRating, onChangeExactValue, onToggleExactMode,
}) => {
  const { t } = useTranslation();
  const { colors, keyboardAppearance } = useTheme();
  const styles = useThemedStyles(createJudgeStatInputRowStyles);
  const isExactMode = input.mode === 'exact';
  const exactValue = input.mode === 'exact' ? input.value : evaluated.combatMax;
  const statLabel = t(STAT_LABEL_KEYS[statKey]);
  const accentColor = resolveEvaluatedColor(evaluated, colors);
  const statusText = evaluated.isStrategicZero
    ? t('statsJudge.verdict.strategicZeroBadge')
    : evaluated.isExact ? String(evaluated.combatMax) : `${evaluated.combatMin}–${evaluated.combatMax}`;

  // English: Selects a modern Judge rating or steps exact numeric IV with light haptic confirmation
  // Español: Selecciona una calificación moderna o ajusta el IV exacto con confirmación háptica ligera
  const handleSelectRating = useCallback((rating: JudgeStatRating): void => {
    triggerLightImpact();
    onSelectRating(statKey, rating);
  }, [onSelectRating, statKey]);

  const handleStep = useCallback((delta: number): void => {
    triggerLightImpact();
    onChangeExactValue(statKey, Math.max(MIN_IV, Math.min(MAX_IV, exactValue + delta)));
  }, [exactValue, onChangeExactValue, statKey]);

  // English: Parses numeric keyboard text safely into an integer IV value
  // Español: Parsea de forma segura el texto del teclado numérico a un entero de IV
  const handleChangeText = useCallback((rawText: string): void => {
    const digits = rawText.replace(/[^0-9]/g, '');
    onChangeExactValue(statKey, digits.length === 0 ? MIN_IV : Number.parseInt(digits, 10));
  }, [onChangeExactValue, statKey]);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Text style={styles.statName} numberOfLines={1}>{statLabel}</Text>
          <View style={[styles.statusPill, { backgroundColor: accentColor }]}><Text style={styles.statusPillText} numberOfLines={1}>{statusText}</Text></View>
        </View>
        <TouchableOpacity style={[styles.exactToggle, isExactMode && styles.exactToggleActive]} activeOpacity={CONTROL_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={() => onToggleExactMode(statKey)} accessibilityRole="button" accessibilityState={{ selected: isExactMode }} accessibilityLabel={`${statLabel}: ${t('statsJudge.exactModeToggle')}`}>
          <Text style={[styles.exactToggleText, isExactMode && styles.exactToggleTextActive]} numberOfLines={1}>{t('statsJudge.exactModeToggle')}</Text>
        </TouchableOpacity>
      </View>

      {isExactMode ? (
        <View style={styles.stepperRow}>
          <View style={styles.stepperControls}>
            <TouchableOpacity style={styles.stepButton} activeOpacity={CONTROL_ACTIVE_OPACITY} onPress={() => handleStep(-1)} accessibilityRole="button" accessibilityLabel={`${statLabel} -1`}>
              <Ionicons name="remove" size={metrics.icons.sm} color={colors.textPrimary} />
            </TouchableOpacity>
            <TextInput style={styles.exactInput} value={String(exactValue)} onChangeText={handleChangeText} keyboardType="number-pad" keyboardAppearance={keyboardAppearance} selectionColor={colors.primary} placeholderTextColor={colors.textSubtle} maxLength={2} accessibilityLabel={`${statLabel} ${t('statsJudge.exactModeToggle')}`} />
            <TouchableOpacity style={styles.stepButton} activeOpacity={CONTROL_ACTIVE_OPACITY} onPress={() => handleStep(1)} accessibilityRole="button" accessibilityLabel={`${statLabel} +1`}>
              <Ionicons name="add" size={metrics.icons.sm} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.exactBoundsText}>{`${MIN_IV}–${MAX_IV}`}</Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ratingsContent}>
          {ORDERED_JUDGE_RATINGS.map((rating) => {
            const isSelected = input.mode === 'rating' && input.rating === rating;
            const chipColor = rating === 'noGood' && evaluated.isStrategicZero ? colors.statsJudge.strategicZero : colors.statsJudge[rating];
            const ratingLabel = t(RATING_LABEL_KEYS[rating]);
            return (
              <TouchableOpacity
                key={rating}
                style={[styles.ratingChip, isSelected && { backgroundColor: chipColor, borderColor: chipColor }]}
                activeOpacity={CONTROL_ACTIVE_OPACITY}
                onPress={() => handleSelectRating(rating)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${statLabel}: ${ratingLabel} (${RATING_NUMERIC_HINTS[rating]})`}
              >
                <Text style={[styles.ratingLabel, isSelected && styles.ratingLabelActive]} numberOfLines={1}>{ratingLabel}</Text>
                <Text style={[styles.ratingRange, isSelected && styles.ratingRangeActive]} numberOfLines={1}>{RATING_NUMERIC_HINTS[rating]}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

// English: Memoized export keeping 6-stat list interactions smooth when adjusting a single stat
// Español: Exportación memoizada que mantiene fluidas las interacciones al ajustar una sola estadística
export const JudgeStatInputRow = React.memo(JudgeStatInputRowComponent);
