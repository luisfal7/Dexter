import React, { useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerLightImpact } from '@/shared/platform';
import {
  metrics,
  radii,
  spacing,
  typography,
  useTheme,
  useThemedStyles,
  type ColorPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { TopTierSortOrder } from '../types';

// English: Layout constants for the compact integrated Top Tier sort pill
// Español: Constantes de diseño para la píldora compacta integrada de ordenamiento en Top Tier
const SORT_PILL_ACTIVE_OPACITY = 0.78;
const SORT_PILL_BORDER_WIDTH = 1;
const SORT_PILL_PADDING_HORIZONTAL = 10;
const SORT_PILL_PADDING_VERTICAL = 6;

// English: Strictly typed props for the redesigned TopTierSortButton pill component
// Español: Props estrictamente tipadas para el componente píldora rediseñado TopTierSortButton
export interface TopTierSortButtonProps {
  sortOrder: TopTierSortOrder;
  onPress: () => void;
}

// English: Builds reactive flat-border styles for the integrated TopTierSortButton pill
// Español: Construye estilos reactivos con borde plano para la píldora integrada TopTierSortButton
const createTopTierSortButtonStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      borderRadius: radii.pill,
      paddingHorizontal: SORT_PILL_PADDING_HORIZONTAL,
      paddingVertical: SORT_PILL_PADDING_VERTICAL,
      backgroundColor: colors.topTierSort.bg,
      borderWidth: SORT_PILL_BORDER_WIDTH,
      borderColor: colors.topTierSort.border,
      flexShrink: 0,
    },
    label: {
      ...typography.micro,
      color: colors.topTierSort.text,
    },
  });

// English: Compact integrated pill toggling descending (Highest First) and ascending (Lowest First) order
// Español: Píldora compacta integrada que alterna orden descendente (Mayor a menor) y ascendente (Menor a mayor)
const TopTierSortButtonComponent: React.FC<TopTierSortButtonProps> = ({
  sortOrder,
  onPress,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createTopTierSortButtonStyles);
  const isDescending = sortOrder === 'desc';

  const handlePress = useCallback((): void => {
    triggerLightImpact();
    onPress();
  }, [onPress]);

  return (
    <TouchableOpacity
      style={styles.pill}
      activeOpacity={SORT_PILL_ACTIVE_OPACITY}
      onPress={handlePress}
      hitSlop={metrics.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={
        isDescending ? t('topTier.sortAscending') : t('topTier.sortDescending')
      }
    >
      <Ionicons
        name={isDescending ? 'arrow-down' : 'arrow-up'}
        size={metrics.icons.xs}
        color={colors.topTierSort.text}
      />
      <Text style={styles.label} numberOfLines={1}>
        {isDescending ? t('topTier.highestFirst') : t('topTier.lowestFirst')}
      </Text>
    </TouchableOpacity>
  );
};

// English: Memoized export preventing unnecessary sort pill re-renders
// Español: Exportación memoizada que evita re-renderizados innecesarios de la píldora de ordenamiento
export const TopTierSortButton = React.memo(TopTierSortButtonComponent);
