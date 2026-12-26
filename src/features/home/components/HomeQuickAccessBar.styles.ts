import { StyleSheet } from 'react-native';
import {
  fontWeights,
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
} from '@/shared/theme';

// English: Named geometry constants calibrating ~3.6 visible quick-access cards (peek) on 360dp screens
// Español: Constantes nombradas de geometría que calibran ~3.6 tarjetas visibles (peek) en pantallas de 360dp
const CARD_WIDTH = 84;
const CARD_HEIGHT = 82;
const CARD_GAP = 10;
const CARD_PADDING_HORIZONTAL = 6;
const CARD_PADDING_VERTICAL = 10;
const CARD_BORDER_WIDTH = 1;
const CARD_CONTENT_GAP = 6;
const LABEL_LINE_HEIGHT = 13;
const COMPARE_BADGE_SIZE = 18;
const COMPARE_BADGE_OFFSET = 6;
const COMPARE_BADGE_FONT_SIZE = 9;

// English: Builds reactive flat-border styles (elevation 0) for HomeQuickAccessBar (Android Fabric safe)
// Español: Construye estilos reactivos de borde plano (elevation 0) para HomeQuickAccessBar (seguros en Android)
export const createHomeQuickAccessBarStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    scrollView: {
      marginBottom: spacing.lg,
    },
    contentContainer: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      gap: CARD_GAP,
    },
    card: {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      paddingHorizontal: CARD_PADDING_HORIZONTAL,
      paddingVertical: CARD_PADDING_VERTICAL,
      alignItems: 'center',
      justifyContent: 'center',
      gap: CARD_CONTENT_GAP,
      elevation: 0,
      position: 'relative',
    },
    label: {
      ...typography.micro,
      lineHeight: LABEL_LINE_HEIGHT,
      textAlign: 'center',
    },
    compareBadge: {
      position: 'absolute',
      top: COMPARE_BADGE_OFFSET,
      right: COMPARE_BADGE_OFFSET,
      width: COMPARE_BADGE_SIZE,
      height: COMPARE_BADGE_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.categories.compare,
      alignItems: 'center',
      justifyContent: 'center',
    },
    compareBadgeText: {
      fontSize: COMPARE_BADGE_FONT_SIZE,
      fontWeight: fontWeights.bold,
      color: colors.textInverse,
      includeFontPadding: false,
    },
  });
