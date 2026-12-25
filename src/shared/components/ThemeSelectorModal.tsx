import React from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerLightImpact } from '@/shared/platform';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { THEME_PREFERENCES, type ThemePreference } from '@/shared/types';
import { createThemeSelectorModalStyles } from './ThemeSelectorModal.styles';

// English: Touch feedback opacity for modal close button and theme radio options
// Español: Opacidad de respuesta táctil para el botón de cierre y las opciones de tema
const CONTROL_ACTIVE_OPACITY = 0.75;

// English: Strictly typed icon glyphs and literal i18n keys mapped to each persisted theme option
// Español: Glifos de iconos y llaves literales i18n estrictamente tipados para cada opción de tema
const THEME_OPTION_ICONS: Readonly<Record<ThemePreference, keyof typeof Ionicons.glyphMap>> = {
  system: 'contrast-outline',
  light: 'sunny-outline',
  dark: 'moon',
};

export const THEME_OPTION_LABEL_KEYS: Readonly<Record<ThemePreference, `theme.options.${ThemePreference}`>> = {
  system: 'theme.options.system',
  light: 'theme.options.light',
  dark: 'theme.options.dark',
};

// English: Strictly typed props for the shared ThemeSelectorModal component
// Español: Props estrictamente tipadas para el componente compartido ThemeSelectorModal
export interface ThemeSelectorModalProps {
  visible: boolean;
  selectedPreference: ThemePreference;
  detectedThemeLabel: string;
  onSelectPreference: (preference: ThemePreference) => void;
  onClose: () => void;
  testID?: string;
}

// English: Shared 3-option appearance modal allowing users to switch between System, Light, and Dark modes
// Español: Modal compartido de 3 opciones de apariencia para elegir entre Sistema, Claro y Oscuro
const ThemeSelectorModalComponent: React.FC<ThemeSelectorModalProps> = ({
  visible,
  selectedPreference,
  detectedThemeLabel,
  onSelectPreference,
  onClose,
  testID,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createThemeSelectorModalStyles);

  const handleSelectOption = (option: ThemePreference): void => {
    triggerLightImpact();
    onSelectPreference(option);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
      testID={testID}
    >
      <View style={styles.modalRoot}>
        {/* English: Outer backdrop scrim dismissing the modal without interfering with option touches */}
        {/* Español: Fondo oscurecido exterior que cierra el modal sin interferir con toques en opciones */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />

        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.headerTextGroup}>
              <Text style={styles.title}>{t('theme.selectorTitle')}</Text>
              <Text style={styles.subtitle}>{t('theme.selectorSubtitle')}</Text>
            </View>

            <TouchableOpacity
              activeOpacity={CONTROL_ACTIVE_OPACITY}
              onPress={onClose}
              hitSlop={metrics.hitSlop}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={metrics.icons.md} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.optionsList} accessibilityRole="radiogroup">
            {THEME_PREFERENCES.map((option) => {
              const isSelected = selectedPreference === option;
              const optionLabel = t(THEME_OPTION_LABEL_KEYS[option]);

              return (
                <TouchableOpacity
                  key={option}
                  activeOpacity={CONTROL_ACTIVE_OPACITY}
                  onPress={() => handleSelectOption(option)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={optionLabel}
                  style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                >
                  <View style={[styles.optionIconBox, isSelected && styles.optionIconBoxSelected]}>
                    <Ionicons
                      name={THEME_OPTION_ICONS[option]}
                      size={metrics.icons.md}
                      color={isSelected ? colors.primary : colors.textSecondary}
                    />
                  </View>

                  <View style={styles.optionTextGroup}>
                    <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]} numberOfLines={1}>
                      {optionLabel}
                    </Text>

                    {option === 'system' ? (
                      <Text style={styles.optionSubtitle} numberOfLines={1}>
                        {t('theme.systemDetected', { theme: detectedThemeLabel })}
                      </Text>
                    ) : null}
                  </View>

                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={metrics.icons.lg} color={colors.primary} />
                  ) : (
                    <View style={styles.radioPlaceholder} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
};

// English: Memoized export keeping theme selector transitions lightweight
// Español: Exportación memoizada que mantiene ligeras las transiciones del selector de tema
export const ThemeSelectorModal = React.memo(ThemeSelectorModalComponent);
