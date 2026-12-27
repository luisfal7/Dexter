import React, { useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { TypeBadge } from '@/shared/components';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { useTopTierCardPalette } from '../hooks';
import type { TopTierPokemon, TopTierSortOrder, TopTierStatMetric } from '../types';
import {
  TOP_TIER_CARD_HEIGHT,
  TOP_TIER_ITEM_HEIGHT,
  TOP_TIER_ITEM_MARGIN_BOTTOM,
  TOP_TIER_POP_OUT_HEADROOM,
  TOP_TIER_ROW_STRIDE,
  createTopTierItemStyles,
} from './TopTierItem.styles';
import { TopTierRankMedal, type TopTierPodiumRank } from './TopTierRankMedal';

// English: Re-export deterministic row geometry constants privately for TopTierView O(1) layout
// Español: Re-exporta constantes deterministas de geometría de fila para el layout O(1) de TopTierView
export {
  TOP_TIER_POP_OUT_HEADROOM,
  TOP_TIER_CARD_HEIGHT,
  TOP_TIER_ITEM_HEIGHT,
  TOP_TIER_ITEM_MARGIN_BOTTOM,
  TOP_TIER_ROW_STRIDE,
};

// English: Touch feedback, long-press delay, badge limit, and diagonal gradient vector constants
// Español: Constantes de respuesta táctil, retardo long-press, límite de tipos y vector de gradiente diagonal
const CARD_ACTIVE_OPACITY = 0.85;
const LONG_PRESS_DELAY_MS = 350;
const MAX_VISIBLE_TYPES = 2;
const GRADIENT_START = { x: 0, y: 0 } as const;
const GRADIENT_END = { x: 1, y: 1 } as const;

// English: Literal i18n keys for the ultra-minimalist Zone 4 uppercase stat micro-label
// Español: Llaves literales de i18n para la micro-etiqueta en mayúsculas de la Zona 4
const SHORT_STAT_LABEL_KEYS: Readonly<Record<TopTierStatMetric, `topTier.shortLabels.${TopTierStatMetric}`>> = {
  total: 'topTier.shortLabels.total',
  hp: 'topTier.shortLabels.hp',
  attack: 'topTier.shortLabels.attack',
  defense: 'topTier.shortLabels.defense',
  spAtk: 'topTier.shortLabels.spAtk',
  spDef: 'topTier.shortLabels.spDef',
  speed: 'topTier.shortLabels.speed',
};

// English: Strictly typed props for the 3D dual-gradient TopTierItem ranking row
// Español: Props estrictamente tipadas para la fila de ranking 3D en gradiente dual TopTierItem
export interface TopTierItemProps {
  item: TopTierPokemon;
  rank: number;
  selectedMetric: TopTierStatMetric;
  statValue: number;
  sortOrder: TopTierSortOrder;
  onPress: (pokemon: TopTierPokemon) => void;
  onLongPress?: (pokemon: TopTierPokemon) => void;
  testID?: string;
}

// English: Checks whether the row qualifies for a #1-#3 podium vector medal (descending order only)
// Español: Verifica si la fila califica para medalla vectorial de podio #1-#3 (solo orden descendente)
const isPodiumRank = (rank: number, sortOrder: TopTierSortOrder): rank is TopTierPodiumRank => {
  return sortOrder === 'desc' && (rank === 1 || rank === 2 || rank === 3);
};

// English: 3-layer 3D horizontal ranking card with primary-color gradient, medals, and minimalist stat display
// Español: Tarjeta horizontal 3D de 3 capas con gradiente primario, medallas y estadística minimalista
const TopTierItemComponent: React.FC<TopTierItemProps> = ({
  item, rank, selectedMetric, statValue, sortOrder, onPress, onLongPress, testID,
}) => {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const styles = useThemedStyles(createTopTierItemStyles);
  const palette = useTopTierCardPalette(item.id, isDark);
  const shortStatLabel = t(SHORT_STAT_LABEL_KEYS[selectedMetric]);
  const visibleTypes = item.types.slice(0, MAX_VISIBLE_TYPES);

  // English: Stable press and long-press callbacks avoiding inline closures in FlatList renderItem
  // Español: Callbacks estables de toque y pulsación larga evitando closures inline en renderItem
  const handlePress = useCallback((): void => { onPress(item); }, [item, onPress]);
  const handleLongPress = useCallback((): void => { onLongPress?.(item); }, [item, onLongPress]);

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={handlePress}
      onLongPress={onLongPress ? handleLongPress : undefined}
      delayLongPress={LONG_PRESS_DELAY_MS}
      accessibilityRole="button"
      accessibilityLabel={`#${rank} ${item.displayName}, ${shortStatLabel} ${statValue}`}
      accessibilityHint={onLongPress ? t('quickPreview.longPressHint', { name: item.displayName }) : undefined}
      testID={testID}
      style={styles.cell}
    >
      {/* English: Layer 2 — Android-safe outer shadow shell paired with clipped diagonal gradient body */}
      {/* Español: Capa 2 — Sombra externa segura en Android emparejada con cuerpo recortado en gradiente */}
      <View style={[styles.cardShadow, { backgroundColor: palette.endColor }]}>
        <View style={styles.cardClip}>
          <LinearGradient colors={[palette.startColor, palette.endColor]} start={GRADIENT_START} end={GRADIENT_END} style={StyleSheet.absoluteFillObject} />

          <View style={styles.rankZone}>
            {isPodiumRank(rank, sortOrder) ? (
              <TopTierRankMedal rank={rank} />
            ) : (
              <Text style={[styles.rankText, { color: palette.rankTextColor }]} numberOfLines={1}>{`#${rank}`}</Text>
            )}
          </View>

          <View style={styles.artworkSpacer} />

          <View style={styles.identityZone}>
            <Text style={[styles.nameText, { color: palette.nameTextColor }]} numberOfLines={1} ellipsizeMode="tail">
              {item.displayName}
            </Text>
            {visibleTypes.length > 0 ? (
              <View style={styles.typesRow}>
                {visibleTypes.map((typeName) => (
                  <TypeBadge
                    key={typeName}
                    type={typeName}
                    label={t(`pokedex.types.${typeName}`, { defaultValue: typeName })}
                    variant="pill"
                    size="xs"
                    showIcon
                  />
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.statZone}>
            <Text style={[styles.statLabel, { color: palette.statLabelColor }]} numberOfLines={1}>{shortStatLabel}</Text>
            <Text style={[styles.statValue, { color: palette.statValueColor }]} numberOfLines={1}>{statValue}</Text>
          </View>
        </View>
      </View>

      {/* English: Layer 3 — Official HD artwork breaking 12dp above the card edge for 3D depth */}
      {/* Español: Capa 3 — Ilustración HD oficial sobresaliendo 12dp sobre el borde superior en 3D */}
      <View style={styles.artworkLayer} pointerEvents="none">
        <Image source={{ uri: item.imageUrl }} recyclingKey={String(item.id)} cachePolicy="memory-disk" style={styles.artwork} contentFit="contain" />
      </View>
    </TouchableOpacity>
  );
};

// English: Memoized export keeping 1,350+ row multi-stat ranking scrolls at 60fps
// Español: Exportación memoizada que mantiene el scroll del ranking multi-stat de +1,350 filas a 60fps
export const TopTierItem = React.memo(TopTierItemComponent);
