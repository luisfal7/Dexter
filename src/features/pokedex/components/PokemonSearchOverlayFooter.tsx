import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  metrics,
  radii,
  spacing,
  typography,
  useTheme,
  useThemedStyles,
  type ColorPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

// English: Minimum Pokémon required to enable the direct Compare CTA and button touch opacity
// Español: Mínimo de Pokémon requeridos para habilitar el botón directo Comparar y opacidad táctil
const MIN_COMPARE_CTA_COUNT = 2;
const CTA_ACTIVE_OPACITY = 0.78;
const DIVIDER_HEIGHT = 1;

// English: Strictly typed props for the private PokemonSearchOverlayFooter contextual bridge
// Español: Props estrictamente tipadas para el puente contextual privado PokemonSearchOverlayFooter
export interface PokemonSearchOverlayFooterProps {
  enableQuickActions: boolean;
  compareCount: number;
  maxCompareSlots: number;
  onOpenCompare: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

// English: Builds reactive styles for PokemonSearchOverlayFooter from the active ColorPalette
// Español: Construye estilos reactivos para PokemonSearchOverlayFooter desde la ColorPalette activa
const createSearchOverlayFooterStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: colors.searchActions.footerBg,
      borderTopWidth: DIVIDER_HEIGHT,
      borderTopColor: colors.border,
    },
    leftGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1, minWidth: 0 },
    countPill: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs, borderRadius: radii.pill, backgroundColor: colors.compare.winnerSurface, flexShrink: 0 },
    countText: { ...typography.micro, color: colors.searchActions.compareActiveBg },
    hintText: { ...typography.caption, color: colors.textMuted, flex: 1, minWidth: 0 },
    compareCta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.searchActions.compareActiveBg,
      flexShrink: 0,
    },
    compareCtaText: { ...typography.badge, color: colors.searchActions.compareActiveText },
  });

// English: Contextual footer hidden at 0 selections, guiding at 1, and launching /compare directly at 2-5
// Español: Pie contextual oculto en 0 selecciones, guía en 1 y acceso directo a /compare con 2 a 5 Pokémon
const PokemonSearchOverlayFooterComponent: React.FC<PokemonSearchOverlayFooterProps> = ({
  enableQuickActions, compareCount, maxCompareSlots, onOpenCompare, onLayout,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createSearchOverlayFooterStyles);

  if (!enableQuickActions || compareCount <= 0) return null;

  const slotsBadgeText = t('compare.slotsCount', { count: compareCount, max: maxCompareSlots });
  const canOpenCompare = compareCount >= MIN_COMPARE_CTA_COUNT;

  return (
    <View style={styles.footer} onLayout={onLayout}>
      <View style={styles.leftGroup}>
        <Ionicons name="git-compare" size={metrics.icons.sm} color={colors.searchActions.compareActiveBg} />
        <View style={styles.countPill}><Text style={styles.countText} numberOfLines={1}>{slotsBadgeText}</Text></View>
        {!canOpenCompare ? (
          <Text style={styles.hintText} numberOfLines={1}>{t('pokedex.searchQuickActions.compareNeedOneMore')}</Text>
        ) : null}
      </View>

      {canOpenCompare ? (
        <TouchableOpacity
          style={styles.compareCta}
          activeOpacity={CTA_ACTIVE_OPACITY}
          onPress={onOpenCompare}
          accessibilityRole="button"
          accessibilityLabel={t('pokedex.searchQuickActions.openCompareA11y', { count: compareCount })}
        >
          <Text style={styles.compareCtaText} numberOfLines={1}>
            {t('pokedex.searchQuickActions.openCompareCta', { count: compareCount })}
          </Text>
          <Ionicons name="arrow-forward" size={metrics.icons.xs} color={colors.searchActions.compareActiveText} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping the contextual compare bridge lightweight inside the overlay
// Español: Exportación memoizada que mantiene ligero el puente contextual de comparativa en el buscador
export const PokemonSearchOverlayFooter = React.memo(PokemonSearchOverlayFooterComponent);
