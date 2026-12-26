import { StyleSheet } from 'react-native';
import {
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';
import { HOME_FAVORITE_CARD_GAP } from './HomeFavoriteCard.styles';

// English: Named geometry constants for the Favorites section header, carousel separator, and empty card
// Español: Constantes nombradas de geometría para la cabecera de Favoritos, separador y tarjeta vacía
const EMPTY_CARD_MIN_HEIGHT = 132;
const EMPTY_ICON_CIRCLE_SIZE = 42;
const HEADER_MIN_HEIGHT = 26;

// English: Builds reactive styles for HomeFavoritesCarousel using active theme colors and shadows
// Español: Construye estilos reactivos para HomeFavoritesCarousel con colores y sombras activos
export const createHomeFavoritesCarouselStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    section: {
      marginBottom: spacing.base,
    },
    headerRow: {
      minHeight: HEADER_MIN_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: metrics.screenHorizontalPadding,
      marginBottom: spacing.sm,
    },
    sectionTitle: {
      ...typography.sectionTitle,
      color: colors.textPrimary,
      flexShrink: 1,
    },
    seeAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xxs,
      flexShrink: 0,
    },
    seeAllText: {
      ...typography.bodyBold,
      color: colors.tertiary,
    },
    listContent: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingVertical: spacing.xxs,
    },
    separator: {
      width: HOME_FAVORITE_CARD_GAP,
    },
    emptyCard: {
      marginHorizontal: metrics.screenHorizontalPadding,
      minHeight: EMPTY_CARD_MIN_HEIGHT,
      borderRadius: radii.lg,
      backgroundColor: colors.surface,
      padding: spacing.base,
      gap: spacing.md,
      justifyContent: 'center',
      ...shadows.sm,
    },
    emptyTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    emptyIconCircle: {
      width: EMPTY_ICON_CIRCLE_SIZE,
      height: EMPTY_ICON_CIRCLE_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    emptyTextGroup: {
      flex: 1,
      minWidth: 0,
      gap: spacing.xxs,
    },
    emptyTitle: {
      ...typography.cardTitle,
      color: colors.textPrimary,
    },
    emptySubtitle: {
      ...typography.caption,
      color: colors.textMuted,
    },
    emptyCtaButton: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      borderRadius: radii.pill,
    },
    emptyCtaText: {
      ...typography.badge,
      color: colors.textInverse,
    },
  });
