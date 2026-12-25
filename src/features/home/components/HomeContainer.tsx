import React, { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  resolveActiveAppLanguage,
  useDeviceLocale,
  useTranslation,
} from '@/shared/i18n';
import { MAX_COMPARE_SLOTS, useCompareStore, useLanguageStore } from '@/shared/store';
import { useTheme } from '@/shared/theme';
import type { LanguagePreference, SupportedAppLanguage, ThemePreference } from '@/shared/types';
import { PokemonSearchContainer } from '@/features/pokedex';
import { PokemonNewsSheet } from '@/features/news';
import { HomeView } from './HomeView';
import { LanguageSelectorModal } from './LanguageSelectorModal';
import { ThemeSelectorModal, THEME_OPTION_LABEL_KEYS } from './ThemeSelectorModal';

// English: Compact Home header pill labels mapped exhaustively to every supported app language
// Español: Etiquetas compactas de la píldora de cabecera en Home mapeadas exhaustivamente a cada idioma soportado
const LANGUAGE_SHORT_BADGES: Readonly<Record<SupportedAppLanguage, string>> = {
  en: 'EN', es: 'ES', pt: 'PT', fr: 'FR', de: 'DE',
  it: 'IT', ja: 'JA', ko: 'KO', 'zh-Hans': '简体', 'zh-Hant': '繁體',
};

// English: Container assembling navigation, persisted theme/language selectors, search, and news into HomeView
// Español: Contenedor que ensambla navegación, selectores de tema/idioma, búsqueda y noticias en HomeView
export const HomeContainer: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  const {
    preference: themePreference,
    systemTheme,
    setPreference: setThemePreference,
  } = useTheme();
  const preference = useLanguageStore((state) => state.preference);
  const setPreference = useLanguageStore((state) => state.setPreference);
  const compareCount = useCompareStore((state) => state.selectedPokemon.length);
  const deviceLocale = useDeviceLocale();

  const detectedAppLanguage = resolveActiveAppLanguage('system', deviceLocale);
  const detectedLanguageLabel = t(`language.options.${detectedAppLanguage}`);
  const detectedThemeLabel = t(THEME_OPTION_LABEL_KEYS[systemTheme]);
  const activeLanguageBadge =
    preference === 'system'
      ? t('language.systemBadge')
      : LANGUAGE_SHORT_BADGES[preference];

  // English: Controls visibility and persistence for the appearance selector modal
  // Español: Controla la visibilidad y persistencia del modal selector de apariencia
  const handleOpenThemeSelector = useCallback((): void => { setIsThemeModalOpen(true); }, []);
  const handleCloseThemeSelector = useCallback((): void => { setIsThemeModalOpen(false); }, []);
  const handleSelectTheme = useCallback(
    (nextTheme: ThemePreference): void => {
      setThemePreference(nextTheme);
      setIsThemeModalOpen(false);
    },
    [setThemePreference]
  );

  // English: Controls visibility and persistence for the language selector modal
  // Español: Controla la visibilidad y persistencia del modal selector de idioma
  const handleOpenLanguageSelector = useCallback((): void => { setIsLanguageModalOpen(true); }, []);
  const handleCloseLanguageSelector = useCallback((): void => { setIsLanguageModalOpen(false); }, []);
  const handleSelectLanguage = useCallback(
    (nextPreference: LanguagePreference): void => {
      setPreference(nextPreference);
      setIsLanguageModalOpen(false);
    },
    [setPreference]
  );

  // English: Stable navigation callbacks for every dashboard feature card
  // Español: Callbacks estables de navegación para cada tarjeta de funcionalidad del dashboard
  const handleOpenTypes = useCallback((): void => { router.push('/types'); }, [router]);
  const handleOpenGenerations = useCallback((): void => { router.push('/generations'); }, [router]);
  const handleOpenFavorites = useCallback((): void => { router.push('/favorites'); }, [router]);
  const handleOpenTopTier = useCallback((): void => { router.push('/top-tier'); }, [router]);
  const handleOpenItems = useCallback((): void => { router.push('/items'); }, [router]);
  const handleOpenCompare = useCallback((): void => { router.push('/compare'); }, [router]);
  const handleOpenStatsJudge = useCallback((): void => { router.push('/stats-judge'); }, [router]);
  const handleOpenPrivacyPolicy = useCallback((): void => { router.push('/privacy'); }, [router]);

  return (
    <HomeView
      activeLanguageBadge={activeLanguageBadge}
      themePreference={themePreference}
      compareCount={compareCount}
      maxCompareSlots={MAX_COMPARE_SLOTS}
      onOpenThemeSelector={handleOpenThemeSelector}
      onOpenLanguageSelector={handleOpenLanguageSelector}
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
      themeModal={
        <ThemeSelectorModal
          visible={isThemeModalOpen}
          selectedPreference={themePreference}
          detectedThemeLabel={detectedThemeLabel}
          onSelectPreference={handleSelectTheme}
          onClose={handleCloseThemeSelector}
        />
      }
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
