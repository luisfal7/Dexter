import React from 'react';
import {
  Modal, Pressable, ScrollView, Text, TouchableOpacity, useWindowDimensions, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { createClassicJudgeGuideModalStyles } from './ClassicJudgeGuideModal.styles';

// English: Maximum height ratio and touch opacity constants for the Classic Judge reference modal
// Español: Proporción de altura máxima y opacidad táctil para el modal de referencia del Juez Clásico
const MODAL_MAX_HEIGHT_RATIO = 0.78;
const CLOSE_ACTIVE_OPACITY = 0.72;

// English: Strictly typed props for the private ClassicJudgeGuideModal component
// Español: Props estrictamente tipadas para el componente privado ClassicJudgeGuideModal
export interface ClassicJudgeGuideModalProps {
  visible: boolean;
  onClose: () => void;
}

// English: Android-safe reference modal mapping Gen III-VI and Let's Go Judge phrases to modern ratings
// Español: Modal de referencia seguro en Android que mapea frases de Gen III-VI y Let's Go a la escala moderna
const ClassicJudgeGuideModalComponent: React.FC<ClassicJudgeGuideModalProps> = ({
  visible,
  onClose,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createClassicJudgeGuideModalStyles);
  const { height: windowHeight } = useWindowDimensions();
  const maxCardHeight = Math.round(windowHeight * MODAL_MAX_HEIGHT_RATIO);

  const tierRows = [
    { key: 'amazing', modern: t('statsJudge.tiers.amazing'), classic: t('statsJudge.classicGuide.amazingRange'), letsGo: t('statsJudge.tiers.amazing') },
    { key: 'great', modern: t('statsJudge.tiers.great'), classic: t('statsJudge.classicGuide.greatRange'), letsGo: t('statsJudge.tiers.great') },
    { key: 'good', modern: t('statsJudge.tiers.good'), classic: t('statsJudge.classicGuide.goodRange'), letsGo: t('statsJudge.tiers.good') },
    { key: 'ok', modern: t('statsJudge.tiers.ok'), classic: t('statsJudge.classicGuide.okRange'), letsGo: t('statsJudge.tiers.ok') },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        {/* English: External sibling backdrop scrim avoiding Android ScrollView gesture interception */}
        {/* Español: Fondo oscurecido hermano externo que evita interceptar gestos del ScrollView en Android */}
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')} />

        <View style={[styles.card, { maxHeight: maxCardHeight }]}>
          <View style={styles.header}>
            <View style={styles.headerTextGroup}>
              <Text style={styles.title} accessibilityRole="header">{t('statsJudge.classicGuide.title')}</Text>
              <Text style={styles.subtitle}>{t('statsJudge.classicGuide.subtitle')}</Text>
            </View>
            <TouchableOpacity style={styles.closeButton} activeOpacity={CLOSE_ACTIVE_OPACITY} hitSlop={metrics.hitSlop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')}>
              <Ionicons name="close" size={metrics.icons.md} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={styles.colHeader} numberOfLines={1}>{t('statsJudge.classicGuide.modernCol')}</Text>
                <Text style={styles.colHeader} numberOfLines={1}>{t('statsJudge.classicGuide.gen3To6Col')}</Text>
                <Text style={styles.colHeader} numberOfLines={1}>{t('statsJudge.classicGuide.letsGoCol')}</Text>
              </View>

              {tierRows.map((row, index) => (
                <View key={row.key} style={[styles.tableRow, index === tierRows.length - 1 && styles.tableRowLast]}>
                  <Text style={styles.cellPrimary}>{row.modern}</Text>
                  <Text style={styles.cellSecondary}>{row.classic}</Text>
                  <Text style={styles.cellSecondary}>{row.letsGo}</Text>
                </View>
              ))}
            </View>

            <View style={styles.highlightsCard}>
              <View style={styles.highlightRow}>
                <View style={[styles.highlightDot, { backgroundColor: colors.statsJudge.best }]} />
                <Text style={styles.highlightText}>{`${t('statsJudge.ratings.best')}: ${t('statsJudge.classicGuide.bestPhrase')}`}</Text>
              </View>
              <View style={styles.highlightRow}>
                <View style={[styles.highlightDot, { backgroundColor: colors.statsJudge.strategicZero }]} />
                <Text style={styles.highlightText}>{`${t('statsJudge.ratings.noGood')}: ${t('statsJudge.classicGuide.zeroPhrase')}`}</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

// English: Memoized export keeping classic guide modal transitions lightweight
// Español: Exportación memoizada que mantiene ligeras las transiciones del modal de guía clásica
export const ClassicJudgeGuideModal = React.memo(ClassicJudgeGuideModalComponent);
