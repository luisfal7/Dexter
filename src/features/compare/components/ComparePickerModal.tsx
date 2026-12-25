import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import type { CompareSelectionSummary } from '../types';
import { createComparePickerModalStyles } from './ComparePickerModal.styles';

// English: Modal height budget, search result limit, and touch opacity constants
// Español: Proporción de altura del modal, límite de resultados y opacidad táctil
const PICKER_HEIGHT_RATIO = 0.82;
const PICKER_MAX_RESULTS = 30;
const ID_PAD_LENGTH = 3;
const BUTTON_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the private ComparePickerModal component
// Español: Props estrictamente tipadas para el componente privado ComparePickerModal
export interface ComparePickerModalProps {
  visible: boolean;
  mode: 'add' | 'replace';
  replacingName?: string | null;
  selectedIds: readonly number[];
  showDuplicateNotice: boolean;
  onSelectPokemon: (pokemon: CompareSelectionSummary) => void;
  onClose: () => void;
}

// English: Formats a search result name cleanly with initial uppercase for ASCII slugs
// Español: Formatea el nombre de un resultado de búsqueda capitalizando el inicio en slugs ASCII
const formatSearchName = (rawName: string): string => {
  const trimmed = rawName.trim();
  return trimmed.length === 0 ? '' : trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

// English: Android-safe modal picker reusing Pokédex cached search to add or replace Pokémon without duplicates
// Español: Selector modal seguro en Android que reutiliza la búsqueda cacheada de Pokédex sin duplicados
const ComparePickerModalComponent: React.FC<ComparePickerModalProps> = ({
  visible, mode, replacingName, selectedIds, showDuplicateNotice, onSelectPokemon, onClose,
}) => {
  const { t } = useTranslation();
  const { colors, keyboardAppearance } = useTheme();
  const styles = useThemedStyles(createComparePickerModalStyles);
  const { height: windowHeight } = useWindowDimensions();
  const [query, setQuery] = useState('');

  // English: Resets the search input each time the modal closes
  // Español: Reinicia el campo de búsqueda cada vez que el modal se cierra
  useEffect(() => { if (!visible) setQuery(''); }, [visible]);

  const { results, isLoading, isError, refetch } = usePokemonSearch(query, PICKER_MAX_RESULTS);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const modalHeight = Math.round(windowHeight * PICKER_HEIGHT_RATIO);
  const modalTitle = mode === 'replace' ? t('compare.picker.titleReplace') : t('compare.picker.titleAdd');

  // English: Retries loading the shared Pokédex search index after a network error
  // Español: Reintenta cargar el índice compartido de búsqueda de Pokédex tras un error de red
  const handleRetrySearch = useCallback((): void => { void refetch(); }, [refetch]);

  // English: Clears the current picker search input immediately
  // Español: Limpia de inmediato el texto actual de búsqueda en el selector
  const handleClearQuery = useCallback((): void => { setQuery(''); }, []);

  // English: Renders an individual Pokémon search row marking already-selected entries as disabled
  // Español: Renderiza una fila de búsqueda de Pokémon marcando como deshabilitados los ya incluidos
  const renderResult = useCallback(
    ({ item }: ListRenderItemInfo<PokemonSearchResult>) => {
      const isAlreadyAdded = selectedIdSet.has(item.id);
      const formattedName = formatSearchName(item.name);
      const formattedId = `#${String(item.id).padStart(ID_PAD_LENGTH, '0')}`;

      return (
        <TouchableOpacity
          style={[styles.row, isAlreadyAdded && styles.rowDisabled]}
          activeOpacity={BUTTON_ACTIVE_OPACITY}
          disabled={isAlreadyAdded}
          onPress={() => onSelectPokemon({ id: item.id, name: item.name, imageUrl: item.imageUrl })}
          accessibilityRole="button"
          accessibilityState={{ disabled: isAlreadyAdded, selected: isAlreadyAdded }}
          accessibilityLabel={`${formattedId} ${formattedName}`}
        >
          <View style={styles.rowLeft}>
            <Image source={{ uri: item.imageUrl }} recyclingKey={String(item.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.rowSprite} />
            <View style={styles.rowTextGroup}>
              <Text style={styles.rowId}>{formattedId}</Text>
              <Text style={styles.rowName} numberOfLines={1}>{formattedName}</Text>
            </View>
          </View>
          {isAlreadyAdded ? (
            <View style={styles.addedBadge}>
              <Ionicons name="checkmark-circle" size={metrics.icons.xs} color={colors.textMuted} />
              <Text style={styles.addedBadgeText}>{t('compare.picker.alreadyAdded')}</Text>
            </View>
          ) : (
            <Ionicons name={mode === 'replace' ? 'swap-horizontal' : 'add-circle-outline'} size={metrics.icons.md} color={colors.compare.winnerAccent} />
          )}
        </TouchableOpacity>
      );
    },
    [colors, mode, onSelectPokemon, selectedIdSet, styles, t]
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
            <View style={styles.headerTextGroup}>
              <Text style={styles.title} numberOfLines={1} accessibilityRole="header">{modalTitle}</Text>
              {mode === 'replace' && replacingName ? <Text style={styles.subtitle} numberOfLines={1}>{replacingName}</Text> : null}
            </View>
            <TouchableOpacity style={styles.closeButton} activeOpacity={BUTTON_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')}>
              <Ionicons name="close" size={metrics.icons.md} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={metrics.icons.sm} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder={t('pokedex.searchPlaceholder')}
              placeholderTextColor={colors.textSubtle}
              selectionColor={colors.primary}
              keyboardAppearance={keyboardAppearance}
              autoCorrect={false}
              returnKeyType="search"
            />
            {query.length > 0 ? (
              <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={handleClearQuery} accessibilityRole="button" accessibilityLabel={t('common.close')}>
                <Ionicons name="close-circle" size={metrics.icons.sm} color={colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>

          {showDuplicateNotice ? (
            <View style={styles.duplicateBanner}>
              <Ionicons name="alert-circle-outline" size={metrics.icons.sm} color={colors.danger} />
              <Text style={styles.duplicateBannerText}>{t('compare.picker.duplicateNotice')}</Text>
            </View>
          ) : null}

          {isLoading ? (
            <LoadingState fullScreen={false} message={t('common.loading')} color={colors.categories.compare} />
          ) : isError ? (
            <EmptyState
              fullScreen={false} iconName="alert-circle-outline" iconSize={metrics.icons.xl} title={t('compare.picker.searchError')}
              action={<TouchableOpacity style={styles.retryButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={handleRetrySearch} accessibilityRole="button" accessibilityLabel={t('common.retry')}><Text style={styles.retryButtonText}>{t('common.retry')}</Text></TouchableOpacity>}
            />
          ) : results.length === 0 ? (
            <EmptyState fullScreen={false} iconName="search-outline" iconSize={metrics.icons.xl} title={t('common.noResults')} description={t('pokedex.searchHint')} />
          ) : (
            <FlatList style={styles.list} contentContainerStyle={styles.listContent} data={results} renderItem={renderResult} keyExtractor={keyExtractor} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} />
          )}
        </View>
      </View>
    </Modal>
  );
};

// English: Memoized export keeping picker transitions smooth when opening from the Compare dock
// Español: Exportación memoizada que mantiene suaves las transiciones del selector desde el dock de Comparativa
export const ComparePickerModal = React.memo(ComparePickerModalComponent);
