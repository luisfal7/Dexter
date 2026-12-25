import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, LoadingState, ScreenHeader, TypeBadge } from '@/shared/components';
import { metrics, spacing, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type {
  CompareDefensiveProfile, CompareHeadToHeadSummary, ComparePokemonEntry,
  ComparePokemonSlotState, CompareStatRow, CompareVerdict,
} from '../types';
import { CompareDefensesSection } from './CompareDefensesSection';
import { CompareHeadToHeadSection } from './CompareHeadToHeadSection';
import { CompareIdentitySection } from './CompareIdentitySection';
import { CompareSlotBar } from './CompareSlotBar';
import { CompareStatsSection } from './CompareStatsSection';
import { CompareVerdictCard } from './CompareVerdictCard';
import { createCompareViewStyles } from './CompareView.styles';

// English: Touch feedback opacity and safe-area edge configuration for root tab clearance
// Español: Opacidad táctil y configuración de bordes de área segura para el margen de pestaña raíz
const BUTTON_ACTIVE_OPACITY = 0.75;
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed props for the pure presentational CompareView screen
// Español: Props estrictamente tipadas para la pantalla presentacional pura CompareView
export interface CompareViewProps {
  slots: readonly ComparePokemonSlotState[];
  maxSlots: number;
  readyEntries: readonly ComparePokemonEntry[];
  canCompare: boolean;
  hasLoadingSlots: boolean;
  hasErrorSlots: boolean;
  verdict: CompareVerdict | null;
  statComparisons: readonly CompareStatRow[];
  defensiveProfiles: readonly CompareDefensiveProfile[];
  headToHeadSummary: CompareHeadToHeadSummary | null;
  onBack?: () => void;
  bottomTabClearance?: boolean;
  onClearAll: () => void;
  onAddPress: () => void;
  onReplaceSlot: (slotIndex: number) => void;
  onRemoveSlot: (pokemonId: number) => void;
  onOpenPokemonDetail: (entry: ComparePokemonEntry) => void;
}

// English: Presentational multi-Pokémon comparison screen with dock, Verdict, Stats, Defenses, STAB, and Identity
// Español: Pantalla presentacional de comparativa con dock, Veredicto, Stats, Defensas, STAB e Identidad
const CompareViewComponent: React.FC<CompareViewProps> = ({
  slots, maxSlots, readyEntries, canCompare, hasLoadingSlots, hasErrorSlots, verdict,
  statComparisons, defensiveProfiles, headToHeadSummary, onBack, bottomTabClearance = false,
  onClearAll, onAddPress, onReplaceSlot, onRemoveSlot, onOpenPokemonDetail,
}) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(createCompareViewStyles);
  const errorSlots = slots.filter((slot) => slot.isError);
  const singleSlot = slots.length === 1 ? slots[0] : null;
  const resolvedPaddingBottom = bottomTabClearance
    ? metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs)
    : spacing.xxxl;

  const clearAction =
    slots.length > 0 ? (
      <TouchableOpacity style={styles.clearButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onClearAll} accessibilityRole="button" accessibilityLabel={t('compare.clearAll')}>
        <Text style={styles.clearButtonText}>{t('compare.clearAll')}</Text>
      </TouchableOpacity>
    ) : undefined;

  return (
    <SafeAreaView style={styles.container} edges={bottomTabClearance ? TAB_SAFE_AREA_EDGES : undefined}>
      <ScreenHeader title={t('compare.title')} onBack={onBack} backAccessibilityLabel={t('common.back')} rightElement={clearAction} />
      <CompareSlotBar slots={slots} maxSlots={maxSlots} onAddPress={onAddPress} onReplaceSlot={onReplaceSlot} onRemoveSlot={onRemoveSlot} />

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: resolvedPaddingBottom }]} showsVerticalScrollIndicator={false}>
        {hasErrorSlots && canCompare ? (
          <View style={styles.partialBanner}>
            <Ionicons name="warning-outline" size={metrics.icons.sm} color={colors.compare.tieAccent} />
            <Text style={styles.partialBannerText}>{t('compare.states.partialErrorNotice')}</Text>
          </View>
        ) : null}

        {errorSlots.map((slot) => (
          <View key={slot.summary.id} style={styles.errorCard}>
            <View style={styles.errorLeft}>
              <Image source={{ uri: slot.summary.imageUrl }} recyclingKey={String(slot.summary.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.errorSprite} />
              <View style={styles.errorTextGroup}>
                <Text style={styles.errorName} numberOfLines={1}>{slot.summary.name}</Text>
                <Text style={styles.errorMessage}>{t('compare.states.slotLoadError')}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.retryPill} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={() => { void slot.refetchSlot(); }} accessibilityRole="button" accessibilityLabel={`${t('common.retry')} ${slot.summary.name}`}>
              <Text style={styles.retryPillText}>{t('common.retry')}</Text>
            </TouchableOpacity>
          </View>
        ))}

        {slots.length === 0 ? (
          <EmptyState
            fullScreen={false} iconName="git-compare-outline" iconSize={metrics.icons.hero}
            title={t('compare.empty.zeroTitle')} description={t('compare.empty.zeroSubtitle')}
            action={
              <TouchableOpacity style={styles.ctaButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onAddPress} accessibilityRole="button" accessibilityLabel={t('compare.empty.addCta')}>
                <Ionicons name="add" size={metrics.icons.md} color={colors.textInverse} />
                <Text style={styles.ctaButtonText}>{t('compare.empty.addCta')}</Text>
              </TouchableOpacity>
            }
          />
        ) : singleSlot ? (
          <View style={styles.singleCard}>
            {singleSlot.isLoading ? (
              <LoadingState fullScreen={false} message={t('common.loading')} color={colors.categories.compare} />
            ) : !singleSlot.isError ? (
              <>
                <Image source={{ uri: singleSlot.entry?.artworkUrl ?? singleSlot.summary.imageUrl }} recyclingKey={String(singleSlot.summary.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.singleSprite} />
                <Text style={styles.singleName}>{singleSlot.entry?.localizedName ?? singleSlot.summary.name}</Text>
                {singleSlot.entry && singleSlot.entry.types.length > 0 ? (
                  <View style={styles.singleTypesRow}>
                    {singleSlot.entry.types.map((typeName) => (
                      <TypeBadge key={typeName} type={typeName} label={t(`pokedex.types.${typeName}`, { defaultValue: typeName })} variant="pill" size="sm" />
                    ))}
                  </View>
                ) : null}
              </>
            ) : null}

            <Text style={styles.guideTitle}>{t('compare.empty.oneTitle')}</Text>
            <Text style={styles.guideSubtitle}>{t('compare.empty.oneSubtitle')}</Text>
            <TouchableOpacity style={styles.ctaButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onAddPress} accessibilityRole="button" accessibilityLabel={t('compare.empty.addSecondCta')}>
              <Ionicons name="add" size={metrics.icons.md} color={colors.textInverse} />
              <Text style={styles.ctaButtonText}>{t('compare.empty.addSecondCta')}</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {hasLoadingSlots && !canCompare && slots.length >= 2 ? (
          <LoadingState fullScreen={false} message={t('common.loading')} color={colors.categories.compare} />
        ) : null}

        {canCompare && verdict ? (
          <>
            <CompareVerdictCard verdict={verdict} entries={readyEntries} />
            <CompareStatsSection statRows={statComparisons} entries={readyEntries} />
            <CompareDefensesSection profiles={defensiveProfiles} entries={readyEntries} />
            {headToHeadSummary ? <CompareHeadToHeadSection summary={headToHeadSummary} entries={readyEntries} /> : null}
            <CompareIdentitySection entries={readyEntries} onOpenPokemonDetail={onOpenPokemonDetail} />
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

// English: Memoized export keeping CompareView rendering responsive across slot updates
// Español: Exportación memoizada que mantiene ágil el renderizado de CompareView al actualizar slots
export const CompareView = React.memo(CompareViewComponent);
