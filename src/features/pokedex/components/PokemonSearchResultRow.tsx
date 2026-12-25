import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSearchResult } from '../types';
import {
  createSearchResultRowStyles,
  QUICK_ACTION_HIT_SLOP,
  SEARCH_RESULT_ROW_HEIGHT,
} from './PokemonSearchResultRow.styles';

// English: Formatting, icon sizing, and touch feedback constants for search result quick-action rows
// Español: Constantes de formato, tamaño de íconos y opacidad táctil para filas con acciones rápidas
const POKEDEX_ID_PAD_LENGTH = 3;
const ROW_ACTIVE_OPACITY = 0.7;
const ACTION_ICON_SIZE = 18;
const COMPARE_ACTIVE_ICON_SIZE = 15;

// English: Strictly typed primitive props isolating React.memo re-renders per search result row
// Español: Props primitivas estrictamente tipadas que aíslan re-renderizados de React.memo por fila
export interface PokemonSearchResultRowProps {
  pokemon: PokemonSearchResult;
  enableQuickActions: boolean;
  isFavorite: boolean;
  comparePosition: number | null;
  isCompareFull: boolean;
  onSelectPokemon: (pokemon: PokemonSearchResult) => void;
  onToggleFavorite: (pokemon: PokemonSearchResult) => void;
  onToggleCompare: (pokemon: PokemonSearchResult) => void;
}

// English: Capitalizes ASCII slug segments cleanly (e.g. charizard-mega-x -> Charizard-Mega-X)
// Español: Capitaliza segmentos de slug ASCII limpiamente (ej. charizard-mega-x -> Charizard-Mega-X)
const formatDisplayName = (rawName: string): string => {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) return '';
  return trimmed
    .split('-')
    .map((part) => (part.length > 0 ? part.charAt(0).toUpperCase() + part.slice(1) : part))
    .join('-');
};

// English: Memoized search row with 3 independent sibling touch targets (open detail, favorite, compare 1-5)
// Español: Fila memoizada de búsqueda con 3 áreas táctiles hermanas (abrir ficha, favorito, comparar 1-5)
const PokemonSearchResultRowComponent: React.FC<PokemonSearchResultRowProps> = ({
  pokemon, enableQuickActions, isFavorite, comparePosition, isCompareFull,
  onSelectPokemon, onToggleFavorite, onToggleCompare,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createSearchResultRowStyles);
  const displayName = formatDisplayName(pokemon.name);
  const fullLabel = `#${String(pokemon.id).padStart(POKEDEX_ID_PAD_LENGTH, '0')} ${displayName}`;
  const isCompareSelected = comparePosition !== null;

  // English: Emits main row selection opening the Pokémon detail screen
  // Español: Emite la selección principal de la fila para abrir la ficha del Pokémon
  const handleSelect = useCallback((): void => { onSelectPokemon(pokemon); }, [onSelectPokemon, pokemon]);

  // English: Toggles favorite state without closing the search overlay or dismissing the keyboard
  // Español: Alterna el estado de favorito sin cerrar el buscador ni ocultar el teclado
  const handleFavoritePress = useCallback((): void => { onToggleFavorite(pokemon); }, [onToggleFavorite, pokemon]);

  // English: Toggles compare selection (1-5) or triggers the max-5 notice without closing the overlay
  // Español: Alterna la selección de comparativa (1-5) o muestra el aviso de límite 5 sin cerrar el buscador
  const handleComparePress = useCallback((): void => { onToggleCompare(pokemon); }, [onToggleCompare, pokemon]);

  const favoriteLabel = isFavorite
    ? t('pokedex.searchQuickActions.removeFavorite', { name: displayName })
    : t('pokedex.searchQuickActions.addFavorite', { name: displayName });

  const compareLabel =
    comparePosition !== null
      ? t('pokedex.searchQuickActions.removeCompareAtPosition', { name: displayName, position: comparePosition })
      : t('pokedex.searchQuickActions.addCompare', { name: displayName });

  return (
    <View style={styles.row}>
      {/* English: Sibling 1 - primary touchable opening the Pokémon detail route */}
      {/* Español: Hermano 1 - área táctil principal que abre la ruta de detalle del Pokémon */}
      <TouchableOpacity style={styles.mainTouchable} activeOpacity={ROW_ACTIVE_OPACITY} onPress={handleSelect} accessibilityRole="button" accessibilityLabel={fullLabel}>
        <View style={styles.spriteFrame}>
          <Image source={{ uri: pokemon.imageUrl }} recyclingKey={String(pokemon.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.sprite} />
        </View>
        <Text style={styles.label} numberOfLines={1} ellipsizeMode="tail">{fullLabel}</Text>
      </TouchableOpacity>

      {enableQuickActions ? (
        <View style={styles.actionsGroup}>
          {/* English: Sibling 2 - independent favorite toggle button */}
          {/* Español: Hermano 2 - botón independiente para alternar favorito */}
          <TouchableOpacity
            style={[styles.favoriteButton, isFavorite && styles.favoriteButtonActive]}
            activeOpacity={ROW_ACTIVE_OPACITY}
            hitSlop={QUICK_ACTION_HIT_SLOP}
            onPress={handleFavoritePress}
            accessibilityRole="button"
            accessibilityState={{ selected: isFavorite }}
            accessibilityLabel={favoriteLabel}
          >
            <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={ACTION_ICON_SIZE} color={isFavorite ? colors.categories.favorites : colors.textMuted} />
          </TouchableOpacity>

          {/* English: Sibling 3 - fixed-width compare pill displaying 1-5 order digit when active */}
          {/* Español: Hermano 3 - píldora fija de comparativa mostrando el dígito de orden 1-5 al estar activa */}
          <TouchableOpacity
            style={[
              styles.compareButton,
              isCompareSelected && styles.compareButtonActive,
              !isCompareSelected && isCompareFull && styles.compareButtonFull,
            ]}
            activeOpacity={ROW_ACTIVE_OPACITY}
            hitSlop={QUICK_ACTION_HIT_SLOP}
            onPress={handleComparePress}
            accessibilityRole="button"
            accessibilityState={{ selected: isCompareSelected }}
            accessibilityLabel={compareLabel}
          >
            {isCompareSelected ? (
              <>
                <Ionicons name="git-compare" size={COMPARE_ACTIVE_ICON_SIZE} color={colors.searchActions.compareActiveText} />
                <Text style={styles.comparePositionText} numberOfLines={1}>{comparePosition}</Text>
              </>
            ) : (
              <Ionicons name="git-compare-outline" size={ACTION_ICON_SIZE} color={colors.textMuted} />
            )}
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
};

// English: Re-exported row height constant and memoized row keeping 60fps virtualized search updates isolated
// Español: Constante de altura re-exportada y fila memoizada que aíslan actualizaciones del buscador a 60fps
export { SEARCH_RESULT_ROW_HEIGHT };
export const PokemonSearchResultRow = React.memo(PokemonSearchResultRowComponent);
