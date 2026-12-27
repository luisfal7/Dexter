import React, { useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { triggerLightImpact } from '@/shared/platform';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonFormOption } from '../types';
import { createPokemonFormSelectorStyles } from './PokemonFormSelector.styles';

// English: Touch feedback opacity constant for horizontal form chips
// Español: Constante de opacidad táctil para los chips horizontales de formas
const CHIP_ACTIVE_OPACITY = 0.82;

// English: Strictly typed props for the private PokemonFormSelector Hero control
// Español: Props estrictamente tipadas para el control privado de formas PokemonFormSelector
export interface PokemonFormSelectorProps {
  varieties: readonly PokemonFormOption[];
  activePokemonId: number;
  pendingFormId: number | null;
  onSelectForm: (formId: number) => void;
}

// English: Horizontal chip strip in the Hero enabling organic in-place form switching with zero noise for single-form species
// Español: Barra horizontal de chips en el Hero para cambiar formas in-place sin ruido visual en especies de una sola forma
const PokemonFormSelectorComponent: React.FC<PokemonFormSelectorProps> = ({
  varieties,
  activePokemonId,
  pendingFormId,
  onSelectForm,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonFormSelectorStyles);
  const scrollRef = useRef<ScrollView>(null);
  const viewportWidthRef = useRef(0);
  const chipLayoutsRef = useRef<Record<number, { x: number; width: number }>>({});

  // English: Smoothly centers the active or newly selected form chip inside the horizontal viewport
  // Español: Centra suavemente el chip de la forma activa o recién seleccionada en el viewport horizontal
  const centerChip = useCallback((targetId: number, animated: boolean): void => {
    const layout = chipLayoutsRef.current[targetId];
    const viewportWidth = viewportWidthRef.current;
    if (!layout || viewportWidth <= 0) return;
    const targetX = Math.max(0, layout.x + layout.width / 2 - viewportWidth / 2);
    scrollRef.current?.scrollTo({ x: targetX, animated });
  }, []);

  const highlightedFormId = pendingFormId ?? activePokemonId;

  useEffect(() => {
    if (varieties.length <= 1) return;
    centerChip(highlightedFormId, true);
  }, [centerChip, highlightedFormId, varieties.length]);

  const handleScrollViewportLayout = useCallback(
    (event: LayoutChangeEvent): void => {
      viewportWidthRef.current = event.nativeEvent.layout.width;
      centerChip(highlightedFormId, false);
    },
    [centerChip, highlightedFormId]
  );

  const handleChipLayout = useCallback(
    (formId: number, event: LayoutChangeEvent): void => {
      const { x, width } = event.nativeEvent.layout;
      chipLayoutsRef.current[formId] = { x, width };
      if (formId === highlightedFormId) {
        centerChip(formId, false);
      }
    },
    [centerChip, highlightedFormId]
  );

  const handlePressOption = useCallback(
    (formId: number): void => {
      if (formId === activePokemonId || formId === pendingFormId) return;
      triggerLightImpact();
      onSelectForm(formId);
    },
    [activePokemonId, onSelectForm, pendingFormId]
  );

  if (varieties.length <= 1) {
    return null;
  }

  return (
    <View style={styles.wrapper} collapsable={false}>
      <ScrollView
        ref={scrollRef}
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onLayout={handleScrollViewportLayout}
        accessibilityRole="tablist"
        accessibilityLabel={t('pokemonDetail.forms.selectorLabel')}
      >
        {varieties.map((option) => {
          const isPending = pendingFormId === option.id;
          const isSelected = isPending || (pendingFormId === null && option.id === activePokemonId);
          const label = option.shortLabel ?? t('pokemonDetail.forms.original');

          return (
            <TouchableOpacity
              key={option.id}
              activeOpacity={CHIP_ACTIVE_OPACITY}
              onPress={() => handlePressOption(option.id)}
              onLayout={(event) => handleChipLayout(option.id, event)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected, busy: isPending }}
              accessibilityLabel={
                isPending ? t('pokemonDetail.forms.loadingForm', { form: label }) : label
              }
              accessibilityHint={
                isSelected ? undefined : t('pokemonDetail.forms.switchHint', { form: label })
              }
              style={[styles.chip, isSelected && styles.chipActive]}
            >
              {isPending ? (
                <ActivityIndicator
                  size="small"
                  color={colors.formSelector.loadingIndicator}
                  style={styles.spinner}
                />
              ) : null}
              <Text style={[styles.chipText, isSelected && styles.chipTextActive]} numberOfLines={1}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

// English: Memoized export keeping Hero form switches smooth across parallax updates
// Español: Exportación memoizada que mantiene fluidos los cambios de forma durante el paralaje
export const PokemonFormSelector = React.memo(PokemonFormSelectorComponent);
