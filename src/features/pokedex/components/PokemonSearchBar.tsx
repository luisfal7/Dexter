import React from 'react';
import {
  TouchableOpacity,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { createPokemonSearchBarStyles } from './PokemonSearchBar.styles';

// English: Touch feedback opacity for the compact search bar trigger
// Español: Opacidad de respuesta táctil para el disparador compacto de la barra de búsqueda
const TRIGGER_ACTIVE_OPACITY = 0.85;

// English: Strictly typed props for the pure presentational PokemonSearchBar trigger
// Español: Props estrictamente tipadas para el disparador presentacional puro PokemonSearchBar
export interface PokemonSearchBarProps {
  onOpenSearch: () => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

// English: Pure presentational search bar trigger opening the full-screen search overlay modal
// Español: Disparador presentacional puro de barra de búsqueda que abre el modal superpuesto de búsqueda
const PokemonSearchBarComponent: React.FC<PokemonSearchBarProps> = ({
  onOpenSearch,
  placeholder,
  style,
  inputContainerStyle,
  testID,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonSearchBarStyles);
  const resolvedPlaceholder = placeholder ?? t('pokedex.searchPlaceholder');

  return (
    <TouchableOpacity
      activeOpacity={TRIGGER_ACTIVE_OPACITY}
      onPress={onOpenSearch}
      accessibilityRole="button"
      accessibilityLabel={resolvedPlaceholder}
      accessibilityHint={t('pokedex.searchHint')}
      testID={testID}
      style={[styles.trigger, style, inputContainerStyle]}
    >
      <Ionicons
        name="search"
        size={metrics.icons.md}
        color={colors.textPrimary}
        style={styles.searchIcon}
      />
      <Text style={styles.placeholderText} numberOfLines={1}>
        {resolvedPlaceholder}
      </Text>
    </TouchableOpacity>
  );
};

// English: Memoized export keeping host screens lightweight when re-rendering
// Español: Exportación memoizada que mantiene ligeras las pantallas anfitrionas al re-renderizar
export const PokemonSearchBar = React.memo(PokemonSearchBarComponent);
