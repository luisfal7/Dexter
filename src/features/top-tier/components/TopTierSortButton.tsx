import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  metrics,
  radii,
  useTheme,
  useThemedStyles,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { TopTierSortOrder } from '../types';

// English: Layout constants for the circular sort toggle button
// Español: Constantes de diseño para el botón circular de ordenamiento
const SORT_BUTTON_SIZE = 40;
const SORT_BUTTON_ACTIVE_OPACITY = 0.8;

// English: Strictly typed props for the extracted TopTierSortButton component
// Español: Props estrictamente tipadas para el componente extraído TopTierSortButton
export interface TopTierSortButtonProps {
  sortOrder: TopTierSortOrder;
  onPress: () => void;
}

// English: Builds reactive styles for TopTierSortButton from active theme tokens
// Español: Construye estilos reactivos para TopTierSortButton desde tokens activos del tema
const createTopTierSortButtonStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    button: {
      backgroundColor: colors.accentPurple,
      width: SORT_BUTTON_SIZE,
      height: SORT_BUTTON_SIZE,
      borderRadius: radii.pill,
      justifyContent: 'center',
      alignItems: 'center',
      ...shadows.md,
    },
  });

// English: Pure presentational sort toggle kept outside TopTierView render body to preserve identity
// Español: Botón presentacional puro de ordenamiento mantenido fuera del render de TopTierView para preservar identidad
const TopTierSortButtonComponent: React.FC<TopTierSortButtonProps> = ({
  sortOrder,
  onPress,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createTopTierSortButtonStyles);
  const isDescending = sortOrder === 'desc';

  return (
    <TouchableOpacity
      style={styles.button}
      activeOpacity={SORT_BUTTON_ACTIVE_OPACITY}
      onPress={onPress}
      hitSlop={metrics.hitSlop}
      accessibilityRole="button"
      accessibilityLabel={
        isDescending ? t('topTier.sortAscending') : t('topTier.sortDescending')
      }
    >
      <Ionicons
        name={isDescending ? 'arrow-down' : 'arrow-up'}
        size={metrics.icons.lg}
        color={colors.textInverse}
      />
    </TouchableOpacity>
  );
};

// English: Memoized export preventing unnecessary sort control re-renders
// Español: Exportación memoizada que evita re-renderizados innecesarios del control de ordenamiento
export const TopTierSortButton = React.memo(TopTierSortButtonComponent);
