import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { colors, getPokemonTypeColor } from '@/shared/theme';
import { useTopTierPokemon } from '../hooks';
import type { TopTierPokemon } from '../types';
import { TopTierView } from './TopTierView';

// English: Container connecting the full-catalog useTopTierPokemon facade hook with TopTierView
// Español: Contenedor que conecta el hook fachada de catálogo completo useTopTierPokemon con TopTierView
export const TopTierContainer: React.FC = () => {
  const router = useRouter();
  const {
    pokemonList,
    totalAvailable,
    isPartial,
    sortOrder,
    toggleSortOrder,
    isLoading,
    isRefetching,
    isError,
    refetch,
  } = useTopTierPokemon();

  // English: Triggers pull-to-refresh or manual error retry on the cached catalog query
  // Español: Dispara la recarga pull-to-refresh o el reintento manual tras error en la consulta del catálogo
  const handleRefresh = useCallback((): void => {
    void refetch();
  }, [refetch]);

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
      totalAvailable={totalAvailable}
      isPartial={isPartial}
      sortOrder={sortOrder}
      isLoading={isLoading}
      isRefetching={isRefetching}
      isError={isError}
      onToggleSortOrder={toggleSortOrder}
      onRefresh={handleRefresh}
      onSelectPokemon={handleSelectPokemon}
      onBack={handleBack}
    />
  );
};
