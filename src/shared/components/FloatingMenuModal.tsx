import React from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerLightImpact } from '@/shared/platform';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ThemePreference } from '@/shared/types';
import { createFloatingMenuModalStyles } from './FloatingMenuModal.styles';

// English: Touch feedback opacity and theme glyph lookup for the floating settings menu
// Español: Opacidad de respuesta táctil y glifos de tema para el menú flotante de ajustes
const CONTROL_ACTIVE_OPACITY = 0.72;
const THEME_ROW_ICONS: Readonly<Record<ThemePreference, keyof typeof Ionicons.glyphMap>> = {
  system: 'contrast-outline',
  light: 'sunny-outline',
  dark: 'moon',
};

// English: Strictly typed props for the shared FloatingMenuModal settings sheet
// Español: Props estrictamente tipadas para el modal flotante compartido de ajustes FloatingMenuModal
export interface FloatingMenuModalProps {
  visible: boolean;
  bottomOffset: number;
  themePreference: ThemePreference;
  appearanceValue: string;
  languageValue: string;
  onOpenAppearance: () => void;
  onOpenLanguage: () => void;
  onOpenPrivacy: () => void;
  onClose: () => void;
  testID?: string;
}

// English: Android-safe floating settings panel offering Appearance, Language, and Privacy Policy actions
// Español: Panel flotante seguro en Android con acciones de Apariencia, Idioma y Política de Privacidad
const FloatingMenuModalComponent: React.FC<FloatingMenuModalProps> = ({
  visible, bottomOffset, themePreference, appearanceValue, languageValue,
  onOpenAppearance, onOpenLanguage, onOpenPrivacy, onClose, testID,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createFloatingMenuModalStyles);

  const handleRowPress = (action: () => void): void => {
    triggerLightImpact();
    action();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose} testID={testID}>
      <View style={styles.modalRoot}>
        {/* English: Outer scrim dismissing the floating menu without intercepting card touches */}
        {/* Español: Fondo oscurecido exterior que cierra el menú flotante sin interceptar toques */}
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')} />

        {/* English: Outer shadow container separated from inner clipped surface for Android Fabric */}
        {/* Español: Contenedor externo con sombra separado de la superficie interna recortada en Android */}
        <View style={[styles.cardShadow, { marginBottom: bottomOffset }]}>
          <View style={styles.cardClip}>
            <View style={styles.headerRow}>
              <Text style={styles.title} numberOfLines={1}>{t('menu.title')}</Text>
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

            <TouchableOpacity
              style={styles.row}
              activeOpacity={CONTROL_ACTIVE_OPACITY}
              onPress={() => handleRowPress(onOpenAppearance)}
              accessibilityRole="button"
              accessibilityLabel={`${t('menu.appearance')}: ${appearanceValue}`}
              accessibilityHint={t('theme.buttonLabel')}
            >
              <View style={styles.iconBox}>
                <Ionicons name={THEME_ROW_ICONS[themePreference]} size={metrics.icons.md} color={colors.primary} />
              </View>
              <Text style={styles.rowLabel} numberOfLines={1}>{t('menu.appearance')}</Text>
              <View style={styles.rowTrailing}>
                <Text style={styles.rowValue} numberOfLines={1}>{appearanceValue}</Text>
                <Ionicons name="chevron-forward" size={metrics.icons.sm} color={colors.textSubtle} />
              </View>
            </TouchableOpacity>

            <View style={styles.rowDivider} />

            <TouchableOpacity
              style={styles.row}
              activeOpacity={CONTROL_ACTIVE_OPACITY}
              onPress={() => handleRowPress(onOpenLanguage)}
              accessibilityRole="button"
              accessibilityLabel={`${t('menu.language')}: ${languageValue}`}
              accessibilityHint={t('language.buttonLabel')}
            >
              <View style={styles.iconBox}>
                <Ionicons name="globe-outline" size={metrics.icons.md} color={colors.tertiary} />
              </View>
              <Text style={styles.rowLabel} numberOfLines={1}>{t('menu.language')}</Text>
              <View style={styles.rowTrailing}>
                <Text style={styles.rowValue} numberOfLines={1}>{languageValue}</Text>
                <Ionicons name="chevron-forward" size={metrics.icons.sm} color={colors.textSubtle} />
              </View>
            </TouchableOpacity>

            <View style={styles.rowDivider} />

            <TouchableOpacity
              style={styles.row}
              activeOpacity={CONTROL_ACTIVE_OPACITY}
              onPress={() => handleRowPress(onOpenPrivacy)}
              accessibilityRole="button"
              accessibilityLabel={t('home.privacyPolicy')}
            >
              <View style={styles.iconBox}>
                <Ionicons name="shield-outline" size={metrics.icons.md} color={colors.textSecondary} />
              </View>
              <Text style={styles.rowLabel} numberOfLines={1}>{t('home.privacyPolicy')}</Text>
              <View style={styles.rowTrailing}>
                <Ionicons name="chevron-forward" size={metrics.icons.sm} color={colors.textSubtle} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// English: Memoized export keeping settings menu opening responsive from every root tab
// Español: Exportación memoizada que mantiene ágil la apertura del menú desde cada pestaña raíz
export const FloatingMenuModal = React.memo(FloatingMenuModalComponent);
