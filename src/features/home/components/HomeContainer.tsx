import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n';
import { triggerMediumImpact } from '@/shared/platform';
import { MAX_COMPARE_SLOTS, useCompareStore } from '@/shared/store';
import { getPokemonTypeColor, useTheme, useThemedStyles } from '@/shared/theme';
import type { FavoritePokemon, PokemonSummary } from '@/shared/types';
import { useFavorites } from '@/features/favorites';
import { PokemonNewsSheet } from '@/features/news';
import { PokemonSearchContainer } from '@/features/pokedex';
import { PokemonQuickPreviewModal } from '@/features/pokemon-detail';
import { HomeView } from './HomeView';
import { createHomeViewStyles } from './HomeView.styles';

// English: Container assembling navigation, favorites carousel, quick preview, search, and news into HomeView
// Español: Contenedor que ensambla navegación, carrusel de favoritos, vista rápida, búsqueda y noticias en HomeView
export const HomeContainer: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createHomeViewStyles);
  const compareCount = useCompareStore((state) => state.selectedPokemon.length);
  const { favorites, totalCount } = useFavorites();
  const [previewPokemon, setPreviewPokemon] = useState<PokemonSummary | null>(null);

  // English: Stable navigation callbacks using router.push for stack screens and router.navigate for root tabs
  // Español: Callbacks estables usando router.push para pantallas del stack y router.navigate para pestañas raíz
  const handleOpenTypes = useCallback((): void => { router.push('/types'); }, [router]);
  const handleOpenGenerations = useCallback((): void => { router.push('/generations'); }, [router]);
  const handleOpenTopTier = useCallback((): void => { router.push('/top-tier'); }, [router]);
  const handleOpenItems = useCallback((): void => { router.push('/items'); }, [router]);
  const handleOpenFavorites = useCallback((): void => { router.push('/favorites'); }, [router]);
  const handleOpenCompare = useCallback((): void => { router.navigate('/compare'); }, [router]);
  const handleOpenStatsJudge = useCallback((): void => { router.navigate('/stats-judge'); }, [router]);
  const handleExplorePokedex = useCallback((): void => { router.navigate('/pokedex'); }, [router]);

  // English: Opens Pokémon detail passing the resolved primary type accent color when hydrated
  // Español: Abre el detalle del Pokémon pasando el color de acento resuelto del tipo primario
  const handleSelectFavorite = useCallback(
    (pokemon: FavoritePokemon): void => {
      const primaryType = pokemon.types[0];
      const accentColor = primaryType
        ? getPokemonTypeColor(primaryType, colors)
        : colors.primary;
      router.push({
        pathname: '/pokemon/[id]',
        params: { id: String(pokemon.id), name: pokemon.name, color: accentColor },
      });
    },
    [colors, router]
  );

  // English: Triggers haptic feedback and opens or closes the quick preview modal from favorite cards
  // Español: Dispara respuesta háptica y abre o cierra el modal de vista rápida desde tarjetas de favoritos
  const handleLongPressFavorite = useCallback((pokemon: FavoritePokemon): void => {
    triggerMediumImpact();
    setPreviewPokemon(pokemon);
  }, []);
  const handleClosePreview = useCallback((): void => { setPreviewPokemon(null); }, []);
  const handleOpenPreviewDetail = useCallback(
    (pokemon: PokemonSummary): void => {
      setPreviewPokemon(null);
      const matchedFavorite = favorites.find((item) => item.id === pokemon.id);
      const primaryType = matchedFavorite?.types[0];
      const accentColor = primaryType
        ? getPokemonTypeColor(primaryType, colors)
        : colors.primary;
      router.push({
        pathname: '/pokemon/[id]',
        params: { id: String(pokemon.id), name: pokemon.name, color: accentColor },
      });
    },
    [colors, favorites, router]
  );

  return (
    <>
      <HomeView
        compareCount={compareCount}
        maxCompareSlots={MAX_COMPARE_SLOTS}
        favorites={favorites}
        favoritesCount={totalCount}
        onOpenTypes={handleOpenTypes}
        onOpenGenerations={handleOpenGenerations}
        onOpenTopTier={handleOpenTopTier}
        onOpenItems={handleOpenItems}
        onOpenCompare={handleOpenCompare}
        onOpenStatsJudge={handleOpenStatsJudge}
        onOpenFavorites={handleOpenFavorites}
        onSelectFavorite={handleSelectFavorite}
        onLongPressFavorite={handleLongPressFavorite}
        onExplorePokedex={handleExplorePokedex}
        searchBar={
          <PokemonSearchContainer
            placeholder={t('home.searchPlaceholder')}
            inputContainerStyle={styles.searchBarCapsule}
          />
        }
        newsSheet={<PokemonNewsSheet />}
      />

      <PokemonQuickPreviewModal
        pokemon={previewPokemon}
        onClose={handleClosePreview}
        onOpenDetail={handleOpenPreviewDetail}
      />
    </>
  );
};
