import React, { useCallback } from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { TypeBadge } from '@/shared/components';
import { useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { TopTierPokemon } from '../types';
import {
  TOP_TIER_ITEM_HEIGHT,
  TOP_TIER_ITEM_MARGIN_BOTTOM,
  TOP_TIER_ROW_STRIDE,
  createTopTierItemStyles,
} from './TopTierItem.styles';

// English: Re-export deterministic row geometry constants privately for TopTierView O(1) layout
// Español: Re-exporta constantes deterministas de geometría de fila de forma privada para el layout O(1) de TopTierView
export {
  TOP_TIER_ITEM_HEIGHT,
  TOP_TIER_ITEM_MARGIN_BOTTOM,
  TOP_TIER_ROW_STRIDE,
};

// English: Touch feedback and long-press gesture constants for Top Tier ranking rows
// Español: Constantes de respuesta táctil y gesto long-press para filas del ranking Top Tier
const CARD_ACTIVE_OPACITY = 0.8;
const LONG_PRESS_DELAY_MS = 350;

// English: Strictly typed props for the pure presentational TopTierItem component
// Español: Props estrictamente tipadas para el componente presentacional puro TopTierItem
export interface TopTierItemProps {
  item: TopTierPokemon;
  rank: number;
  onPress: (pokemon: TopTierPokemon) => void;
  onLongPress?: (pokemon: TopTierPokemon) => void;
  testID?: string;
}

// English: Formats a Pokémon name with an uppercase initial letter
// Español: Formatea el nombre de un Pokémon con la primera letra en mayúscula
const formatPokemonName = (name: string): string => {
  if (name.length === 0) return name;
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// English: Pure fixed-height ranking row with expo-image recyclingKey and stable press/long-press callbacks
// Español: Fila pura de ranking con altura fija, recyclingKey en expo-image y callbacks estables de toque y long-press
const TopTierItemComponent: React.FC<TopTierItemProps> = ({
  item,
  rank,
  onPress,
  onLongPress,
  testID,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createTopTierItemStyles);
  const displayName = formatPokemonName(item.name);

  // English: Invokes parent selection handler without requiring inline closures in renderItem
  // Español: Invoca el manejador de selección del padre sin requerir closures inline en renderItem
  const handlePress = useCallback((): void => { onPress(item); }, [item, onPress]);

  // English: Invokes parent quick-preview handler without breaking React.memo in renderItem
  // Español: Invoca el manejador de vista rápida del padre sin romper React.memo en renderItem
  const handleLongPress = useCallback((): void => { onLongPress?.(item); }, [item, onLongPress]);

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={handlePress}
      onLongPress={onLongPress ? handleLongPress : undefined}
      delayLongPress={LONG_PRESS_DELAY_MS}
      accessibilityRole="button"
      accessibilityLabel={`#${rank} ${displayName}`}
      accessibilityHint={onLongPress ? t('quickPreview.longPressHint', { name: displayName }) : undefined}
      testID={testID}
      style={styles.container}
    >
      <View style={styles.rankContainer}>
        <Text style={styles.rankText}>#{rank}</Text>
      </View>

      <View style={styles.artworkBackdrop}>
        <Image
          source={{ uri: item.imageUrl }}
          recyclingKey={String(item.id)}
          cachePolicy="memory-disk"
          style={styles.artwork}
          contentFit="contain"
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {displayName}
        </Text>

        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>{t('topTier.totalStats')}</Text>
          <Text style={styles.statsValue}>{item.totalStats}</Text>
        </View>
      </View>

      {item.types.length > 0 ? (
        <View style={styles.typesContainer}>
          {item.types.map((typeName) => (
            <TypeBadge
              key={typeName}
              type={typeName}
              variant="icon"
              size="sm"
              accessibilityLabel={t(`pokedex.types.${typeName}`, { defaultValue: typeName })}
              style={styles.typeBadge}
            />
          ))}
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

// English: Memoized export keeping 1,300+ row ranking scrolls at 60fps
// Español: Exportación memoizada que mantiene el scroll de más de 1,300 filas a 60fps
export const TopTierItem = React.memo(TopTierItemComponent);
