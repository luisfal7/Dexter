import React, { useCallback, useState, type ComponentProps } from 'react';
import { ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { EmptyState, LoadingState } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type {
  ItemAttributeKey,
  ItemCatalogEntry,
  ItemCategoryBucket,
  ItemDetail,
  ItemHeldByPokemon,
} from '../types';
import { BerryProfileSection } from './BerryProfileSection';
import { createItemDetailCardStyles } from './ItemDetailCard.styles';
import { ItemDetailExtras } from './ItemDetailExtras';

// English: Layout ratio and touch feedback opacity constants for ItemDetailCard
// Español: Proporción de altura máxima y opacidad táctil para ItemDetailCard
const CARD_MAX_HEIGHT_RATIO = 0.84;
const BUTTON_ACTIVE_OPACITY = 0.75;

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Strictly typed literal i18n keys for item categories and all 8 canonical attributes
// Español: Llaves literales estrictamente tipadas de i18n para categorías y los 8 atributos canónicos
const CATEGORY_LABEL_KEYS = {
  berries: 'items.categories.berries',
  pokeballs: 'items.categories.pokeballs',
  heldBattle: 'items.categories.heldBattle',
  evolution: 'items.categories.evolution',
  medicine: 'items.categories.medicine',
  machines: 'items.categories.machines',
  other: 'items.categories.other',
} as const;

const ATTRIBUTE_LABEL_KEYS: Readonly<Record<ItemAttributeKey, `items.attributes.${ItemAttributeKey}`>> = {
  countable: 'items.attributes.countable',
  consumable: 'items.attributes.consumable',
  usableOverworld: 'items.attributes.usableOverworld',
  usableInBattle: 'items.attributes.usableInBattle',
  holdable: 'items.attributes.holdable',
  holdablePassive: 'items.attributes.holdablePassive',
  holdableActive: 'items.attributes.holdableActive',
  underground: 'items.attributes.underground',
};

const CATEGORY_FALLBACK_ICONS: Readonly<Record<ItemCategoryBucket, MaterialIconName>> = {
  berries: 'fruit-cherries', pokeballs: 'pokeball', heldBattle: 'shield-sword',
  evolution: 'crystal-ball', medicine: 'pill', machines: 'disc', other: 'bag-personal',
};

// English: Strictly typed props for the private presentational ItemDetailCard component
// Español: Props estrictamente tipadas para el componente presentacional privado ItemDetailCard
export interface ItemDetailCardProps {
  item: ItemCatalogEntry;
  detail: ItemDetail | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectPokemon: (pokemon: ItemHeldByPokemon) => void;
  onClose: () => void;
  testID?: string;
}

// English: Presentational Item Detail Card rendering thematic header at 0ms plus lazy description, attributes, TM, and held-by
// Español: Tarjeta presentacional Item Detail Card con cabecera a 0ms y detalle diferido de descripción, atributos, MT y portadores
const ItemDetailCardComponent: React.FC<ItemDetailCardProps> = ({
  item, detail, isLoading, isError, onRetry, onSelectPokemon, onClose, testID,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createItemDetailCardStyles);
  const { height: windowHeight } = useWindowDimensions();
  const [failedSpriteUrl, setFailedSpriteUrl] = useState<string | null>(null);

  const maxCardHeight = Math.round(windowHeight * CARD_MAX_HEIGHT_RATIO);
  const categoryColor = colors.itemCategories[item.categoryBucket];
  const preserveMachineHeader =
    detail !== null && detail.machineInfo === null && item.isMachine && item.machineMoveType !== null;
  const displayName = preserveMachineHeader ? item.name : (detail?.name ?? item.name);
  const activeSpriteUrl = preserveMachineHeader ? item.spriteUrl : (detail?.spriteUrl ?? item.spriteUrl);
  const effectiveCost = detail && detail.cost > 0 ? detail.cost : item.cost;
  const priceLabel =
    effectiveCost > 0 ? t('items.priceFormat', { cost: effectiveCost.toLocaleString() }) : t('items.notForSale');
  const descriptionText =
    detail && detail.description.trim().length > 0 ? detail.description : t('items.detail.noDescription');

  // English: Records a failed sprite URL to display the clean category icon fallback immediately
  // Español: Registra una URL de sprite fallida para mostrar el respaldo vectorial de categoría de inmediato
  const handleSpriteError = useCallback((): void => { setFailedSpriteUrl(activeSpriteUrl); }, [activeSpriteUrl]);

  return (
    <View style={[styles.card, { maxHeight: maxCardHeight }]} testID={testID}>
      <View style={[styles.header, { backgroundColor: categoryColor }]}>
        <View style={styles.pokeballDecoration} pointerEvents="none" />
        <View style={styles.headerRow}>
          <View style={styles.spriteMedallion}>
            {activeSpriteUrl !== null && failedSpriteUrl !== activeSpriteUrl ? (
              <Image source={{ uri: activeSpriteUrl }} recyclingKey={`${item.id}-${activeSpriteUrl}`} cachePolicy="memory-disk" contentFit="contain" style={styles.spriteImage} onError={handleSpriteError} />
            ) : (
              <MaterialCommunityIcons name={CATEGORY_FALLBACK_ICONS[item.categoryBucket]} size={metrics.icons.xl} color={colors.textInverse} />
            )}
          </View>
          <View style={styles.headerTextGroup}>
            <Text style={styles.title} numberOfLines={2} accessibilityRole="header">{displayName}</Text>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryPillText} numberOfLines={1}>{t(CATEGORY_LABEL_KEYS[item.categoryBucket])}</Text>
            </View>
          </View>
          <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onClose} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityLabel={t('common.close')} style={styles.closeButton}>
            <Ionicons name="close" size={metrics.icons.md} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
        {isLoading && !detail ? (
          <LoadingState fullScreen={false} message={t('common.loading')} color={categoryColor} />
        ) : isError && !detail ? (
          <EmptyState
            fullScreen={false} iconName="alert-circle-outline" iconSize={metrics.icons.xl} title={t('items.detail.loadError')}
            action={
              <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onRetry} accessibilityRole="button" accessibilityLabel={t('common.retry')} style={[styles.retryButton, { backgroundColor: categoryColor }]}>
                <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
              </TouchableOpacity>
            }
          />
        ) : detail ? (
          <>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>{t('items.detail.price')}</Text>
              <Text style={[styles.priceValue, effectiveCost <= 0 && styles.priceValueMuted]} numberOfLines={1}>{priceLabel}</Text>
            </View>
            <Text style={styles.description}>{descriptionText}</Text>
            {detail.effectText && detail.effectText.trim().length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>{t('items.detail.effectTitle')}</Text>
                <View style={styles.effectBox}><Text style={styles.effectText}>{detail.effectText}</Text></View>
              </View>
            ) : null}
            {detail.attributes.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>{t('items.detail.attributesTitle')}</Text>
                <View style={styles.attributesGrid}>
                  {detail.attributes.map((attr) => (
                    <View key={attr} style={styles.attributeChip}>
                      <Text style={styles.attributeText} numberOfLines={1}>{t(ATTRIBUTE_LABEL_KEYS[attr])}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
            {detail.berryProfile ? <BerryProfileSection profile={detail.berryProfile} /> : null}
            <ItemDetailExtras machineInfo={detail.machineInfo} heldByPokemon={detail.heldByPokemon} onSelectPokemon={onSelectPokemon} />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
};

// English: Memoized export keeping ItemDetailModal transitions lightweight
// Español: Exportación memoizada que mantiene ligeras las transiciones de ItemDetailModal
export const ItemDetailCard = React.memo(ItemDetailCardComponent);
