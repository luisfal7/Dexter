import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n';
import { PokemonSearchContainer } from '@/features/pokedex';
import { PokemonNewsSheet } from '@/features/news';
import { HomeView } from './HomeView';

// English: Container assembling navigation handlers, public search widget, and public news sheet into HomeView
// Español: Contenedor que ensambla manejadores de navegación, widget público de búsqueda y hoja pública de noticias en HomeView
export const HomeContainer: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();

  // English: Navigates to the elemental Pokémon types catalog
  // Español: Navega al catálogo de tipos elementales Pokémon
  const handleOpenTypes = useCallback((): void => {
    router.push('/types');
  }, [router]);

  // English: Navigates to the Pokémon generations catalog
  // Español: Navega al catálogo de generaciones Pokémon
  const handleOpenGenerations = useCallback((): void => {
    router.push('/generations');
  }, [router]);

  // English: Navigates to the persisted favorites collection
  // Español: Navega a la colección persistida de favoritos
  const handleOpenFavorites = useCallback((): void => {
    router.push('/favorites');
  }, [router]);

  // English: Navigates to the Top Tier base stats ranking
  // Español: Navega al ranking de estadísticas base Top Tier
  const handleOpenTopTier = useCallback((): void => {
    router.push('/top-tier');
  }, [router]);

  // English: Navigates to the privacy policy legal screen
  // Español: Navega a la pantalla legal de política de privacidad
  const handleOpenPrivacyPolicy = useCallback((): void => {
    router.push('/privacy');
  }, [router]);

  return (
    <HomeView
      onOpenTypes={handleOpenTypes}
      onOpenGenerations={handleOpenGenerations}
      onOpenFavorites={handleOpenFavorites}
      onOpenTopTier={handleOpenTopTier}
      onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
      searchBar={
        <PokemonSearchContainer placeholder={t('home.searchPlaceholder')} />
      }
      newsSheet={<PokemonNewsSheet />}
    />
  );
};
