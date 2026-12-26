import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonCardPalette } from '../hooks';
import { createPokemonCardStyles } from './PokemonCard.styles';

// English: Touch feedback, ID zero-padding, long-press delay, and vertical gradient vector constants
// Español: Constantes de respuesta táctil, relleno del ID, retardo long-press y vector de gradiente vertical
const CARD_ACTIVE_OPACITY = 0.85;
const ID_PAD_LENGTH = 3;
const LONG_PRESS_DELAY_MS = 350;
const GRADIENT_START = { x: 0.5, y: 0 } as const;
const GRADIENT_END = { x: 0.5, y: 1 } as const;

// English: Strictly typed props for the minimalist 3D dual-gradient PokemonCard component
// Español: Props estrictamente tipadas para la tarjeta minimalista 3D con gradiente dual PokemonCard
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
  if (name.length === 0) return name;
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// English: Minimalist 3-layer collectible card with primary-color gradient, 3D pop-out artwork, and WCAG contrast
// Español: Tarjeta coleccionable minimalista de 3 capas con gradiente primario, artwork 3D sobresaliente y contraste WCAG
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
  const { isDark } = useTheme();
  const styles = useThemedStyles(createPokemonCardStyles);
  const palette = usePokemonCardPalette(id, isDark);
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
      style={[styles.cell, style]}
    >
      {/* English: Layer 2 — Android-safe outer shadow container paired with clipped dual-gradient body */}
      {/* Español: Capa 2 — Contenedor de sombra seguro en Android emparejado con cuerpo recortado en gradiente */}
      <View style={[styles.cardShadow, { backgroundColor: palette.bottomColor }]}>
        <View style={styles.cardClip}>
          <LinearGradient
            colors={[palette.topColor, palette.bottomColor]}
            start={GRADIENT_START}
            end={GRADIENT_END}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.depthOval} pointerEvents="none" />
          <Text
            style={[styles.nameText, { color: palette.nameTextColor }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {displayName}
          </Text>
        </View>
      </View>

      {/* English: Layer 3 — Official HD artwork breaking 24dp above the card top edge for 3D depth */}
      {/* Español: Capa 3 — Ilustración HD oficial sobresaliendo 24dp sobre el borde superior para volumen 3D */}
      <View style={styles.artworkLayer} pointerEvents="none">
        <Image
          source={{ uri: imageUrl }}
          recyclingKey={String(id)}
          cachePolicy="memory-disk"
          style={styles.artwork}
          contentFit="contain"
        />
      </View>

      {/* English: Protected #ID overlay above wide sprites maintaining independent top WCAG contrast */}
      {/* Español: Capa protegida del #ID sobre sprites anchos manteniendo contraste WCAG independiente arriba */}
      <View style={styles.idLayer} pointerEvents="none">
        <Text style={[styles.idText, { color: palette.idTextColor }]} numberOfLines={1}>
          {formattedId}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// English: Memoized export keeping 60fps FlatList scrolling smooth across 1,000+ Pokémon
// Español: Exportación memoizada que mantiene fluido el scroll de FlatList a 60fps en más de 1,000 Pokémon
export const PokemonCard = React.memo(PokemonCardComponent);
