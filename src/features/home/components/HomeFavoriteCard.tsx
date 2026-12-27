import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { formatPokemonFormName } from '@/shared/api';
import { TypeBadge } from '@/shared/components';
import { getTypeCardContrastTone, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { FavoritePokemon } from '@/shared/types';
import { createHomeFavoriteCardStyles } from './HomeFavoriteCard.styles';

// English: Touch feedback, long-press delay, ID padding, heart icon size, and badge cap constants
// Español: Constantes de respuesta táctil, retardo long-press, relleno de ID, icono de corazón y límite de badges
const CARD_ACTIVE_OPACITY = 0.85;
const LONG_PRESS_DELAY_MS = 350;
const ID_PAD_LENGTH = 4;
const HEART_ICON_SIZE = 13;
const MAX_VISIBLE_TYPES = 2;

// English: Strictly typed props for the private HomeFavoriteCard carousel card
// Español: Props estrictamente tipadas para la tarjeta privada de carrusel HomeFavoriteCard
export interface HomeFavoriteCardProps {
  pokemon: FavoritePokemon;
  onPress: (pokemon: FavoritePokemon) => void;
  onLongPress: (pokemon: FavoritePokemon) => void;
}

// English: Capitalizes the initial ASCII letter while preserving localized Pokémon names
// Español: Capitaliza la primera letra ASCII preservando nombres localizados de Pokémon
const formatDisplayName = (name: string): string => {
  if (name.length === 0) return name;
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// English: Type-colored vertical favorite card with deterministic WCAG contrast and Android-safe clipping
// Español: Tarjeta vertical coloreada por tipo con contraste WCAG determinista y recorte seguro en Android
const HomeFavoriteCardComponent: React.FC<HomeFavoriteCardProps> = ({
  pokemon,
  onPress,
  onLongPress,
}) => {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createHomeFavoriteCardStyles);

  const primaryType = pokemon.types[0];
  const hasTypes = primaryType !== undefined;
  const cardBg = hasTypes ? colors.typeCardSurfaces[primaryType] : colors.surface;
  const contrastTone = hasTypes
    ? getTypeCardContrastTone(primaryType, isDark)
    : isDark ? 'light' : 'dark';
  const useDarkText = contrastTone === 'dark';

  const idColor = !hasTypes
    ? colors.textMuted
    : useDarkText
      ? colors.typeCardContrast.darkIdText
      : colors.typeCardContrast.lightIdText;
  const nameColor = !hasTypes
    ? colors.textPrimary
    : useDarkText
      ? colors.typeCardContrast.darkText
      : colors.typeCardContrast.lightText;
  const heartCircleBg = !hasTypes
    ? colors.surfaceSubtle
    : useDarkText
      ? colors.typeCardContrast.heartBadgeOnLight
      : colors.typeCardContrast.heartBadgeOnDark;
  const badgeBackgroundOverride = useDarkText
    ? { backgroundColor: colors.typeCardContrast.darkBadgeBg }
    : undefined;
  const badgeTextColor = useDarkText
    ? colors.typeCardContrast.darkText
    : colors.typeCardContrast.lightText;

  const formattedId = `#${String(pokemon.id).padStart(ID_PAD_LENGTH, '0')}`;
  const displayName = formatPokemonFormName(pokemon.name);
  const visibleTypes = pokemon.types.slice(0, MAX_VISIBLE_TYPES);

  const handlePress = useCallback((): void => { onPress(pokemon); }, [onPress, pokemon]);
  const handleLongPress = useCallback((): void => { onLongPress(pokemon); }, [onLongPress, pokemon]);

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={handlePress}
      onLongPress={handleLongPress}
      delayLongPress={LONG_PRESS_DELAY_MS}
      accessibilityRole="button"
      accessibilityLabel={`${displayName} ${formattedId}`}
      accessibilityHint={t('quickPreview.longPressHint', { name: displayName })}
      style={[styles.cardShadow, { backgroundColor: cardBg }]}
    >
      {/* English: Inner clipped surface isolates overflow hidden from Android outer shadow outline */}
      {/* Español: Superficie interna recortada que aísla overflow hidden del contorno de sombra en Android */}
      <View style={[styles.cardClip, { backgroundColor: cardBg }, !hasTypes && styles.fallbackBorder]}>
        <View style={styles.topRow}>
          <Text style={[styles.idText, { color: idColor }]} numberOfLines={1}>
            {formattedId}
          </Text>
          <View style={[styles.heartCircle, { backgroundColor: heartCircleBg }]} pointerEvents="none">
            <Ionicons name="heart" size={HEART_ICON_SIZE} color={colors.danger} />
          </View>
        </View>

        <View style={styles.artworkWrapper}>
          <Image
            source={{ uri: pokemon.imageUrl }}
            recyclingKey={String(pokemon.id)}
            cachePolicy="memory-disk"
            contentFit="contain"
            style={styles.artwork}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.nameText, { color: nameColor }]} numberOfLines={1} ellipsizeMode="tail">
            {displayName}
          </Text>

          {visibleTypes.length > 0 ? (
            <View style={styles.badgesRow}>
              {visibleTypes.map((typeName) => (
                <TypeBadge
                  key={typeName}
                  type={typeName}
                  label={t(`pokedex.types.${typeName}`, { defaultValue: formatDisplayName(typeName) })}
                  variant="translucent"
                  size="xs"
                  showIcon={false}
                  textColor={badgeTextColor}
                  style={badgeBackgroundOverride}
                />
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
};

// English: Memoized export keeping horizontal carousel scrolls smooth at 60fps
// Español: Exportación memoizada que mantiene fluido el desplazamiento horizontal del carrusel a 60fps
export const HomeFavoriteCard = React.memo(HomeFavoriteCardComponent);
