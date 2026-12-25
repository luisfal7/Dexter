import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import {
  radii,
  spacing,
  typography,
  useThemedStyles,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';
import type { GenerationStarter } from '../types';

// English: Layout constants for generation card geometry and overlapping starter artwork
// Español: Constantes de diseño para la geometría de la tarjeta de generación y las ilustraciones superpuestas
const CARD_ACTIVE_OPACITY = 0.9;
const CARD_HEIGHT = 100;
const MIDDLE_STARTER_INDEX = 1;
const SIDE_STARTER_SIZE = 60;
const MIDDLE_STARTER_SIZE = 69;
const STARTER_OVERLAP_MARGIN = -15;
const MIDDLE_STARTER_Z_INDEX = 10;
const SIDE_STARTER_Z_INDEX = 0;

// English: Strictly typed props for the pure presentational GenerationCard component
// Español: Props estrictamente tipadas para el componente presentacional puro GenerationCard
export interface GenerationCardProps {
  name: string;
  region: string;
  starters: readonly GenerationStarter[];
  onPress: () => void;
  testID?: string;
}

// English: Builds reactive styles separating outer elevation from inner clipping for Android Fabric
// Español: Construye estilos reactivos separando la elevación externa del recorte interno para Android Fabric
const createGenerationCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      marginBottom: spacing.base,
      height: CARD_HEIGHT,
      ...shadows.md,
    },
    cardClip: {
      flex: 1,
      borderRadius: radii.lg,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      overflow: 'hidden',
    },
    cardContent: { justifyContent: 'center', alignItems: 'flex-start', flex: 1 },
    generationName: { ...typography.sectionTitle, color: colors.textPrimary, textAlign: 'left' },
    regionName: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs, textAlign: 'left' },
    startersContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  });

// English: Pure presentational card displaying a Pokémon generation, region, and starter trio via expo-image
// Español: Tarjeta presentacional pura que muestra una generación Pokémon, su región y el trío inicial con expo-image
const GenerationCardComponent: React.FC<GenerationCardProps> = ({
  name,
  region,
  starters,
  onPress,
  testID,
}) => {
  const styles = useThemedStyles(createGenerationCardStyles);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name} - ${region}`}
      testID={testID}
    >
      <View style={styles.cardClip}>
        <View style={styles.cardContent}>
          <Text style={styles.generationName} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.regionName} numberOfLines={1}>
            {region}
          </Text>
        </View>

        <View style={styles.startersContainer}>
          {starters.map((starter, index) => {
            const isMiddleStarter = index === MIDDLE_STARTER_INDEX;
            const artworkSize = isMiddleStarter
              ? MIDDLE_STARTER_SIZE
              : SIDE_STARTER_SIZE;

            return (
              <Image
                key={starter.id}
                source={{ uri: starter.imageUrl }}
                style={{
                  width: artworkSize,
                  height: artworkSize,
                  zIndex: isMiddleStarter
                    ? MIDDLE_STARTER_Z_INDEX
                    : SIDE_STARTER_Z_INDEX,
                  marginLeft: index === 0 ? spacing.none : STARTER_OVERLAP_MARGIN,
                }}
                contentFit="contain"
              />
            );
          })}
        </View>
      </View>
    </TouchableOpacity>
  );
};

// English: Memoized export preventing unnecessary starter artwork re-renders in lists
// Español: Exportación memoizada que evita re-renderizados innecesarios de las ilustraciones iniciales en listas
export const GenerationCard = React.memo(GenerationCardComponent);
