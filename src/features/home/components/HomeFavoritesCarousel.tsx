import React, { useCallback } from 'react';
import { FlatList, Text, TouchableOpacity, View, type ListRenderItemInfo } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { FavoritePokemon } from '@/shared/types';
import { HomeFavoriteCard } from './HomeFavoriteCard';
import { HOME_FAVORITE_CARD_STRIDE } from './HomeFavoriteCard.styles';
import { createHomeFavoritesCarouselStyles } from './HomeFavoritesCarousel.styles';

// English: Touch feedback opacity and virtualization batching constants for the horizontal favorites carousel
// Español: Opacidad táctil y constantes de virtualización para el carrusel horizontal de favoritos
const ACTION_ACTIVE_OPACITY = 0.72;
const INITIAL_NUM_TO_RENDER = 4;

// English: Strictly typed props for the private HomeFavoritesCarousel section component
// Español: Props estrictamente tipadas para el componente de sección privado HomeFavoritesCarousel
export interface HomeFavoritesCarouselProps {
  favorites: readonly FavoritePokemon[];
  totalCount: number;
  onSeeAll: () => void;
  onSelectPokemon: (pokemon: FavoritePokemon) => void;
  onLongPressPokemon: (pokemon: FavoritePokemon) => void;
  onExplorePokedex: () => void;
}

// English: Deterministic O(1) item measurement avoiding horizontal scroll layout jitter
// Español: Medición determinista O(1) de ítems que evita saltos de layout en el scroll horizontal
const getItemLayout = (
  _data: ArrayLike<FavoritePokemon> | null | undefined,
  index: number
): { length: number; offset: number; index: number } => ({
  length: HOME_FAVORITE_CARD_STRIDE,
  offset: HOME_FAVORITE_CARD_STRIDE * index,
  index,
});

// English: Home Favorite Pokémon carousel section with See All link and compact empty-state CTA
// Español: Sección de carrusel de Pokémon Favoritos en Home con enlace Ver todos y estado vacío compacto
const HomeFavoritesCarouselComponent: React.FC<HomeFavoritesCarouselProps> = ({
  favorites,
  totalCount,
  onSeeAll,
  onSelectPokemon,
  onLongPressPokemon,
  onExplorePokedex,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createHomeFavoritesCarouselStyles);

  const seeAllLabel =
    totalCount > 0 ? t('home.seeAllWithCount', { count: totalCount }) : t('home.seeAll');

  // English: Renders an individual memoized favorite card with zero inline press closures
  // Español: Renderiza una tarjeta memoizada individual de favorito sin closures inline
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<FavoritePokemon>) => (
      <HomeFavoriteCard
        pokemon={item}
        onPress={onSelectPokemon}
        onLongPress={onLongPressPokemon}
      />
    ),
    [onLongPressPokemon, onSelectPokemon]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback((item: FavoritePokemon): string => String(item.id), []);

  const renderSeparator = useCallback(
    () => <View style={styles.separator} />,
    [styles.separator]
  );

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle} numberOfLines={1}>
          {t('home.favoritesSectionTitle')}
        </Text>

        <TouchableOpacity
          style={styles.seeAllButton}
          activeOpacity={ACTION_ACTIVE_OPACITY}
          hitSlop={metrics.hitSlop}
          onPress={onSeeAll}
          accessibilityRole="button"
          accessibilityLabel={seeAllLabel}
        >
          <Text style={styles.seeAllText}>{seeAllLabel}</Text>
          <Ionicons name="chevron-forward" size={metrics.icons.sm} color={colors.tertiary} />
        </TouchableOpacity>
      </View>

      {totalCount === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyTopRow}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="heart-outline" size={metrics.icons.lg} color={colors.primary} />
            </View>
            <View style={styles.emptyTextGroup}>
              <Text style={styles.emptyTitle} numberOfLines={1}>
                {t('home.favoritesEmptyTitle')}
              </Text>
              <Text style={styles.emptySubtitle} numberOfLines={2}>
                {t('home.favoritesEmptySubtitle')}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.emptyCtaButton}
            activeOpacity={ACTION_ACTIVE_OPACITY}
            onPress={onExplorePokedex}
            accessibilityRole="button"
            accessibilityLabel={t('home.favoritesEmptyCta')}
          >
            <Text style={styles.emptyCtaText}>{t('home.favoritesEmptyCta')}</Text>
            <Ionicons name="arrow-forward" size={metrics.icons.xs} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          horizontal
          data={favorites}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          ItemSeparatorComponent={renderSeparator}
          contentContainerStyle={styles.listContent}
          showsHorizontalScrollIndicator={false}
          initialNumToRender={INITIAL_NUM_TO_RENDER}
          removeClippedSubviews
        />
      )}
    </View>
  );
};

// English: Memoized export keeping Home dashboard scrolls smooth across favorites updates
// Español: Exportación memoizada que mantiene fluido el scroll del Home al actualizar favoritos
export const HomeFavoritesCarousel = React.memo(HomeFavoritesCarouselComponent);
