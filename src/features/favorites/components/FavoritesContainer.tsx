import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { colors, getPokemonTypeColor } from '@/shared/theme';
import { triggerMediumImpact } from '@/shared/platform';
import type { FavoritePokemon } from '@/shared/types';
import { PokemonQuickPreviewModal } from '@/features/pokemon-detail';
import { useFavorites } from '../hooks';
import { FavoritesView } from './FavoritesView';

// English: Container connecting grouped persisted favorites, quick preview modal, and navigation with FavoritesView
// Español: Contenedor que conecta los favoritos agrupados, el modal de vista rápida y navegación con FavoritesView
export const FavoritesContainer: React.FC = () => {
  const router = useRouter();
  const { groupedFavorites, totalCount, isHydrating, removeFavorite } =
    useFavorites();
  const [previewPokemon, setPreviewPokemon] = useState<FavoritePokemon | null>(
    null
  );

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

  // English: Triggers haptic feedback and opens the quick preview modal on card body long press
  // Español: Dispara respuesta háptica y abre el modal de vista rápida al mantener presionada la tarjeta
  const handleLongPressPokemon = useCallback(
    (pokemon: FavoritePokemon): void => {
      triggerMediumImpact();
      setPreviewPokemon(pokemon);
    },
    []
  );

  // English: Closes the active quick preview modal
  // Español: Cierra el modal de vista rápida activo
  const handleClosePreview = useCallback((): void => {
    setPreviewPokemon(null);
  }, []);

  // English: Closes the quick preview modal and navigates preserving the primary elemental type color
  // Español: Cierra el modal de vista rápida y navega preservando el color real del tipo elemental primario
  const handleOpenPreviewDetail = useCallback((): void => {
    if (!previewPokemon) {
      return;
    }
    const targetPokemon = previewPokemon;
    setPreviewPokemon(null);
    handleSelectPokemon(targetPokemon);
  }, [handleSelectPokemon, previewPokemon]);

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  return (
    <>
      <FavoritesView
        groupedFavorites={groupedFavorites}
        totalCount={totalCount}
        isHydrating={isHydrating}
        onSelectPokemon={handleSelectPokemon}
        onLongPressPokemon={handleLongPressPokemon}
        onRemoveFavorite={removeFavorite}
        onBack={handleBack}
      />
      <PokemonQuickPreviewModal
        pokemon={previewPokemon}
        onClose={handleClosePreview}
        onOpenDetail={handleOpenPreviewDetail}
      />
    </>
  );
};
