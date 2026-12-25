import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, Text, TextInput, TouchableOpacity, useWindowDimensions, View, type ListRenderItemInfo } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { POKEMON_NATURES } from '../hooks';
import type { NatureModifiableStatKey, PokemonNatureId, PokemonNatureInfo } from '../types';
import { createNaturePickerModalStyles } from './NaturePickerModal.styles';

// English: Modal height proportion and touch opacity constants for the 25-Nature picker
// Español: Proporción de altura del modal y opacidad táctil para el selector de 25 Naturalezas
const MODAL_HEIGHT_RATIO = 0.78;
const ROW_ACTIVE_OPACITY = 0.75;

// English: Strictly typed literal i18n keys for all 25 official Pokémon Natures and 5 modifiable stats
// Español: Llaves literales estrictamente tipadas de i18n para las 25 Naturalezas y 5 stats modificables
export const NATURE_LABEL_KEYS: Readonly<Record<PokemonNatureId, `statsJudge.natures.${PokemonNatureId}`>> = {
  hardy: 'statsJudge.natures.hardy', lonely: 'statsJudge.natures.lonely', brave: 'statsJudge.natures.brave',
  adamant: 'statsJudge.natures.adamant', naughty: 'statsJudge.natures.naughty', bold: 'statsJudge.natures.bold',
  docile: 'statsJudge.natures.docile', relaxed: 'statsJudge.natures.relaxed', impish: 'statsJudge.natures.impish',
  lax: 'statsJudge.natures.lax', timid: 'statsJudge.natures.timid', hasty: 'statsJudge.natures.hasty',
  serious: 'statsJudge.natures.serious', jolly: 'statsJudge.natures.jolly', naive: 'statsJudge.natures.naive',
  modest: 'statsJudge.natures.modest', mild: 'statsJudge.natures.mild', quiet: 'statsJudge.natures.quiet',
  bashful: 'statsJudge.natures.bashful', rash: 'statsJudge.natures.rash', calm: 'statsJudge.natures.calm',
  gentle: 'statsJudge.natures.gentle', sassy: 'statsJudge.natures.sassy', careful: 'statsJudge.natures.careful',
  quirky: 'statsJudge.natures.quirky',
};

export const NATURE_STAT_LABEL_KEYS: Readonly<Record<NatureModifiableStatKey, `pokemonDetail.stats.${NatureModifiableStatKey}`>> = {
  attack: 'pokemonDetail.stats.attack', defense: 'pokemonDetail.stats.defense',
  specialAttack: 'pokemonDetail.stats.specialAttack', specialDefense: 'pokemonDetail.stats.specialDefense',
  speed: 'pokemonDetail.stats.speed',
};

// English: Strictly typed props for the private NaturePickerModal component
// Español: Props estrictamente tipadas para el componente privado NaturePickerModal
export interface NaturePickerModalProps {
  visible: boolean;
  selectedNatureId: PokemonNatureId;
  onSelectNature: (natureId: PokemonNatureId) => void;
  onClose: () => void;
}

// English: Android-safe filterable picker displaying all 25 official Natures with +Stat/-Stat or Neutral labels
// Español: Selector filtrable seguro en Android con las 25 Naturalezas mostrando +Stat/-Stat o Neutra
const NaturePickerModalComponent: React.FC<NaturePickerModalProps> = ({
  visible, selectedNatureId, onSelectNature, onClose,
}) => {
  const { t } = useTranslation();
  const { colors, keyboardAppearance } = useTheme();
  const styles = useThemedStyles(createNaturePickerModalStyles);
  const { height: windowHeight } = useWindowDimensions();
  const [query, setQuery] = useState('');

  // English: Clears the filter input whenever the modal closes
  // Español: Limpia el campo de filtro cada vez que el modal se cierra
  useEffect(() => { if (!visible) setQuery(''); }, [visible]);

  const filteredNatures = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (normalized.length === 0) return POKEMON_NATURES;
    return POKEMON_NATURES.filter((nature) => {
      const name = t(NATURE_LABEL_KEYS[nature.id]).toLowerCase();
      const boosted = nature.increasedStat ? t(NATURE_STAT_LABEL_KEYS[nature.increasedStat]).toLowerCase() : '';
      const hindered = nature.decreasedStat ? t(NATURE_STAT_LABEL_KEYS[nature.decreasedStat]).toLowerCase() : '';
      const neutral = nature.isNeutral ? t('statsJudge.calculator.natureNeutral').toLowerCase() : '';
      return name.includes(normalized) || boosted.includes(normalized) || hindered.includes(normalized) || neutral.includes(normalized);
    });
  }, [query, t]);

  // English: Renders an individual selectable Nature row showing stat modifiers clearly
  // Español: Renderiza una fila seleccionable de Naturaleza mostrando claramente sus modificadores
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PokemonNatureInfo>) => {
      const isSelected = item.id === selectedNatureId;
      const natureName = t(NATURE_LABEL_KEYS[item.id]);
      return (
        <TouchableOpacity style={[styles.row, isSelected && styles.rowSelected]} activeOpacity={ROW_ACTIVE_OPACITY} onPress={() => onSelectNature(item.id)} accessibilityRole="button" accessibilityState={{ selected: isSelected }} accessibilityLabel={natureName}>
          <View style={styles.rowTextGroup}>
            <Text style={styles.natureName} numberOfLines={1}>{natureName}</Text>
            <View style={styles.effectRow}>
              {item.isNeutral || !item.increasedStat || !item.decreasedStat ? (
                <Text style={styles.neutralText}>{t('statsJudge.calculator.natureNeutral')}</Text>
              ) : (
                <>
                  <Text style={styles.boostedText}>{`+${t(NATURE_STAT_LABEL_KEYS[item.increasedStat])}`}</Text>
                  <Text style={styles.hinderedText}>{`-${t(NATURE_STAT_LABEL_KEYS[item.decreasedStat])}`}</Text>
                </>
              )}
            </View>
          </View>
          {isSelected ? <Ionicons name="checkmark-circle" size={metrics.icons.md} color={colors.categories.statsJudge} /> : null}
        </TouchableOpacity>
      );
    },
    [colors.categories.statsJudge, onSelectNature, selectedNatureId, styles, t]
  );

  const keyExtractor = useCallback((item: PokemonNatureInfo): string => item.id, []);
  const modalHeight = Math.round(windowHeight * MODAL_HEIGHT_RATIO);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        {/* English: External sibling backdrop scrim avoiding Android FlatList gesture interception */}
        {/* Español: Fondo oscurecido hermano externo que evita interceptar gestos del FlatList en Android */}
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')} />

        <View style={[styles.card, { height: modalHeight }]}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1} accessibilityRole="header">{t('statsJudge.calculator.natureLabel')}</Text>
            <TouchableOpacity style={styles.closeButton} activeOpacity={ROW_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')}>
              <Ionicons name="close" size={metrics.icons.md} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={metrics.icons.sm} color={colors.textMuted} />
            <TextInput style={styles.searchInput} value={query} onChangeText={setQuery} placeholder={t('common.search')} placeholderTextColor={colors.textSubtle} selectionColor={colors.primary} keyboardAppearance={keyboardAppearance} autoCorrect={false} />
            {query.length > 0 ? (
              <TouchableOpacity activeOpacity={ROW_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel={t('common.close')}>
                <Ionicons name="close-circle" size={metrics.icons.sm} color={colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>

          {filteredNatures.length === 0 ? <EmptyState fullScreen={false} iconName="search-outline" iconSize={metrics.icons.xl} title={t('common.noResults')} /> : <FlatList style={styles.list} contentContainerStyle={styles.listContent} data={filteredNatures} renderItem={renderItem} keyExtractor={keyExtractor} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} />}
        </View>
      </View>
    </Modal>
  );
};

// English: Memoized export keeping Nature selection transitions responsive
// Español: Exportación memoizada que mantiene ágiles las transiciones del selector de Naturaleza
export const NaturePickerModal = React.memo(NaturePickerModalComponent);
