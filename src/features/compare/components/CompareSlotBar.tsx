import React from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { getPokemonTypeColor, metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ComparePokemonSlotState } from '../types';
import { createCompareSlotBarStyles } from './CompareSlotBar.styles';

// English: Touch feedback opacity and micro icon sizes for the persistent compare dock
// Español: Opacidad táctil y tamaños de micro-íconos para el dock persistente de comparativa
const BUTTON_ACTIVE_OPACITY = 0.75;
const REMOVE_ICON_SIZE = 12;
const SWAP_ICON_SIZE = 10;

// English: Strictly typed props for the private CompareSlotBar dock component
// Español: Props estrictamente tipadas para el componente privado de dock CompareSlotBar
export interface CompareSlotBarProps {
  slots: readonly ComparePokemonSlotState[];
  maxSlots: number;
  onAddPress: () => void;
  onReplaceSlot: (slotIndex: number) => void;
  onRemoveSlot: (pokemonId: number) => void;
}

// English: Capitalizes an ASCII fallback name without mutating localized or CJK display strings
// Español: Capitaliza un nombre ASCII de respaldo sin alterar cadenas localizadas ni caracteres CJK
const formatFallbackName = (rawName: string): string => {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) return '';
  const firstChar = trimmed.charAt(0);
  return firstChar >= 'a' && firstChar <= 'z' ? firstChar.toUpperCase() + trimmed.slice(1) : trimmed;
};

// English: Persistent top dock showing 2-5 selected Pokémon slots with 1-tap remove, tap-to-replace, and add CTA
// Español: Dock superior persistente con 2-5 slots de Pokémon con borrado en 1 toque, toque para reemplazar y botón añadir
const CompareSlotBarComponent: React.FC<CompareSlotBarProps> = ({
  slots, maxSlots, onAddPress, onReplaceSlot, onRemoveSlot,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createCompareSlotBarStyles);
  const isFull = slots.length >= maxSlots;

  return (
    <View style={styles.dockContainer}>
      <View style={styles.metaRow}>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{t('compare.slotsCount', { count: slots.length, max: maxSlots })}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.slotsContent}>
        {slots.map((slot) => {
          const displayName = slot.entry?.localizedName ?? formatFallbackName(slot.summary.name);
          const spriteUrl = slot.entry?.spriteUrl ?? slot.summary.imageUrl;
          const ringColor =
            slot.entry && slot.entry.types.length > 0
              ? getPokemonTypeColor(slot.entry.types[0], colors)
              : slot.isError
                ? colors.danger
                : colors.compare.slotBorder;

          return (
            <View key={slot.summary.id} style={styles.slotWrapper}>
              {/* English: Main slot touch target opening the picker in replace mode */}
              {/* Español: Área táctil principal del slot que abre el selector en modo reemplazo */}
              <TouchableOpacity
                style={[styles.slotBody, slot.isError && styles.slotBodyError]}
                activeOpacity={BUTTON_ACTIVE_OPACITY}
                onPress={() => onReplaceSlot(slot.slotIndex)}
                accessibilityRole="button"
                accessibilityLabel={displayName}
                accessibilityHint={t('compare.replaceSlotHint')}
              >
                <View style={[styles.avatarRing, { borderColor: ringColor }]}>
                  {slot.isLoading ? (
                    <ActivityIndicator size="small" color={colors.categories.compare} />
                  ) : (
                    <Image source={{ uri: spriteUrl }} recyclingKey={String(slot.summary.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.spriteImage} />
                  )}
                  <View style={styles.swapBadge}>
                    <Ionicons name={slot.isError ? 'alert' : 'swap-horizontal'} size={SWAP_ICON_SIZE} color={slot.isError ? colors.danger : colors.textMuted} />
                  </View>
                </View>

                <Text style={styles.slotName} numberOfLines={1} ellipsizeMode="tail">{displayName}</Text>
              </TouchableOpacity>

              {/* English: Sibling remove button mounted after slotBody with higher zIndex for clean Android taps */}
              {/* Español: Botón hermano de borrado montado tras slotBody con mayor zIndex para toques limpios en Android */}
              <TouchableOpacity
                style={styles.removeButton}
                activeOpacity={BUTTON_ACTIVE_OPACITY}
                hitSlop={metrics.hitSlop}
                onPress={() => onRemoveSlot(slot.summary.id)}
                accessibilityRole="button"
                accessibilityLabel={`${t('compare.removeSlotHint')}: ${displayName}`}
              >
                <Ionicons name="close" size={REMOVE_ICON_SIZE} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
          );
        })}

        {!isFull ? (
          <TouchableOpacity
            style={styles.addSlotButton}
            activeOpacity={BUTTON_ACTIVE_OPACITY}
            onPress={onAddPress}
            accessibilityRole="button"
            accessibilityLabel={t('compare.addSlot')}
          >
            <Ionicons name="add-circle-outline" size={metrics.icons.lg} color={colors.compare.winnerAccent} />
            <Text style={styles.addSlotLabel} numberOfLines={1}>{t('compare.addSlot')}</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      {isFull ? (
        <View style={styles.limitBanner}>
          <Ionicons name="information-circle-outline" size={metrics.icons.sm} color={colors.compare.winnerAccent} />
          <Text style={styles.limitBannerText} numberOfLines={2}>{t('compare.limitReached')}</Text>
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping dock updates lightweight while scrolling comparison cards
// Español: Exportación memoizada que mantiene ligeras las actualizaciones del dock al desplazar tarjetas
export const CompareSlotBar = React.memo(CompareSlotBarComponent);
