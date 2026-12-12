import React, { useState } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  Text,
  TouchableOpacity,
  Keyboard,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSearchResult } from '../types';
import { styles } from './PokemonSearchBar.styles';

// English: Minimum digit width for formatting Pokédex numbers in dropdown rows
// Español: Ancho mínimo de dígitos para formatear los números de Pokédex en las filas del desplegable
const POKEDEX_ID_PAD_LENGTH = 3;
const RESULT_ITEM_ACTIVE_OPACITY = 0.7;

// English: Strictly typed props for the pure presentational PokemonSearchBar component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonSearchBar
export interface PokemonSearchBarProps {
  query: string;
  onChangeQuery: (text: string) => void;
  onClear: () => void;
  results: readonly PokemonSearchResult[];
  onSelectPokemon: (pokemon: PokemonSearchResult) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

// English: Formats a Pokédex identifier and name for suggestion rows
// Español: Formatea un identificador y nombre de Pokédex para las filas de sugerencias
const formatSearchResultLabel = (pokemon: PokemonSearchResult): string => {
  const paddedId = String(pokemon.id).padStart(POKEDEX_ID_PAD_LENGTH, '0');
  const displayName =
    pokemon.name.length > 0
      ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)
      : pokemon.name;
  return `#${paddedId} ${displayName}`;
};

// English: Pure presentational search input with floating expo-image suggestion dropdown
// Español: Campo de búsqueda presentacional puro con desplegable flotante de sugerencias usando expo-image
const PokemonSearchBarComponent: React.FC<PokemonSearchBarProps> = ({
  query,
  onChangeQuery,
  onClear,
  results,
  onSelectPokemon,
  placeholder,
  style,
  inputContainerStyle,
  testID,
}) => {
  const { t } = useTranslation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const resolvedPlaceholder = placeholder ?? t('pokedex.searchPlaceholder');
  const shouldShowDropdown =
    isDropdownOpen && query.trim().length > 0 && results.length > 0;

  // English: Updates query text and toggles suggestion dropdown visibility
  // Español: Actualiza el texto de búsqueda y alterna la visibilidad del desplegable de sugerencias
  const handleTextChange = (text: string): void => {
    onChangeQuery(text);
    setIsDropdownOpen(text.trim().length > 0);
  };

  // English: Clears input text and hides the dropdown
  // Español: Limpia el texto ingresado y oculta el desplegable
  const handleClear = (): void => {
    onClear();
    setIsDropdownOpen(false);
  };

  // English: Closes dropdown, dismisses keyboard, and notifies parent of selection
  // Español: Cierra el desplegable, oculta el teclado y notifica al padre sobre la selección
  const handleSelectItem = (pokemon: PokemonSearchResult): void => {
    setIsDropdownOpen(false);
    Keyboard.dismiss();
    onSelectPokemon(pokemon);
  };

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      <View style={[styles.inputContainer, inputContainerStyle]}>
        <Ionicons
          name="search"
          size={metrics.icons.md}
          color={colors.textPrimary}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.input}
          placeholder={resolvedPlaceholder}
          placeholderTextColor={colors.textSubtle}
          value={query}
          onChangeText={handleTextChange}
          onFocus={() => {
            if (query.trim().length > 0) {
              setIsDropdownOpen(true);
            }
          }}
          accessibilityLabel={resolvedPlaceholder}
          returnKeyType="search"
        />
        {query.length > 0 ? (
          <TouchableOpacity
            onPress={handleClear}
            hitSlop={metrics.hitSlop}
            accessibilityRole="button"
            accessibilityLabel={t('common.cancel')}
            style={styles.clearButton}
          >
            <Ionicons
              name="close-circle"
              size={metrics.icons.md}
              color={colors.textSubtle}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* English: Floating search results dropdown */}
      {/* Español: Desplegable flotante con los resultados de búsqueda */}
      {shouldShowDropdown ? (
        <View style={styles.dropdown} onStartShouldSetResponder={() => true}>
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            showsVerticalScrollIndicator
          >
            {results.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={RESULT_ITEM_ACTIVE_OPACITY}
                style={styles.resultItem}
                onPress={() => handleSelectItem(item)}
              >
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.resultImage}
                  contentFit="contain"
                />
                <Text style={styles.resultLabel} numberOfLines={1}>
                  {formatSearchResultLabel(item)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export preventing unnecessary dropdown re-renders
// Español: Exportación memoizada que evita re-renderizados innecesarios del desplegable
export const PokemonSearchBar = React.memo(PokemonSearchBarComponent);
