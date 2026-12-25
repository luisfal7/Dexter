import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  resolveActiveAppLanguage,
  useDeviceLocale,
  useTranslation,
} from '@/shared/i18n';
import { MAX_COMPARE_SLOTS, useCompareStore, useLanguageStore } from '@/shared/store';
import type { LanguagePreference, SupportedAppLanguage } from '@/shared/types';
import { PokemonSearchContainer } from '@/features/pokedex';
import { PokemonNewsSheet } from '@/features/news';
import { HomeView } from './HomeView';
import { LanguageSelectorModal } from './LanguageSelectorModal';

// English: Compact Home header pill labels mapped exhaustively to every supported app language
// Español: Etiquetas compactas de la píldora de cabecera en Home mapeadas exhaustivamente a cada idioma soportado
const LANGUAGE_SHORT_BADGES: Readonly<Record<SupportedAppLanguage, string>> = {
  en: 'EN',
  es: 'ES',
  pt: 'PT',
  fr: 'FR',
  de: 'DE',
  it: 'IT',
  ja: 'JA',
  ko: 'KO',
  'zh-Hans': '简体',
  'zh-Hant': '繁體',
};

// English: Container assembling navigation, persisted language selector, search, and news sheet into HomeView
// Español: Contenedor que ensambla navegación, selector de idioma persistido, búsqueda y noticias en HomeView
export const HomeContainer: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  const preference = useLanguageStore((state) => state.preference);
  const setPreference = useLanguageStore((state) => state.setPreference);
  const compareCount = useCompareStore((state) => state.selectedPokemon.length);
  const deviceLocale = useDeviceLocale();

  const detectedAppLanguage = resolveActiveAppLanguage('system', deviceLocale);
  const detectedLanguageLabel = t(`language.options.${detectedAppLanguage}`);
  const activeLanguageBadge =
    preference === 'system'
      ? t('language.systemBadge')
      : LANGUAGE_SHORT_BADGES[preference];

  // English: Opens the language selector modal from the Home header pill button
  // Español: Abre el modal selector de idioma desde el botón píldora de la cabecera de Home
  const handleOpenLanguageSelector = useCallback((): void => {
    setIsLanguageModalOpen(true);
  }, []);

  // English: Closes the language selector modal
  // Español: Cierra el modal selector de idioma
  const handleCloseLanguageSelector = useCallback((): void => {
    setIsLanguageModalOpen(false);
  }, []);

  // English: Persists the chosen language preference and closes the selector immediately
  // Español: Persiste la preferencia de idioma elegida y cierra el selector de inmediato
  const handleSelectLanguage = useCallback(
    (nextPreference: LanguagePreference): void => {
      setPreference(nextPreference);
      setIsLanguageModalOpen(false);
    },
    [setPreference]
  );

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

  // English: Navigates to the Items & Berries encyclopedia route
  // Español: Navega a la ruta de la enciclopedia de Objetos y Bayas
  const handleOpenItems = useCallback((): void => {
    router.push('/items');
  }, [router]);

  // English: Navigates to the multi-Pokémon comparison route
  // Español: Navega a la ruta de comparativa multi-Pokémon
  const handleOpenCompare = useCallback((): void => {
    router.push('/compare');
  }, [router]);

  // English: Navigates to the zero-network IV Stats Judge tool route
  // Español: Navega a la ruta de la herramienta sin red Juez de IVs
  const handleOpenStatsJudge = useCallback((): void => {
    router.push('/stats-judge');
  }, [router]);

  // English: Navigates to the privacy policy legal screen
  // Español: Navega a la pantalla legal de política de privacidad
  const handleOpenPrivacyPolicy = useCallback((): void => {
    router.push('/privacy');
  }, [router]);

  return (
    <HomeView
      activeLanguageBadge={activeLanguageBadge}
      compareCount={compareCount}
      maxCompareSlots={MAX_COMPARE_SLOTS}
      onOpenLanguageSelector={handleOpenLanguageSelector}
      onOpenTypes={handleOpenTypes}
      onOpenGenerations={handleOpenGenerations}
      onOpenFavorites={handleOpenFavorites}
      onOpenTopTier={handleOpenTopTier}
      onOpenItems={handleOpenItems}
      onOpenCompare={handleOpenCompare}
      onOpenStatsJudge={handleOpenStatsJudge}
      onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
      searchBar={
        <PokemonSearchContainer placeholder={t('home.searchPlaceholder')} />
      }
      newsSheet={<PokemonNewsSheet />}
      languageModal={
        <LanguageSelectorModal
          visible={isLanguageModalOpen}
          selectedPreference={preference}
          detectedLanguageLabel={detectedLanguageLabel}
          onSelectPreference={handleSelectLanguage}
          onClose={handleCloseLanguageSelector}
        />
      }
    />
  );
};
