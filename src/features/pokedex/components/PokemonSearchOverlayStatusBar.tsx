import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  metrics,
  spacing,
  typography,
  useTheme,
  useThemedStyles,
  type ColorPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

// English: Touch feedback opacity and hairline border constants for the search status bar
// Español: Constantes de opacidad táctil y borde para la barra de estado del buscador
const DISMISS_ACTIVE_OPACITY = 0.7;
const DIVIDER_HEIGHT = 1;

// English: Strictly typed props for the private PokemonSearchOverlayStatusBar subcomponent
// Español: Props estrictamente tipadas para el subcomponente privado PokemonSearchOverlayStatusBar
export interface PokemonSearchOverlayStatusBarProps {
  showLimitBanner: boolean;
  maxCompareSlots: number;
  onDismissLimitBanner: () => void;
  showMetaBar: boolean;
  shownCount: number;
  totalMatches: number;
  onLayout: (event: LayoutChangeEvent) => void;
}

// English: Builds reactive styles for PokemonSearchOverlayStatusBar from the active ColorPalette
// Español: Construye estilos reactivos para PokemonSearchOverlayStatusBar desde la ColorPalette activa
const createSearchOverlayStatusBarStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    limitBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: colors.searchActions.limitBannerBg,
      borderBottomWidth: DIVIDER_HEIGHT,
      borderBottomColor: colors.searchActions.limitBannerBorder,
    },
    limitText: { ...typography.caption, color: colors.searchActions.limitBannerText, flex: 1 },
    metaBar: {
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      backgroundColor: colors.surfaceSubtle,
      borderBottomWidth: DIVIDER_HEIGHT,
      borderBottomColor: colors.border,
    },
    metaText: { ...typography.caption, color: colors.textMuted },
  });

// English: Private measured status bar combining the friendly max-5 compare notice and results count strip
// Español: Barra de estado privada medida que combina el aviso amable de límite 5 y el conteo de resultados
const PokemonSearchOverlayStatusBarComponent: React.FC<PokemonSearchOverlayStatusBarProps> = ({
  showLimitBanner, maxCompareSlots, onDismissLimitBanner, showMetaBar, shownCount, totalMatches, onLayout,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createSearchOverlayStatusBarStyles);

  if (!showLimitBanner && !showMetaBar) return null;

  return (
    <View onLayout={onLayout}>
      {showLimitBanner ? (
        <View style={styles.limitBanner} accessibilityLiveRegion="polite">
          <Ionicons name="information-circle-outline" size={metrics.icons.sm} color={colors.searchActions.limitBannerText} />
          <Text style={styles.limitText} numberOfLines={2}>
            {t('pokedex.searchQuickActions.compareLimitReached', { max: maxCompareSlots })}
          </Text>
          <TouchableOpacity activeOpacity={DISMISS_ACTIVE_OPACITY} onPress={onDismissLimitBanner} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityLabel={t('common.close')}>
            <Ionicons name="close" size={metrics.icons.sm} color={colors.searchActions.limitBannerText} />
          </TouchableOpacity>
        </View>
      ) : null}

      {showMetaBar ? (
        <View style={styles.metaBar}>
          <Text style={styles.metaText}>{t('pokedex.searchResultsCount', { shown: shownCount, total: totalMatches })}</Text>
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping measured overlay banners lightweight while typing
// Español: Exportación memoizada que mantiene ligeros los avisos medidos del buscador al escribir
export const PokemonSearchOverlayStatusBar = React.memo(PokemonSearchOverlayStatusBarComponent);
