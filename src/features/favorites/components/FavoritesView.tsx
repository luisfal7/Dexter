import React, { useCallback } from 'react';
import { View, Text, FlatList, type ListRenderItemInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingState, ScreenHeader, TypeBadge, useTabBarScroll } from '@/shared/components';
import { useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { FavoritePokemon } from '@/shared/types';
import type { FavoriteGroupKey, FavoriteTypeGroup } from '../types';
import { FavoritePokemonCard } from './FavoritePokemonCard';
import { createFavoritesViewStyles } from './FavoritesView.styles';

// English: Safe-area edges letting grouped favorites scroll smoothly behind the floating tab bar
// Español: Bordes de área segura permitiendo que favoritos se desplace detrás de la barra flotante
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed props for the pure presentational FavoritesView component
// Español: Props estrictamente tipadas para el componente presentacional puro FavoritesView
export interface FavoritesViewProps {
  groupedFavorites: readonly FavoriteTypeGroup[];
  totalCount: number;
  isHydrating: boolean;
  onSelectPokemon: (pokemon: FavoritePokemon) => void;
  onLongPressPokemon?: (pokemon: FavoritePokemon) => void;
  onRemoveFavorite: (pokemonId: number) => void;
  onBack: () => void;
}

// English: Formats a canonical type key as fallback title text
// Español: Formatea una clave de tipo canónica como texto de título de respaldo
const formatGroupFallbackLabel = (typeKey: FavoriteGroupKey): string => {
  return typeKey.charAt(0).toUpperCase() + typeKey.slice(1);
};

// English: Pure presentational favorites screen grouped by primary type and sorted by totalStats
// Español: Pantalla presentacional pura de favoritos agrupada por tipo primario y ordenada por totalStats
const FavoritesViewComponent: React.FC<FavoritesViewProps> = ({
  groupedFavorites,
  totalCount,
  isHydrating,
  onSelectPokemon,
  onLongPressPokemon,
  onRemoveFavorite,
  onBack,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createFavoritesViewStyles);
  const { onScroll, scrollEventThrottle, bottomClearance } = useTabBarScroll();

  // English: Renders a single type section header followed by its two-column favorite cards grid
  // Español: Renderiza la cabecera de una sección de tipo seguida por su cuadrícula de tarjetas en dos columnas
  const renderGroup = useCallback(
    ({ item: group }: ListRenderItemInfo<FavoriteTypeGroup>) => {
      const isCanonicalType = group.type !== 'unknown';
      const groupTitle = isCanonicalType
        ? t(`pokedex.types.${group.type}`, {
            defaultValue: formatGroupFallbackLabel(group.type),
          })
        : t('favorites.unknownType');

      return (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleGroup}>
              {isCanonicalType ? (
                <TypeBadge
                  type={group.type}
                  variant="icon"
                  size="md"
                  accessibilityLabel={groupTitle}
                  style={styles.sectionBadge}
                />
              ) : null}
              <Text style={styles.sectionTitle} numberOfLines={1}>
                {groupTitle}
              </Text>
            </View>

            <Text style={styles.sectionCount}>
              {t('favorites.groupCount', { count: group.items.length })}
            </Text>
          </View>

          <View style={styles.cardsGrid}>
            {group.items.map((pokemon) => (
              <FavoritePokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                onPress={onSelectPokemon}
                onLongPress={onLongPressPokemon}
                onRemove={onRemoveFavorite}
              />
            ))}
          </View>
        </View>
      );
    },
    [onLongPressPokemon, onRemoveFavorite, onSelectPokemon, styles, t]
  );

  // English: Extracts stable unique keys from primary type group identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores de grupo de tipo primario
  const keyExtractor = useCallback(
    (group: FavoriteTypeGroup): string => group.type,
    []
  );

  return (
    <SafeAreaView style={styles.container} edges={TAB_SAFE_AREA_EDGES}>
      <ScreenHeader
        title={t('favorites.title')}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
      />

      {isHydrating ? (
        <LoadingState message={t('common.loading')} />
      ) : totalCount === 0 ? (
        <EmptyState
          iconName="heart-dislike-outline"
          title={t('favorites.emptyTitle')}
          description={t('favorites.emptySubtitle')}
        />
      ) : (
        <FlatList
          data={groupedFavorites}
          renderItem={renderGroup}
          keyExtractor={keyExtractor}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomClearance }]}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export preventing redundant grouped section re-renders
// Español: Exportación memoizada que evita re-renderizados redundantes de las secciones agrupadas
export const FavoritesView = React.memo(FavoritesViewComponent);
