import React from 'react';
import {
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { LanguagePreference } from '@/shared/types';
import { styles } from './LanguageSelectorModal.styles';

// English: Ordered language options presented inside the selector modal
// Español: Opciones ordenadas de idioma presentadas dentro del modal selector
const ORDERED_LANGUAGE_OPTIONS: readonly LanguagePreference[] = [
  'system',
  'es',
  'en',
  'pt',
] as const;

// English: Touch feedback opacity for interactive modal controls
// Español: Opacidad de respuesta táctil para los controles interactivos del modal
const CONTROL_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the private LanguageSelectorModal component
// Español: Props estrictamente tipadas para el componente privado LanguageSelectorModal
export interface LanguageSelectorModalProps {
  visible: boolean;
  selectedPreference: LanguagePreference;
  detectedLanguageLabel: string;
  onSelectPreference: (preference: LanguagePreference) => void;
  onClose: () => void;
  testID?: string;
}

// English: Private modal allowing users to switch between system-detected language and ES/EN/PT overrides
// Español: Modal privado que permite cambiar entre el idioma automático del sistema y los overrides ES/EN/PT
const LanguageSelectorModalComponent: React.FC<LanguageSelectorModalProps> = ({
  visible,
  selectedPreference,
  detectedLanguageLabel,
  onSelectPreference,
  onClose,
  testID,
}) => {
  const { t } = useTranslation();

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
        {/* English: Outer backdrop scrim dismissing the selector without capturing card touches */}
        {/* Español: Fondo oscurecido exterior que cierra el selector sin capturar toques de la tarjeta */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />

        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.headerTextGroup}>
              <Text style={styles.title}>{t('language.selectorTitle')}</Text>
              <Text style={styles.subtitle}>
                {t('language.selectorSubtitle')}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={CONTROL_ACTIVE_OPACITY}
              onPress={onClose}
              hitSlop={metrics.hitSlop}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              style={styles.closeButton}
            >
              <Ionicons
                name="close"
                size={metrics.icons.md}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.optionsList} accessibilityRole="radiogroup">
            {ORDERED_LANGUAGE_OPTIONS.map((option) => {
              const isSelected = selectedPreference === option;
              const optionLabel = t(`language.options.${option}`);

              return (
                <TouchableOpacity
                  key={option}
                  activeOpacity={CONTROL_ACTIVE_OPACITY}
                  onPress={() => onSelectPreference(option)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={optionLabel}
                  style={[
                    styles.optionRow,
                    isSelected && styles.optionRowSelected,
                  ]}
                >
                  <View style={styles.optionTextGroup}>
                    <Text
                      style={[
                        styles.optionLabel,
                        isSelected && styles.optionLabelSelected,
                      ]}
                      numberOfLines={1}
                    >
                      {optionLabel}
                    </Text>

                    {option === 'system' ? (
                      <Text style={styles.optionSubtitle} numberOfLines={1}>
                        {t('language.systemDetected', {
                          language: detectedLanguageLabel,
                        })}
                      </Text>
                    ) : null}
                  </View>

                  {isSelected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={metrics.icons.lg}
                      color={colors.primary}
                    />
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

// English: Memoized export keeping language selector transitions lightweight
// Español: Exportación memoizada que mantiene ligeras las transiciones del selector de idioma
export const LanguageSelectorModal = React.memo(LanguageSelectorModalComponent);
