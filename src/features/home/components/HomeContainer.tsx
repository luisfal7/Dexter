import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n';
import { MAX_COMPARE_SLOTS, useCompareStore } from '@/shared/store';
import { PokemonSearchContainer } from '@/features/pokedex';
import { PokemonNewsSheet } from '@/features/news';
import { HomeView } from './HomeView';

// English: Container assembling navigation, compare badge state, search, and news sheet into HomeView
// Español: Contenedor que ensambla navegación, insignia de comparativa, búsqueda y noticias en HomeView
export const HomeContainer: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const compareCount = useCompareStore((state) => state.selectedPokemon.length);

  // English: Stable navigation callbacks using router.navigate for root tabs and router.push for stack screens
  // Español: Callbacks estables usando router.navigate para pestañas raíz y router.push para pantallas del stack
  const handleOpenTypes = useCallback((): void => { router.push('/types'); }, [router]);
  const handleOpenGenerations = useCallback((): void => { router.push('/generations'); }, [router]);
  const handleOpenFavorites = useCallback((): void => { router.push('/favorites'); }, [router]);
  const handleOpenTopTier = useCallback((): void => { router.push('/top-tier'); }, [router]);
  const handleOpenItems = useCallback((): void => { router.push('/items'); }, [router]);
  const handleOpenCompare = useCallback((): void => { router.navigate('/compare'); }, [router]);
  const handleOpenStatsJudge = useCallback((): void => { router.navigate('/stats-judge'); }, [router]);
  const handleOpenPrivacyPolicy = useCallback((): void => { router.push('/privacy'); }, [router]);

  return (
    <HomeView
      compareCount={compareCount}
      maxCompareSlots={MAX_COMPARE_SLOTS}
      onOpenTypes={handleOpenTypes}
      onOpenGenerations={handleOpenGenerations}
      onOpenFavorites={handleOpenFavorites}
      onOpenTopTier={handleOpenTopTier}
      onOpenItems={handleOpenItems}
      onOpenCompare={handleOpenCompare}
      onOpenStatsJudge={handleOpenStatsJudge}
      onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
      searchBar={<PokemonSearchContainer placeholder={t('home.searchPlaceholder')} />}
      newsSheet={<PokemonNewsSheet />}
    />
  );
};
