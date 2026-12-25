import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants aligning ItemDetailCard with MoveDetailCard and AbilityDetailCard
// Español: Constantes nombradas de geometría alineando ItemDetailCard con MoveDetailCard y AbilityDetailCard
const CARD_MAX_WIDTH = 360;
const CLOSE_BUTTON_SIZE = 34;
const SPRITE_MEDALLION_SIZE = 50;
const SPRITE_IMAGE_SIZE = 38;
const POKEBALL_DECORATION_SIZE = 124;
const POKEBALL_DECORATION_OFFSET = -32;
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for ItemDetailCard using active theme colors and shadows
// Español: Construye estilos reactivos para ItemDetailCard usando colores y sombras activos del tema
export const createItemDetailCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    card: {
      width: '100%',
      maxWidth: CARD_MAX_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: radii.xxl,
      overflow: 'hidden',
      ...shadows.xl,
    },
    header: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.base,
      position: 'relative',
      overflow: 'hidden',
      flexShrink: 0,
    },
    pokeballDecoration: {
      position: 'absolute',
      top: POKEBALL_DECORATION_OFFSET,
      right: POKEBALL_DECORATION_OFFSET,
      width: POKEBALL_DECORATION_SIZE,
      height: POKEBALL_DECORATION_SIZE,
      borderRadius: POKEBALL_DECORATION_SIZE / 2,
      backgroundColor: colors.overlaySubtle,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    spriteMedallion: {
      width: SPRITE_MEDALLION_SIZE,
      height: SPRITE_MEDALLION_SIZE,
      borderRadius: radii.lg,
      backgroundColor: colors.overlayLight,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    spriteImage: { width: SPRITE_IMAGE_SIZE, height: SPRITE_IMAGE_SIZE },
    headerTextGroup: { flex: 1, minWidth: 0, gap: spacing.xs },
    title: { ...typography.sectionTitle, color: colors.textInverse },
    categoryPill: {
      alignSelf: 'flex-start',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.overlayLight,
    },
    categoryPillText: { ...typography.badge, color: colors.textInverse },
    closeButton: {
      width: CLOSE_BUTTON_SIZE,
      height: CLOSE_BUTTON_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.overlayLight,
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexShrink: 0,
    },
    bodyScroll: { flexGrow: 0, flexShrink: 1 },
    bodyContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.base, gap: spacing.base },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    priceLabel: { ...typography.caption, color: colors.textMuted, flexShrink: 0 },
    priceValue: { ...typography.bodyBold, color: colors.textPrimary, textAlign: 'right', flexShrink: 1 },
    priceValueMuted: { color: colors.textSubtle },
    description: { ...typography.body, color: colors.textSecondary },
    sectionBlock: { gap: spacing.xs },
    sectionTitle: { ...typography.caption, color: colors.textMuted },
    effectBox: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
    },
    effectText: { ...typography.caption, color: colors.textSecondary },
    attributesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    attributeChip: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    attributeText: { ...typography.micro, color: colors.textSecondary },
    retryButton: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radii.pill },
    retryButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });
