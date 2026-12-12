import React, { useCallback } from 'react';
import {
  StyleSheet,
  FlatList,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ScreenHeader } from '@/shared/components';
import { colors, metrics, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSummary } from '@/shared/types';
import { PokemonCard } from '@/features/pokedex';

// English: Grid column count constant for the favorites Pokémon collection
// Español: Constante de número de columnas para la cuadrícula de Pokémon favoritos
const FAVORITES_GRID_COLUMNS = 2;

// English: Strictly typed props for the pure presentational FavoritesView component
// Español: Props estrictamente tipadas para el componente presentacional puro FavoritesView
export interface FavoritesViewProps {
  favorites: readonly PokemonSummary[];
  onSelectPokemon: (pokemon: PokemonSummary) => void;
  onBack: () => void;
}

// English: Pure presentational favorites grid using shared header, empty state, and PokemonCard
// Español: Cuadrícula presentacional pura de favoritos usando cabecera, estado vacío y PokemonCard compartidos
const FavoritesViewComponent: React.FC<FavoritesViewProps> = ({
  favorites,
  onSelectPokemon,
  onBack,
}) => {
  const { t } = useTranslation();

  // English: Renders a single memoized Pokémon card from the favorites collection
  // Español: Renderiza una tarjeta memoizada de Pokémon de la colección de favoritos
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PokemonSummary>) => (
      <PokemonCard
        id={item.id}
        name={item.name}
        imageUrl={item.imageUrl}
        style={styles.card}
        onPress={() => onSelectPokemon(item)}
      />
    ),
    [onSelectPokemon]
  );

  // English: Extracts stable unique keys from numeric Pokémon identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de Pokémon
  const keyExtractor = useCallback(
    (item: PokemonSummary): string => String(item.id),
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={t('favorites.title')}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
      />

      {favorites.length === 0 ? (
        <EmptyState
          iconName="heart-dislike-outline"
          title={t('favorites.emptyTitle')}
          description={t('favorites.emptySubtitle')}
        />
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={FAVORITES_GRID_COLUMNS}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

// English: Memoized export preventing redundant favorites grid re-renders
// Español: Exportación memoizada que evita re-renderizados redundantes de la cuadrícula de favoritos
export const FavoritesView = React.memo(FavoritesViewComponent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceSubtle,
  },
  listContent: {
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  columnWrapper: {
    gap: spacing.sm,
  },
  card: {
    flex: 1,
  },
});
