import React, { useCallback } from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { TypeBadge } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { FavoritePokemon } from '@/shared/types';
import { createFavoritePokemonCardStyles } from './FavoritePokemonCard.styles';

// English: Formatting and touch feedback constants for favorite cards
// Español: Constantes de formato y respuesta táctil para las tarjetas de favoritos
const ID_PAD_LENGTH = 3;
const CARD_ACTIVE_OPACITY = 0.8;
const REMOVE_ACTIVE_OPACITY = 0.7;
const LONG_PRESS_DELAY_MS = 350;

// English: Strictly typed props for the private FavoritePokemonCard subcomponent
// Español: Props estrictamente tipadas para el subcomponente privado FavoritePokemonCard
export interface FavoritePokemonCardProps {
  pokemon: FavoritePokemon;
  onPress: (pokemon: FavoritePokemon) => void;
  onLongPress?: (pokemon: FavoritePokemon) => void;
  onRemove: (pokemonId: number) => void;
  testID?: string;
}

// English: Formats a Pokémon name with an uppercase initial letter
// Español: Formatea el nombre de un Pokémon con la primera letra en mayúscula
const formatPokemonName = (name: string): string => {
  if (name.length === 0) return name;
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// English: Private favorite card using two sibling touchables so removal never triggers navigation
// Español: Tarjeta privada de favorito con dos touchables hermanos para que borrar nunca dispare navegación
const FavoritePokemonCardComponent: React.FC<FavoritePokemonCardProps> = ({
  pokemon,
  onPress,
  onLongPress,
  onRemove,
  testID,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createFavoritePokemonCardStyles);
  const formattedId = `#${String(pokemon.id).padStart(ID_PAD_LENGTH, '0')}`;
  const displayName = formatPokemonName(pokemon.name);

  // English: Navigates to detail view when the main card body is tapped
  // Español: Navega a la vista de detalle cuando se pulsa el cuerpo principal de la tarjeta
  const handlePress = useCallback((): void => { onPress(pokemon); }, [onPress, pokemon]);

  // English: Opens quick preview when the card body is long pressed without affecting removeButton
  // Español: Abre la vista rápida al mantener presionado el cuerpo de la tarjeta sin afectar a removeButton
  const handleLongPress = useCallback((): void => { onLongPress?.(pokemon); }, [onLongPress, pokemon]);

  // English: Removes this Pokémon from persisted favorites without propagating to cardBody
  // Español: Elimina este Pokémon de los favoritos persistidos sin propagar el toque a cardBody
  const handleRemove = useCallback((): void => { onRemove(pokemon.id); }, [onRemove, pokemon.id]);

  return (
    <View style={styles.card} testID={testID}>
      {/* English: Primary navigation touchable occupying the card body */}
      {/* Español: Touchable primario de navegación que ocupa el cuerpo de la tarjeta */}
      <TouchableOpacity
        activeOpacity={CARD_ACTIVE_OPACITY}
        onPress={handlePress}
        onLongPress={onLongPress ? handleLongPress : undefined}
        delayLongPress={LONG_PRESS_DELAY_MS}
        accessibilityRole="button"
        accessibilityLabel={`${displayName} ${formattedId}`}
        accessibilityHint={onLongPress ? t('quickPreview.longPressHint', { name: displayName }) : undefined}
        style={styles.cardBody}
      >
        <View style={styles.topRow}>
          <View style={styles.idBadge}>
            <Text style={styles.idText}>{formattedId}</Text>
          </View>
        </View>

        <View style={styles.artworkBackdrop}>
          <Image
            source={{ uri: pokemon.imageUrl }}
            recyclingKey={String(pokemon.id)}
            cachePolicy="memory-disk"
            style={styles.artwork}
            contentFit="contain"
          />
        </View>

        <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
          {displayName}
        </Text>

        {pokemon.totalStats !== null ? (
          <View style={styles.statsPill}>
            <Text style={styles.statsText}>
              {t('favorites.statsLabel', { total: pokemon.totalStats })}
            </Text>
          </View>
        ) : null}

        {pokemon.types.length > 0 ? (
          <View style={styles.typesRow}>
            {pokemon.types.map((typeName) => (
              <TypeBadge
                key={typeName}
                type={typeName}
                variant="icon"
                size="sm"
                accessibilityLabel={t(`pokedex.types.${typeName}`, { defaultValue: typeName })}
              />
            ))}
          </View>
        ) : null}
      </TouchableOpacity>

      {/* English: Independent sibling quick-remove button positioned above cardBody for Android hit-testing */}
      {/* Español: Botón hermano independiente de borrado rápido sobre cardBody para garantizar el toque en Android */}
      <TouchableOpacity
        activeOpacity={REMOVE_ACTIVE_OPACITY}
        onPress={handleRemove}
        hitSlop={metrics.hitSlop}
        accessibilityRole="button"
        accessibilityLabel={t('favorites.removeAction', { name: displayName })}
        style={styles.removeButton}
      >
        <Ionicons name="close-circle" size={metrics.icons.lg} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );
};

// English: Memoized export keeping grouped favorites grid responsive when deleting items
// Español: Exportación memoizada que mantiene ágil la cuadrícula agrupada de favoritos al eliminar ítems
export const FavoritePokemonCard = React.memo(FavoritePokemonCardComponent);
