import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ItemCategoryCounts, ItemCategoryFilter } from '../types';
import { createItemsCategoryBarStyles } from './ItemsCategoryBar.styles';

// English: Touch feedback opacity and curated 8-category display order keeping All and Berries first
// Español: Opacidad táctil y orden curado de 8 categorías manteniendo Todos y Bayas primero
const CHIP_ACTIVE_OPACITY = 0.75;
const ORDERED_CATEGORY_FILTERS: readonly ItemCategoryFilter[] = [
  'all', 'berries', 'pokeballs', 'medicine', 'machines', 'heldBattle', 'evolution', 'other',
];

// English: Strictly typed literal i18n key map covering all 8 curated item categories
// Español: Mapa literal estrictamente tipado de llaves i18n cubriendo las 8 categorías curadas de objetos
const CATEGORY_LABEL_KEYS = {
  all: 'items.categories.all',
  berries: 'items.categories.berries',
  pokeballs: 'items.categories.pokeballs',
  heldBattle: 'items.categories.heldBattle',
  evolution: 'items.categories.evolution',
  medicine: 'items.categories.medicine',
  machines: 'items.categories.machines',
  other: 'items.categories.other',
} as const;

// English: Strictly typed props for the private horizontal ItemsCategoryBar component
// Español: Props estrictamente tipadas para el componente privado horizontal ItemsCategoryBar
export interface ItemsCategoryBarProps {
  selectedCategory: ItemCategoryFilter;
  categoryCounts: ItemCategoryCounts;
  onSelectCategory: (category: ItemCategoryFilter) => void;
}

// English: Horizontal category filter strip highlighting the active bucket with its semantic theme color
// Español: Barra horizontal de categorías destacando el filtro activo con su color semántico del tema
const ItemsCategoryBarComponent: React.FC<ItemsCategoryBarProps> = ({
  selectedCategory,
  categoryCounts,
  onSelectCategory,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createItemsCategoryBarStyles);

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
      >
        {ORDERED_CATEGORY_FILTERS.map((category) => {
          const isSelected = selectedCategory === category;
          const label = t(CATEGORY_LABEL_KEYS[category]);
          const count = categoryCounts[category];
          const activeColor =
            category === 'all'
              ? colors.categories.items
              : colors.itemCategories[category];

          return (
            <TouchableOpacity
              key={category}
              activeOpacity={CHIP_ACTIVE_OPACITY}
              onPress={() => onSelectCategory(category)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={label}
              style={[
                styles.chip,
                isSelected && { backgroundColor: activeColor, borderColor: activeColor },
              ]}
            >
              <Text style={[styles.chipLabel, isSelected && styles.chipLabelActive]} numberOfLines={1}>
                {label}
              </Text>

              {count > 0 ? (
                <View style={[styles.countBadge, isSelected && styles.countBadgeActive]}>
                  <Text style={[styles.countText, isSelected && styles.countTextActive]} numberOfLines={1}>
                    {count}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

// English: Memoized export keeping category bar renders lightweight while typing search queries
// Español: Exportación memoizada que mantiene ligera la barra de categorías al escribir búsquedas
export const ItemsCategoryBar = React.memo(ItemsCategoryBarComponent);
