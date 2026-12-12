import React from 'react';
import { View, Text, TouchableOpacity, type StyleProp } from 'react-native';
import { Image, type ImageStyle } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { TypeBadge } from '@/shared/components';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonTypeName } from '@/shared/types';
import { styles } from './PokemonHeader.styles';

// English: Animated expo-image component preserving disk/memory caching with Reanimated styles
// Español: Componente animado de expo-image que preserva caché en disco/memoria con estilos de Reanimated
const AnimatedExpoImage = Animated.createAnimatedComponent(Image);

// English: Interaction opacity and Pokédex number padding constants
// Español: Constantes de opacidad de interacción y relleno de número de Pokédex
const ACTION_ACTIVE_OPACITY = 0.7;
const POKEDEX_ID_PAD_LENGTH = 3;

// English: Strictly typed props for the pure presentational PokemonHeader component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonHeader
export interface PokemonHeaderProps {
  id: number;
  name: string;
  artworkUrl: string;
  shinyArtworkUrl: string;
  types: readonly PokemonTypeName[];
  isShiny: boolean;
  onToggleShiny: () => void;
  onBackPressed: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  imageStyle?: StyleProp<AnimatedStyle<ImageStyle>>;
}

// English: Formats a Pokémon name with an uppercase initial letter
// Español: Formatea el nombre de un Pokémon con la primera letra en mayúscula
const formatDisplayName = (name: string): string => {
  if (name.length === 0) {
    return name;
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// English: Pure presentational detail hero header consuming flat adapted artwork URLs and types
// Español: Cabecera principal presentacional pura que consume URLs de ilustraciones y tipos ya adaptados
const PokemonHeaderComponent: React.FC<PokemonHeaderProps> = ({
  id,
  name,
  artworkUrl,
  shinyArtworkUrl,
  types,
  isShiny,
  onToggleShiny,
  onBackPressed,
  isFavorite,
  onToggleFavorite,
  imageStyle,
}) => {
  const { t } = useTranslation();
  const formattedId = `#${String(id).padStart(POKEDEX_ID_PAD_LENGTH, '0')}`;
  const activeArtworkUrl = isShiny ? shinyArtworkUrl : artworkUrl;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.header}>
        <View style={styles.topNav}>
          <TouchableOpacity
            onPress={onBackPressed}
            activeOpacity={ACTION_ACTIVE_OPACITY}
            hitSlop={metrics.hitSlop}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
          >
            <Ionicons
              name="arrow-back"
              size={metrics.icons.xl}
              color={colors.textInverse}
            />
          </TouchableOpacity>

          <View style={styles.rightNav}>
            <TouchableOpacity
              style={styles.shinyButton}
              onPress={onToggleShiny}
              activeOpacity={ACTION_ACTIVE_OPACITY}
              hitSlop={metrics.hitSlop}
              accessibilityRole="button"
              accessibilityLabel={t('pokemonDetail.actions.toggleShiny')}
            >
              <Ionicons
                name={isShiny ? 'sunny' : 'sunny-outline'}
                size={metrics.icons.lg}
                color={isShiny ? colors.shinyGold : colors.textInverse}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onToggleFavorite}
              activeOpacity={ACTION_ACTIVE_OPACITY}
              hitSlop={metrics.hitSlop}
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite
                  ? t('pokemonDetail.actions.removeFavorite')
                  : t('pokemonDetail.actions.addFavorite')
              }
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={metrics.icons.xl}
                color={colors.textInverse}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.headerContent}>
          <View style={styles.identityGroup}>
            <Text style={styles.name} numberOfLines={1}>
              {formatDisplayName(name)}
            </Text>
            <View style={styles.badges}>
              {types.map((typeName) => (
                <TypeBadge
                  key={typeName}
                  type={typeName}
                  label={t(`pokedex.types.${typeName}`, {
                    defaultValue: formatDisplayName(typeName),
                  })}
                  variant="translucent"
                  size="sm"
                  style={styles.typeBadge}
                />
              ))}
            </View>
          </View>

          <Text style={styles.idText}>{formattedId}</Text>
        </View>

        <View style={styles.pokeballDecoration} pointerEvents="none" />
      </SafeAreaView>

      {/* English: Floating animated official artwork */}
      {/* Español: Ilustración oficial flotante animada */}
      {activeArtworkUrl.length > 0 ? (
        <View style={styles.imageContainer} pointerEvents="none">
          <AnimatedExpoImage
            source={{ uri: activeArtworkUrl }}
            style={[styles.image, imageStyle]}
            contentFit="contain"
          />
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping animated header updates lightweight
// Español: Exportación memoizada que mantiene ligeras las actualizaciones de la cabecera animada
export const PokemonHeader = React.memo(PokemonHeaderComponent);
