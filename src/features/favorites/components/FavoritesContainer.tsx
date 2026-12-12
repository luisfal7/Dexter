import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { colors } from '@/shared/theme';
import type { PokemonSummary } from '@/shared/types';
import { useFavorites } from '../hooks';
import { FavoritesView } from './FavoritesView';

// English: Container connecting the useFavorites facade hook and Expo Router navigation with FavoritesView
// Español: Contenedor que conecta el hook fachada useFavorites y la navegación de Expo Router con FavoritesView
export const FavoritesContainer: React.FC = () => {
  const router = useRouter();
  const { favorites } = useFavorites();

  // English: Navigates to the detail route for the selected favorite Pokémon
  // Español: Navega a la ruta de detalle del Pokémon favorito seleccionado
  const handleSelectPokemon = useCallback(
    (pokemon: PokemonSummary): void => {
      router.push({
        pathname: '/pokemon/[id]',
        params: {
          id: String(pokemon.id),
          name: pokemon.name,
          color: colors.primary,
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
      favorites={favorites}
      onSelectPokemon={handleSelectPokemon}
      onBack={handleBack}
    />
  );
};
