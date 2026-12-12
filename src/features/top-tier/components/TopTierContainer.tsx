import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { colors, getPokemonTypeColor } from '@/shared/theme';
import { useTopTierPokemon } from '../hooks';
import type { TopTierPokemon } from '../types';
import { TopTierView } from './TopTierView';

// English: Container connecting the paginated useTopTierPokemon facade hook with TopTierView
// Español: Contenedor que conecta el hook fachada paginado useTopTierPokemon con TopTierView
export const TopTierContainer: React.FC = () => {
  const router = useRouter();
  const {
    pokemonList,
    sortOrder,
    toggleSortOrder,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    loadMore,
  } = useTopTierPokemon();

  // English: Triggers paginated loading of the next ranking batch
  // Español: Dispara la carga paginada del siguiente lote del ranking
  const handleLoadMore = useCallback((): void => {
    void loadMore();
  }, [loadMore]);

  // English: Navigates to the Pokémon detail screen passing its primary elemental accent color
  // Español: Navega a la pantalla de detalle del Pokémon pasando el color de acento de su tipo primario
  const handleSelectPokemon = useCallback(
    (pokemon: TopTierPokemon): void => {
      const accentColor =
        pokemon.types.length > 0
          ? getPokemonTypeColor(pokemon.types[0])
          : colors.accentPurple;

      router.push({
        pathname: '/pokemon/[id]',
        params: {
          id: String(pokemon.id),
          name: pokemon.name,
          color: accentColor,
        },
      });
    },
    [router]
  );

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  return (
    <TopTierView
      pokemonList={pokemonList}
      sortOrder={sortOrder}
      isLoading={isLoading}
      isFetchingNextPage={isFetchingNextPage}
      hasNextPage={hasNextPage}
      onToggleSortOrder={toggleSortOrder}
      onLoadMore={handleLoadMore}
      onSelectPokemon={handleSelectPokemon}
      onBack={handleBack}
    />
  );
};
