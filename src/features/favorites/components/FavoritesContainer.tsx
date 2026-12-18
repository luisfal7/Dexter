import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { colors, getPokemonTypeColor } from '@/shared/theme';
import type { FavoritePokemon } from '@/shared/types';
import { useFavorites } from '../hooks';
import { FavoritesView } from './FavoritesView';

// English: Container connecting grouped persisted favorites and Expo Router navigation with FavoritesView
// Español: Contenedor que conecta los favoritos agrupados persistidos y la navegación de Expo Router con FavoritesView
export const FavoritesContainer: React.FC = () => {
  const router = useRouter();
  const { groupedFavorites, totalCount, isHydrating, removeFavorite } =
    useFavorites();

  // English: Navigates to the detail route passing the Pokémon primary elemental type color
  // Español: Navega a la ruta de detalle pasando el color real del tipo elemental primario del Pokémon
  const handleSelectPokemon = useCallback(
    (pokemon: FavoritePokemon): void => {
      const accentColor =
        pokemon.types.length > 0
          ? getPokemonTypeColor(pokemon.types[0])
          : colors.primary;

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
    <FavoritesView
      groupedFavorites={groupedFavorites}
      totalCount={totalCount}
      isHydrating={isHydrating}
      onSelectPokemon={handleSelectPokemon}
      onRemoveFavorite={removeFavorite}
      onBack={handleBack}
    />
  );
};
