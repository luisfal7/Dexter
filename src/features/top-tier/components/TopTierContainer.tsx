import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { getPokemonTypeColor, useTheme } from '@/shared/theme';
import { triggerMediumImpact } from '@/shared/platform';
import { PokemonQuickPreviewModal } from '@/features/pokemon-detail';
import { useTopTierPokemon } from '../hooks';
import type { TopTierPokemon } from '../types';
import { TopTierView } from './TopTierView';

// English: Container connecting multi-stat useTopTierPokemon hook and quick preview modal with TopTierView
// Español: Contenedor que conecta el hook multi-stat useTopTierPokemon y vista rápida con TopTierView
export const TopTierContainer: React.FC = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    pokemonList, totalAvailable, isPartial, selectedMetric, setSelectedMetric,
    getTopTierStatValue, sortOrder, toggleSortOrder, isLoading, isRefetching, isError, refetch,
  } = useTopTierPokemon();
  const [previewPokemon, setPreviewPokemon] = useState<TopTierPokemon | null>(null);

  // English: Triggers pull-to-refresh or manual error retry on the cached catalog query
  // Español: Dispara la recarga pull-to-refresh o el reintento manual tras error en la consulta del catálogo
  const handleRefresh = useCallback((): void => { void refetch(); }, [refetch]);

  // English: Navigates to the Pokémon detail screen passing its primary elemental accent color
  // Español: Navega a la pantalla de detalle del Pokémon pasando el color de acento de su tipo primario
  const handleSelectPokemon = useCallback(
    (pokemon: TopTierPokemon): void => {
      const accentColor =
        pokemon.types.length > 0
          ? getPokemonTypeColor(pokemon.types[0], colors)
          : colors.accentPurple;
      router.push({
        pathname: '/pokemon/[id]',
        params: { id: String(pokemon.id), name: pokemon.name, color: accentColor },
      });
    },
    [colors, router]
  );

  // English: Triggers haptic feedback and opens the quick preview modal on row long press
  // Español: Dispara respuesta háptica y abre el modal de vista rápida al mantener presionada una fila
  const handleLongPressPokemon = useCallback((pokemon: TopTierPokemon): void => {
    triggerMediumImpact();
    setPreviewPokemon(pokemon);
  }, []);

  // English: Closes the active quick preview modal
  // Español: Cierra el modal de vista rápida activo
  const handleClosePreview = useCallback((): void => { setPreviewPokemon(null); }, []);

  // English: Closes the quick preview modal and navigates preserving the primary elemental type color
  // Español: Cierra el modal de vista rápida y navega preservando el color real del tipo elemental primario
  const handleOpenPreviewDetail = useCallback((): void => {
    if (!previewPokemon) return;
    const targetPokemon = previewPokemon;
    setPreviewPokemon(null);
    handleSelectPokemon(targetPokemon);
  }, [handleSelectPokemon, previewPokemon]);

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => { router.back(); }, [router]);

  return (
    <>
      <TopTierView
        pokemonList={pokemonList}
        totalAvailable={totalAvailable}
        isPartial={isPartial}
        selectedMetric={selectedMetric}
        onSelectMetric={setSelectedMetric}
        getStatValue={getTopTierStatValue}
        sortOrder={sortOrder}
        isLoading={isLoading}
        isRefetching={isRefetching}
        isError={isError}
        onToggleSortOrder={toggleSortOrder}
        onRefresh={handleRefresh}
        onSelectPokemon={handleSelectPokemon}
        onLongPressPokemon={handleLongPressPokemon}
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
