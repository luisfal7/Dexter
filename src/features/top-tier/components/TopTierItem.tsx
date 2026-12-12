import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { TypeBadge } from '@/shared/components';
import {
  colors,
  metrics,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { TopTierPokemon } from '../types';

// English: Layout constants for Top Tier ranking cards
// Español: Constantes de diseño para las tarjetas de ranking Top Tier
const CARD_ACTIVE_OPACITY = 0.8;
const RANK_COLUMN_WIDTH = 44;
const ARTWORK_SIZE = 60;

// English: Strictly typed props for the pure presentational TopTierItem component
// Español: Props estrictamente tipadas para el componente presentacional puro TopTierItem
export interface TopTierItemProps {
  item: TopTierPokemon;
  rank: number;
  onPress: () => void;
  testID?: string;
}

// English: Formats a Pokémon name with an uppercase initial letter
// Español: Formatea el nombre de un Pokémon con la primera letra en mayúscula
const formatPokemonName = (name: string): string => {
  if (name.length === 0) {
    return name;
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// English: Pure presentational ranking row consuming flat camelCase TopTierPokemon data with expo-image
// Español: Fila presentacional pura de ranking que consume datos planos TopTierPokemon en camelCase con expo-image
const TopTierItemComponent: React.FC<TopTierItemProps> = ({
  item,
  rank,
  onPress,
  testID,
}) => {
  const { t } = useTranslation();
  const displayName = formatPokemonName(item.name);

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`#${rank} ${displayName}`}
      testID={testID}
      style={styles.container}
    >
      <View style={styles.rankContainer}>
        <Text style={styles.rankText}>#{rank}</Text>
      </View>

      <Image
        source={{ uri: item.imageUrl }}
        style={styles.artwork}
        contentFit="contain"
      />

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
              accessibilityLabel={t(`pokedex.types.${typeName}`, {
                defaultValue: typeName,
              })}
              style={styles.typeBadge}
            />
          ))}
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

// English: Memoized export keeping paginated ranking list scrolling smooth
// Español: Exportación memoizada que mantiene fluido el desplazamiento en listas paginadas de ranking
export const TopTierItem = React.memo(TopTierItemComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    marginHorizontal: metrics.screenHorizontalPadding,
    alignItems: 'center',
    ...shadows.md,
  },
  rankContainer: {
    width: RANK_COLUMN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    ...typography.cardTitle,
    color: colors.textMuted,
  },
  artwork: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    marginBottom: spacing.xxs,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsLabel: {
    ...typography.body,
    color: colors.textMuted,
    marginRight: spacing.xs,
  },
  statsValue: {
    ...typography.cardTitle,
    color: colors.primary,
  },
  typesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.xs,
  },
  typeBadge: {
    marginLeft: spacing.xs,
  },
});
