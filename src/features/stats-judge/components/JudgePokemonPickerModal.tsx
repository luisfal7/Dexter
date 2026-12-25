import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList, Modal, Pressable, Text, TextInput, TouchableOpacity, useWindowDimensions, View,
  type ListRenderItemInfo,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, LoadingState } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonSearch, type PokemonSearchResult } from '@/features/pokedex';
import type { SelectedJudgePokemon } from '../types';
import { createJudgePokemonPickerModalStyles } from './JudgePokemonPickerModal.styles';

// English: Modal height ratio, result cap, and touch opacity constants for the Pokémon picker
// Español: Proporción de altura del modal, límite de resultados y opacidad táctil del selector
const PICKER_HEIGHT_RATIO = 0.8;
const PICKER_MAX_RESULTS = 30;
const ID_PAD_LENGTH = 3;
const ROW_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the private JudgePokemonPickerModal component
// Español: Props estrictamente tipadas para el componente privado JudgePokemonPickerModal
export interface JudgePokemonPickerModalProps {
  visible: boolean;
  selectedPokemonId: number | null;
  onSelectPokemon: (pokemon: SelectedJudgePokemon) => void;
  onClose: () => void;
}

// English: Capitalizes ASCII slug segments cleanly for display inside the picker list
// Español: Capitaliza segmentos de slug ASCII limpiamente para mostrarlos en la lista del selector
const formatDisplayName = (rawName: string): string => {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) return '';
  return trimmed
    .split('-')
    .map((part) => (part.length > 0 ? part.charAt(0).toUpperCase() + part.slice(1) : part))
    .join('-');
};

// English: Android-safe Pokémon picker reusing Pokédex cached search for the "From Stats" IV calculator
// Español: Selector de Pokémon seguro en Android que reutiliza la búsqueda de Pokédex en "Desde Stats"
const JudgePokemonPickerModalComponent: React.FC<JudgePokemonPickerModalProps> = ({
  visible, selectedPokemonId, onSelectPokemon, onClose,
}) => {
  const { t } = useTranslation();
  const { colors, keyboardAppearance } = useTheme();
  const styles = useThemedStyles(createJudgePokemonPickerModalStyles);
  const { height: windowHeight } = useWindowDimensions();
  const [query, setQuery] = useState('');

  // English: Resets the search text whenever the picker closes
  // Español: Reinicia el texto de búsqueda cada vez que el selector se cierra
  useEffect(() => { if (!visible) setQuery(''); }, [visible]);

  const { results, isLoading, isError, refetch } = usePokemonSearch(query, PICKER_MAX_RESULTS);
  const modalHeight = Math.round(windowHeight * PICKER_HEIGHT_RATIO);

  // English: Retries loading the shared Pokédex search index after a transient network failure
  // Español: Reintenta cargar el índice compartido de búsqueda de Pokédex tras un fallo de red
  const handleRetry = useCallback((): void => { void refetch(); }, [refetch]);

  // English: Renders an individual selectable Pokémon row with sprite, #ID, and active marker
  // Español: Renderiza una fila seleccionable de Pokémon con sprite, #ID e indicador activo
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PokemonSearchResult>) => {
      const isSelected = item.id === selectedPokemonId;
      const formattedName = formatDisplayName(item.name);
      const formattedId = `#${String(item.id).padStart(ID_PAD_LENGTH, '0')}`;

      return (
        <TouchableOpacity
          style={[styles.row, isSelected && styles.rowSelected]}
          activeOpacity={ROW_ACTIVE_OPACITY}
          onPress={() => onSelectPokemon({ id: item.id, name: formattedName, imageUrl: item.imageUrl })}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
          accessibilityLabel={`${formattedId} ${formattedName}`}
        >
          <View style={styles.rowLeft}>
            <Image source={{ uri: item.imageUrl }} recyclingKey={String(item.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.rowSprite} />
            <View style={styles.rowTextGroup}>
              <Text style={styles.rowId}>{formattedId}</Text>
              <Text style={styles.rowName} numberOfLines={1}>{formattedName}</Text>
            </View>
          </View>
          {isSelected ? <Ionicons name="checkmark-circle" size={metrics.icons.md} color={colors.categories.statsJudge} /> : null}
        </TouchableOpacity>
      );
    },
    [colors.categories.statsJudge, onSelectPokemon, selectedPokemonId, styles]
  );

  const keyExtractor = useCallback((item: PokemonSearchResult): string => String(item.id), []);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        {/* English: External sibling backdrop scrim avoiding Android FlatList gesture interception */}
        {/* Español: Fondo oscurecido hermano externo que evita interceptar gestos del FlatList en Android */}
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')} />

        <View style={[styles.card, { height: modalHeight }]}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1} accessibilityRole="header">{t('statsJudge.calculator.selectPokemon')}</Text>
            <TouchableOpacity style={styles.closeButton} activeOpacity={ROW_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')}>
              <Ionicons name="close" size={metrics.icons.md} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={metrics.icons.sm} color={colors.textMuted} />
            <TextInput style={styles.searchInput} value={query} onChangeText={setQuery} placeholder={t('pokedex.searchPlaceholder')} placeholderTextColor={colors.textSubtle} selectionColor={colors.primary} keyboardAppearance={keyboardAppearance} autoCorrect={false} returnKeyType="search" />
            {query.length > 0 ? (
              <TouchableOpacity activeOpacity={ROW_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel={t('common.close')}>
                <Ionicons name="close-circle" size={metrics.icons.sm} color={colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>

          {isLoading ? (
            <LoadingState fullScreen={false} message={t('common.loading')} color={colors.categories.statsJudge} />
          ) : isError ? (
            <EmptyState
              fullScreen={false} iconName="alert-circle-outline" iconSize={metrics.icons.xl} title={t('pokedex.searchError')}
              action={<TouchableOpacity style={styles.retryButton} activeOpacity={ROW_ACTIVE_OPACITY} onPress={handleRetry} accessibilityRole="button" accessibilityLabel={t('common.retry')}><Text style={styles.retryButtonText}>{t('common.retry')}</Text></TouchableOpacity>}
            />
          ) : results.length === 0 ? (
            <EmptyState fullScreen={false} iconName="search-outline" iconSize={metrics.icons.xl} title={t('common.noResults')} description={t('pokedex.searchHint')} />
          ) : (
            <FlatList style={styles.list} contentContainerStyle={styles.listContent} data={results} renderItem={renderItem} keyExtractor={keyExtractor} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} />
          )}
        </View>
      </View>
    </Modal>
  );
};

// English: Memoized export keeping Pokémon picker transitions smooth inside the IV Judge
// Español: Exportación memoizada que mantiene fluidas las transiciones del selector en el Juez
export const JudgePokemonPickerModal = React.memo(JudgePokemonPickerModalComponent);
