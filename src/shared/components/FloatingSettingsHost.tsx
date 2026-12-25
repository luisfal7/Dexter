import React, { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { resolveActiveAppLanguage, useDeviceLocale, useTranslation } from '@/shared/i18n';
import { useLanguageStore } from '@/shared/store';
import { useTheme } from '@/shared/theme';
import type { LanguagePreference, ThemePreference } from '@/shared/types';
import { FloatingMenuModal } from './FloatingMenuModal';
import { LanguageSelectorModal } from './LanguageSelectorModal';
import { ThemeSelectorModal, THEME_OPTION_LABEL_KEYS } from './ThemeSelectorModal';

// English: Mutually exclusive modal states orchestrated by the FloatingTabBar Menu trigger
// Español: Estados de modal mutuamente excluyentes orquestados por el botón Menu del FloatingTabBar
export type ActiveSettingsModal = 'none' | 'menu' | 'theme' | 'language';

// English: Strictly typed props for the private FloatingSettingsHost modal coordinator
// Español: Props estrictamente tipadas para el coordinador privado de modales FloatingSettingsHost
export interface FloatingSettingsHostProps {
  activeModal: ActiveSettingsModal;
  bottomOffset: number;
  onChangeModal: (modal: ActiveSettingsModal) => void;
}

// English: Private coordinator connecting global Theme, Language, and Privacy actions for FloatingTabBar
// Español: Coordinador privado que conecta las acciones globales de Tema, Idioma y Privacidad para FloatingTabBar
const FloatingSettingsHostComponent: React.FC<FloatingSettingsHostProps> = ({
  activeModal,
  bottomOffset,
  onChangeModal,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    preference: themePreference,
    systemTheme,
    setPreference: setThemePreference,
  } = useTheme();
  const languagePreference = useLanguageStore((state) => state.preference);
  const setLanguagePreference = useLanguageStore((state) => state.setPreference);
  const deviceLocale = useDeviceLocale();

  const detectedThemeLabel = t(THEME_OPTION_LABEL_KEYS[systemTheme]);
  const detectedAppLanguage = resolveActiveAppLanguage('system', deviceLocale);
  const detectedLanguageLabel = t(`language.options.${detectedAppLanguage}`);

  const appearanceValue =
    themePreference === 'system'
      ? `${t(THEME_OPTION_LABEL_KEYS.system)} · ${detectedThemeLabel}`
      : t(THEME_OPTION_LABEL_KEYS[themePreference]);
  const languageValue =
    languagePreference === 'system'
      ? `${t('language.systemBadge')} · ${detectedLanguageLabel}`
      : t(`language.options.${languagePreference}`);

  // English: Transitions cleanly between the floating menu and individual selector modals
  // Español: Transiciona de forma limpia entre el menú flotante y los modales selectores individuales
  const handleCloseAll = useCallback((): void => { onChangeModal('none'); }, [onChangeModal]);
  const handleOpenAppearance = useCallback((): void => { onChangeModal('theme'); }, [onChangeModal]);
  const handleOpenLanguage = useCallback((): void => { onChangeModal('language'); }, [onChangeModal]);
  const handleOpenPrivacy = useCallback((): void => {
    onChangeModal('none');
    router.push('/privacy');
  }, [onChangeModal, router]);

  const handleSelectTheme = useCallback(
    (nextTheme: ThemePreference): void => {
      setThemePreference(nextTheme);
      onChangeModal('none');
    },
    [onChangeModal, setThemePreference]
  );

  const handleSelectLanguage = useCallback(
    (nextPreference: LanguagePreference): void => {
      setLanguagePreference(nextPreference);
      onChangeModal('none');
    },
    [onChangeModal, setLanguagePreference]
  );

  return (
    <>
      <FloatingMenuModal
        visible={activeModal === 'menu'}
        bottomOffset={bottomOffset}
        themePreference={themePreference}
        appearanceValue={appearanceValue}
        languageValue={languageValue}
        onOpenAppearance={handleOpenAppearance}
        onOpenLanguage={handleOpenLanguage}
        onOpenPrivacy={handleOpenPrivacy}
        onClose={handleCloseAll}
      />

      <ThemeSelectorModal
        visible={activeModal === 'theme'}
        selectedPreference={themePreference}
        detectedThemeLabel={detectedThemeLabel}
        onSelectPreference={handleSelectTheme}
        onClose={handleCloseAll}
      />

      <LanguageSelectorModal
        visible={activeModal === 'language'}
        selectedPreference={languagePreference}
        detectedLanguageLabel={detectedLanguageLabel}
        onSelectPreference={handleSelectLanguage}
        onClose={handleCloseAll}
      />
    </>
  );
};

// English: Memoized export keeping settings modals decoupled from tab bar animation frames
// Español: Exportación memoizada que desacopla los modales de ajustes de los frames del tab bar
export const FloatingSettingsHost = React.memo(FloatingSettingsHostComponent);
