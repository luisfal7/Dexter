import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, useTabBarScroll } from '@/shared/components';
import { useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { createPrivacyPolicyViewStyles } from './PrivacyPolicyView.styles';

// English: Touch feedback opacity and safe-area edges for floating tab bar clearance
// Español: Opacidad de respuesta táctil y bordes seguros para el margen de la barra flotante
const LINK_ACTIVE_OPACITY = 0.7;
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed props for the pure presentational PrivacyPolicyView component
// Español: Props estrictamente tipadas para el componente presentacional puro PrivacyPolicyView
export interface PrivacyPolicyViewProps {
  onBack: () => void;
  onOpenProjectRepository: () => void;
}

// English: Pure presentational privacy policy screen with full i18next localization and reactive theme styles
// Español: Pantalla presentacional pura de política de privacidad con i18next y estilos de tema reactivo
const PrivacyPolicyViewComponent: React.FC<PrivacyPolicyViewProps> = ({
  onBack,
  onOpenProjectRepository,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createPrivacyPolicyViewStyles);
  const { onScroll, scrollEventThrottle, bottomClearance } = useTabBarScroll();

  return (
    <SafeAreaView style={styles.container} edges={TAB_SAFE_AREA_EDGES}>
      <ScreenHeader
        title={t('privacy.title')}
        onBack={onBack}
        backAccessibilityLabel={t('common.back')}
        style={styles.header}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>{t('privacy.lastUpdated')}</Text>
        <Text style={styles.paragraph}>{t('privacy.intro')}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('privacy.sections.collection.title')}
          </Text>
          <Text style={styles.paragraph}>
            {t('privacy.sections.collection.body')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('privacy.sections.thirdPartyApis.title')}
          </Text>
          <Text style={styles.paragraph}>
            {t('privacy.sections.thirdPartyApis.intro')}
          </Text>

          <View style={styles.listItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>
                {t('privacy.sections.thirdPartyApis.pokeApiLabel')}
              </Text>{' '}
              {t('privacy.sections.thirdPartyApis.pokeApiBody')}
            </Text>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>
                {t('privacy.sections.thirdPartyApis.googleNewsLabel')}
              </Text>{' '}
              {t('privacy.sections.thirdPartyApis.googleNewsBody')}
            </Text>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>
                {t('privacy.sections.thirdPartyApis.githubLabel')}
              </Text>{' '}
              {t('privacy.sections.thirdPartyApis.githubBody')}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('privacy.sections.childrenPrivacy.title')}
          </Text>
          <Text style={styles.paragraph}>
            {t('privacy.sections.childrenPrivacy.body')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('privacy.sections.permissions.title')}
          </Text>
          <Text style={styles.paragraph}>
            {t('privacy.sections.permissions.body')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('privacy.sections.contact.title')}
          </Text>
          <View style={styles.contactBox}>
            <Text style={styles.paragraph}>
              {t('privacy.sections.contact.body')}
            </Text>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>
                {t('privacy.sections.contact.developerLabel')}
              </Text>{' '}
              {t('privacy.sections.contact.developerName')}
            </Text>
            <TouchableOpacity
              activeOpacity={LINK_ACTIVE_OPACITY}
              onPress={onOpenProjectRepository}
              accessibilityRole="link"
              accessibilityLabel={t('privacy.sections.contact.projectName')}
            >
              <Text style={styles.link}>
                <Text style={styles.bold}>
                  {t('privacy.sections.contact.projectLabel')}
                </Text>{' '}
                {t('privacy.sections.contact.projectName')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.bottomSpacer, { height: bottomClearance }]} />
      </ScrollView>
    </SafeAreaView>
  );
};

// English: Memoized export keeping legal document view stable
// Español: Exportación memoizada que mantiene estable la vista del documento legal
export const PrivacyPolicyView = React.memo(PrivacyPolicyViewComponent);
