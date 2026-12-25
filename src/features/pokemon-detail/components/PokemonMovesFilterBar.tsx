import React, { type ComponentProps } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonMoveDamageClass, PokemonMoveLearnMethod } from '../types';
import {
  ORDERED_DAMAGE_CATEGORIES,
  type MoveCategoryFilter,
  type MoveMethodFilter,
} from './moveFilters';
import { createPokemonMovesFilterBarStyles } from './PokemonMovesFilterBar.styles';

// English: Active opacity and icon size constants for flat filter controls
// Español: Constantes de opacidad activa y tamaño de ícono para los controles planos de filtro
const CHIP_ACTIVE_OPACITY = 0.75;
const CATEGORY_ICON_SIZE = 13;

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Strictly typed literal i18n key map for learn method filter pills
// Español: Mapa literal estrictamente tipado de llaves i18n para píldoras de método de aprendizaje
const METHOD_LABEL_KEYS = {
  all: 'pokemonDetail.moves.methods.all',
  'level-up': 'pokemonDetail.moves.methods.levelUp',
  machine: 'pokemonDetail.moves.methods.machine',
  egg: 'pokemonDetail.moves.methods.egg',
  tutor: 'pokemonDetail.moves.methods.tutor',
  other: 'pokemonDetail.moves.methods.other',
} as const;

// English: Semantic vector glyphs representing Physical, Special, and Status move categories
// Español: Glifos vectoriales semánticos que representan las categorías Físico, Especial y Estado
const CATEGORY_ICONS: Readonly<Record<PokemonMoveDamageClass, MaterialIconName>> = {
  physical: 'sword',
  special: 'orbit',
  status: 'yin-yang',
};

// English: Strictly typed props for the private PokemonMovesFilterBar component
// Español: Props estrictamente tipadas para el componente privado PokemonMovesFilterBar
export interface PokemonMovesFilterBarProps {
  availableMethods: readonly PokemonMoveLearnMethod[];
  selectedMethod: MoveMethodFilter;
  selectedCategory: MoveCategoryFilter;
  filteredCount: number;
  hasActiveFilters: boolean;
  isCatalogLoading: boolean;
  accentColor: string;
  onSelectMethod: (method: MoveMethodFilter) => void;
  onSelectCategory: (category: MoveCategoryFilter) => void;
  onResetFilters: () => void;
}

// English: Two-tier filter bar combining method pills (single All) with a 3-category color-coded toggle tray
// Español: Barra de filtros en dos niveles que combina píldoras de método (un solo All) con 3 interruptores de categoría
const PokemonMovesFilterBarComponent: React.FC<PokemonMovesFilterBarProps> = ({
  availableMethods, selectedMethod, selectedCategory, filteredCount, hasActiveFilters,
  isCatalogLoading, accentColor, onSelectMethod, onSelectCategory, onResetFilters,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonMovesFilterBarStyles);
  const methodOptions: readonly MoveMethodFilter[] = ['all', ...availableMethods];
  const allCategoriesLabel = t('pokemonDetail.moves.filters.allCategories');
  const activeCategoryAccessibilityLabel =
    selectedCategory === 'all'
      ? allCategoriesLabel
      : t(`pokemonDetail.moves.categories.${selectedCategory}`);

  return (
    <View style={styles.container}>
      <View style={styles.methodGroup}>
        {methodOptions.map((method) => {
          const isSelected = selectedMethod === method;
          const label = t(METHOD_LABEL_KEYS[method]);
          return (
            <TouchableOpacity
              key={method}
              activeOpacity={CHIP_ACTIVE_OPACITY}
              onPress={() => onSelectMethod(method)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={label}
              style={[styles.methodChip, isSelected && { backgroundColor: accentColor, borderColor: accentColor }]}
            >
              <Text style={[styles.methodChipText, isSelected && styles.activeLabelText]} numberOfLines={1}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.categoryTray} accessibilityLabel={activeCategoryAccessibilityLabel}>
        {ORDERED_DAMAGE_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category;
          const label = t(`pokemonDetail.moves.categories.${category}`);
          const categoryColor = colors.moveCategories[category];
          return (
            <TouchableOpacity
              key={category}
              activeOpacity={CHIP_ACTIVE_OPACITY}
              onPress={() => onSelectCategory(isSelected ? 'all' : category)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={label}
              accessibilityHint={isSelected ? allCategoriesLabel : undefined}
              style={[styles.categoryToggle, isSelected && { backgroundColor: categoryColor, borderColor: categoryColor }]}
            >
              <MaterialCommunityIcons
                name={CATEGORY_ICONS[category]}
                size={CATEGORY_ICON_SIZE}
                color={isSelected ? colors.textInverse : categoryColor}
              />
              <Text style={[styles.categoryToggleText, isSelected && styles.activeLabelText]} numberOfLines={1}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.countGroup}>
          <Text style={styles.countText} numberOfLines={1}>
            {t('pokemonDetail.moves.filters.count', { count: filteredCount })}
          </Text>
          {isCatalogLoading ? <ActivityIndicator size="small" color={accentColor} /> : null}
        </View>

        {hasActiveFilters ? (
          <TouchableOpacity
            activeOpacity={CHIP_ACTIVE_OPACITY}
            onPress={onResetFilters}
            hitSlop={metrics.hitSlop}
            accessibilityRole="button"
            accessibilityLabel={t('pokemonDetail.moves.filters.reset')}
            style={styles.resetButton}
          >
            <Text style={styles.resetButtonText} numberOfLines={1}>
              {t('pokemonDetail.moves.filters.reset')}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

// English: Memoized export preventing unnecessary filter bar re-renders when revealing more moves
// Español: Exportación memoizada que evita re-renderizados innecesarios al revelar más movimientos
export const PokemonMovesFilterBar = React.memo(PokemonMovesFilterBarComponent);
