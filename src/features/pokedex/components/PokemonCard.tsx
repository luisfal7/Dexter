import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import {
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

// English: Layout and gesture constants for Pokédex grid cards
// Español: Constantes de diseño y gestos para las tarjetas de la cuadrícula de Pokédex
const CARD_ACTIVE_OPACITY = 0.8;
const CARD_GRID_FLEX = 0.48;
const POKEMON_ARTWORK_SIZE = 100;
const ID_PAD_LENGTH = 3;
const LONG_PRESS_DELAY_MS = 350;

// English: Strictly typed props for the pure presentational PokemonCard component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonCard
export interface PokemonCardProps {
  id: number;
  name: string;
  imageUrl: string;
  onPress: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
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

// English: Pure presentational card rendering an adapted Pokémon summary with expo-image
// Español: Tarjeta presentacional pura que renderiza un resumen adaptado de Pokémon usando expo-image
const PokemonCardComponent: React.FC<PokemonCardProps> = ({
  id,
  name,
  imageUrl,
  onPress,
  onLongPress,
  style,
  testID,
}) => {
  const { t } = useTranslation();
  const formattedId = `#${String(id).padStart(ID_PAD_LENGTH, '0')}`;
  const displayName = formatPokemonName(name);

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={LONG_PRESS_DELAY_MS}
      accessibilityRole="button"
      accessibilityLabel={`${displayName} ${formattedId}`}
      accessibilityHint={
        onLongPress
          ? t('quickPreview.longPressHint', { name: displayName })
          : undefined
      }
      testID={testID}
      style={[styles.container, style]}
    >
      <View style={styles.idBadge}>
        <Text style={styles.idText}>{formattedId}</Text>
      </View>

      <Image
        source={{ uri: imageUrl }}
        style={styles.artwork}
        contentFit="contain"
      />

      <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
        {displayName}
      </Text>
    </TouchableOpacity>
  );
};

// English: Memoized export to ensure smooth 60fps FlatList scrolling
// Español: Exportación memoizada para garantizar un desplazamiento fluido a 60fps en FlatList
export const PokemonCard = React.memo(PokemonCardComponent);

const styles = StyleSheet.create({
  container: {
    flex: CARD_GRID_FLEX,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.base,
    ...shadows.md,
  },
  idBadge: {
    alignSelf: 'flex-end',
    backgroundColor: colors.badgeSoftGreen,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
    borderRadius: radii.xs,
  },
  idText: {
    ...typography.micro,
    color: colors.secondary,
  },
  artwork: {
    width: POKEMON_ARTWORK_SIZE,
    height: POKEMON_ARTWORK_SIZE,
    marginVertical: spacing.xs,
  },
  name: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
});
