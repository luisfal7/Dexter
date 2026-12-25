import React, { type ComponentProps } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { TypeBadge } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ItemHeldByPokemon, ItemMachineInfo, ItemMoveDamageClass } from '../types';
import { createItemDetailExtrasStyles } from './ItemDetailExtras.styles';

// English: Active opacity and micro icon constants for TM category badges and Pokémon chips
// Español: Constantes de opacidad activa y micro-íconos para categorías MT y chips de Pokémon
const CHIP_ACTIVE_OPACITY = 0.72;
const CATEGORY_ICON_SIZE = 12;

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Semantic icons mapping TM/HM move damage classes to Dexter glyphs
// Español: Íconos semánticos que mapean las clases de daño de movimientos MT/MO a glifos de Dexter
const DAMAGE_CLASS_ICONS: Readonly<Record<ItemMoveDamageClass, MaterialIconName>> = {
  physical: 'sword',
  special: 'orbit',
  status: 'yin-yang',
};

// English: Strictly typed props for the private ItemDetailExtras component
// Español: Props estrictamente tipadas para el componente privado ItemDetailExtras
export interface ItemDetailExtrasProps {
  machineInfo: ItemMachineInfo | null;
  heldByPokemon: readonly ItemHeldByPokemon[];
  onSelectPokemon: (pokemon: ItemHeldByPokemon) => void;
}

// English: Formats a nullable move stat cleanly using the localized em-dash fallback
// Español: Formatea una métrica anulable de movimiento usando el respaldo localizado
const formatMetric = (value: number | null, notAvailable: string): string =>
  value !== null ? String(value) : notAvailable;

// English: Conditional TM/HM taught move block and navigable wild held-by Pokémon section
// Español: Bloque condicional de movimiento enseñado por MT/MO y sección navegable de Pokémon portadores salvajes
const ItemDetailExtrasComponent: React.FC<ItemDetailExtrasProps> = ({
  machineInfo, heldByPokemon, onSelectPokemon,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createItemDetailExtrasStyles);
  const notAvailable = t('pokemonDetail.moves.metrics.notAvailable');

  if (!machineInfo && heldByPokemon.length === 0) {
    return null;
  }

  const machineMetrics = machineInfo
    ? [
        { key: 'power', label: t('pokemonDetail.moves.metrics.power'), value: machineInfo.power },
        { key: 'accuracy', label: t('pokemonDetail.moves.metrics.accuracy'), value: machineInfo.accuracy },
        { key: 'pp', label: t('pokemonDetail.moves.metrics.pp'), value: machineInfo.pp },
      ]
    : [];

  return (
    <View style={styles.wrapper}>
      {machineInfo ? (
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>{t('items.detail.tmSectionTitle')}</Text>
          <View style={styles.machineCard}>
            <View style={styles.machineHeader}>
              <Text style={styles.teachesLabel}>{t('items.detail.teachesMove')}</Text>
              <Text style={styles.moveName} numberOfLines={2}>{machineInfo.moveName}</Text>
            </View>

            <View style={styles.badgesRow}>
              {machineInfo.type ? (
                <TypeBadge
                  type={machineInfo.type}
                  label={t(`pokedex.types.${machineInfo.type}`, { defaultValue: machineInfo.type })}
                  variant="pill"
                  size="sm"
                />
              ) : null}

              {machineInfo.damageClass ? (
                <View style={[styles.categoryBadge, { backgroundColor: colors.moveCategories[machineInfo.damageClass] }]}>
                  <MaterialCommunityIcons
                    name={DAMAGE_CLASS_ICONS[machineInfo.damageClass]}
                    size={CATEGORY_ICON_SIZE}
                    color={colors.textInverse}
                  />
                  <Text style={styles.categoryBadgeText} numberOfLines={1}>
                    {t(`pokemonDetail.moves.categories.${machineInfo.damageClass}`)}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.metricsRow}>
              {machineMetrics.map((metric, index) => (
                <React.Fragment key={metric.key}>
                  {index > 0 ? <View style={styles.metricDivider} /> : null}
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel} numberOfLines={1}>{metric.label}</Text>
                    <Text style={[styles.metricValue, metric.value === null && styles.metricValueMuted]} numberOfLines={1}>
                      {formatMetric(metric.value, notAvailable)}
                    </Text>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </View>
        </View>
      ) : null}

      {heldByPokemon.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>{t('items.detail.heldByTitle')}</Text>
          <Text style={styles.sectionHint}>{t('items.detail.heldByTapHint')}</Text>
          <View style={styles.pokemonGrid}>
            {heldByPokemon.map((entry) => {
              const rarityLabel = t('items.detail.heldByRarity', { rarity: entry.maxRarity });
              return (
                <TouchableOpacity
                  key={entry.pokemonId}
                  style={styles.pokemonChip}
                  activeOpacity={CHIP_ACTIVE_OPACITY}
                  onPress={() => onSelectPokemon(entry)}
                  accessibilityRole="button"
                  accessibilityLabel={`${entry.name}, ${rarityLabel}`}
                  accessibilityHint={t('items.detail.heldByTapHint')}
                >
                  <Image source={{ uri: entry.spriteUrl }} recyclingKey={String(entry.pokemonId)} cachePolicy="memory-disk" contentFit="contain" style={styles.pokemonSprite} />
                  <Text style={styles.pokemonName} numberOfLines={1}>{entry.name}</Text>
                  <View style={styles.rarityPill}>
                    <Text style={styles.rarityText} numberOfLines={1}>{rarityLabel}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={metrics.icons.xs} color={colors.textSubtle} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping ItemDetailCard extra blocks lightweight
// Español: Exportación memoizada que mantiene ligeros los bloques extra de ItemDetailCard
export const ItemDetailExtras = React.memo(ItemDetailExtrasComponent);
