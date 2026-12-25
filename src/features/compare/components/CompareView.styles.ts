import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for CompareView layout, banners, and guided empty cards
// Español: Constantes nombradas de geometría para el layout, avisos y tarjetas guiadas de CompareView
const CARD_BORDER_WIDTH = 1;
const SINGLE_SPRITE_SIZE = 72;
const ERROR_SPRITE_SIZE = 34;

// English: Builds reactive styles for CompareView using active theme colors
// Español: Construye estilos reactivos para CompareView usando colores activos del tema
export const createCompareViewStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceAlt },
    clearButton: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    clearButtonText: { ...typography.caption, color: colors.textSecondary },
    scrollContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.lg },
    ctaButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      borderRadius: radii.pill,
      backgroundColor: colors.categories.compare,
    },
    ctaButtonText: { ...typography.bodyBold, color: colors.textInverse },
    singleCard: {
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radii.xl,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.xl,
      gap: spacing.md,
    },
    singleSprite: {
      width: SINGLE_SPRITE_SIZE,
      height: SINGLE_SPRITE_SIZE,
      borderRadius: SINGLE_SPRITE_SIZE / 2,
      backgroundColor: colors.spriteBackdrop,
    },
    singleName: { ...typography.sectionTitle, color: colors.textPrimary, textAlign: 'center' },
    singleTypesRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
    guideTitle: { ...typography.cardTitle, color: colors.textPrimary, textAlign: 'center' },
    guideSubtitle: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
    partialBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.compare.winnerSurface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.compare.tieAccent,
    },
    partialBannerText: { ...typography.caption, color: colors.textPrimary, flex: 1 },
    errorCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.danger,
    },
    errorLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minWidth: 0 },
    errorSprite: { width: ERROR_SPRITE_SIZE, height: ERROR_SPRITE_SIZE, flexShrink: 0 },
    errorTextGroup: { flex: 1, minWidth: 0 },
    errorName: { ...typography.bodyBold, color: colors.textPrimary },
    errorMessage: { ...typography.caption, color: colors.danger },
    retryPill: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.categories.compare,
      flexShrink: 0,
    },
    retryPillText: { ...typography.micro, color: colors.textInverse },
  });
