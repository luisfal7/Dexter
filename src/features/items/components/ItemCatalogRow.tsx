import React, { useCallback, useState, type ComponentProps } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ItemCatalogEntry, ItemCategoryBucket } from '../types';
import { ITEM_ROW_STRIDE, styles } from './ItemCatalogRow.styles';

// English: Active touch opacity constant for flat catalog rows
// Español: Constante de opacidad táctil activa para filas planas del catálogo
const ROW_ACTIVE_OPACITY = 0.72;

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Strictly typed literal i18n keys for item category badges
// Español: Llaves literales estrictamente tipadas de i18n para insignias de categoría de objetos
const CATEGORY_LABEL_KEYS = {
  berries: 'items.categories.berries',
  pokeballs: 'items.categories.pokeballs',
  heldBattle: 'items.categories.heldBattle',
  evolution: 'items.categories.evolution',
  medicine: 'items.categories.medicine',
  machines: 'items.categories.machines',
  other: 'items.categories.other',
} as const;

// English: Semantic fallback icons displayed cleanly when an item lacks a sprite or fails to load
// Español: Íconos semánticos de respaldo mostrados limpiamente cuando un objeto no tiene sprite o falla al cargar
const CATEGORY_FALLBACK_ICONS: Readonly<Record<ItemCategoryBucket, MaterialIconName>> = {
  berries: 'fruit-cherries',
  pokeballs: 'pokeball',
  heldBattle: 'shield-sword',
  evolution: 'crystal-ball',
  medicine: 'pill',
  machines: 'disc',
  other: 'bag-personal',
};

// English: Strictly typed props for the private memoized ItemCatalogRow component
// Español: Props estrictamente tipadas para el componente privado memoizado ItemCatalogRow
export interface ItemCatalogRowProps {
  item: ItemCatalogEntry;
  onPress?: (item: ItemCatalogEntry) => void;
}

// English: Flat fixed-height catalog row with expo-image caching, vector fallback, category badge, and price/kind info
// Español: Fila plana de altura fija con caché expo-image, respaldo vectorial, insignia de categoría y precio/etiqueta
const ItemCatalogRowComponent: React.FC<ItemCatalogRowProps> = ({ item, onPress }) => {
  const { t } = useTranslation();
  const [failedSpriteUrl, setFailedSpriteUrl] = useState<string | null>(null);

  const categoryColor = colors.itemCategories[item.categoryBucket];
  const categoryLabel = t(CATEGORY_LABEL_KEYS[item.categoryBucket]);
  const priceLabel =
    item.cost > 0 ? t('items.priceFormat', { cost: item.cost.toLocaleString() }) : t('items.notForSale');
  const kindTagLabel = item.isBerry ? t('items.berryTag') : item.isMachine ? t('items.machineTag') : null;

  // English: Emits the tapped item entry without inline closures in FlatList.renderItem
  // Español: Emite el objeto pulsado sin closures inline en FlatList.renderItem
  const handlePress = useCallback((): void => {
    onPress?.(item);
  }, [item, onPress]);

  // English: Records the failed URL so recycled rows immediately show the clean vector fallback
  // Español: Registra la URL fallida para que las filas recicladas muestren de inmediato el respaldo vectorial
  const handleImageError = useCallback((): void => {
    setFailedSpriteUrl(item.spriteUrl);
  }, [item.spriteUrl]);

  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={ROW_ACTIVE_OPACITY}
      onPress={handlePress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${item.name}, ${categoryLabel}, ${priceLabel}`}
    >
      <View style={styles.leftGroup}>
        <View style={styles.spriteBox}>
          {item.spriteUrl !== null && failedSpriteUrl !== item.spriteUrl ? (
            <Image
              source={{ uri: item.spriteUrl }}
              recyclingKey={String(item.id)}
              cachePolicy="memory-disk"
              contentFit="contain"
              style={styles.spriteImage}
              onError={handleImageError}
            />
          ) : (
            <MaterialCommunityIcons name={CATEGORY_FALLBACK_ICONS[item.categoryBucket]} size={metrics.icons.lg} color={categoryColor} />
          )}
        </View>

        <View style={styles.infoColumn}>
          <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">{item.name}</Text>
          <View style={[styles.categoryPill, { backgroundColor: categoryColor }]}>
            <Text style={styles.categoryPillText} numberOfLines={1}>{categoryLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.rightColumn}>
        {kindTagLabel ? (
          <View style={[styles.kindTag, { borderColor: categoryColor }]}>
            <Text style={[styles.kindTagText, { color: categoryColor }]} numberOfLines={1}>{kindTagLabel}</Text>
          </View>
        ) : null}

        <Text style={item.cost > 0 ? styles.priceText : styles.notForSaleText} numberOfLines={1}>
          {priceLabel}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// English: Re-exported row stride constant and memoized row keeping FlatList virtualization O(1)
// Español: Constante de paso re-exportada y fila memoizada que mantienen la virtualización O(1)
export { ITEM_ROW_STRIDE };
export const ItemCatalogRow = React.memo(ItemCatalogRowComponent);
