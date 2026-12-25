import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for 1v1 STAB matchup banners and 3-5 advantage chips
// Español: Constantes nombradas de geometría para cruces STAB 1v1 y chips de ventaja de 3 a 5 Pokémon
const CARD_BORDER_WIDTH = 1;
const MINI_SPRITE_SIZE = 24;
const ROW_SPRITE_SIZE = 28;
const MULTIPLIER_MIN_WIDTH = 36;

// English: Builds reactive styles for CompareHeadToHeadSection using active theme colors
// Español: Construye estilos reactivos para CompareHeadToHeadSection usando colores activos
export const createCompareHeadToHeadSectionStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    section: { gap: spacing.sm },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.sm,
    },
    pairBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.md,
      backgroundColor: colors.compare.winnerSurface,
    },
    pairBannerText: { ...typography.badge, color: colors.compare.winnerAccent, flex: 1 },
    pairBannerTextEven: { color: colors.compare.tieAccent },
    pairEdgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      padding: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    pairActors: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1, minWidth: 0 },
    miniSprite: { width: MINI_SPRITE_SIZE, height: MINI_SPRITE_SIZE, flexShrink: 0 },
    actorName: { ...typography.caption, color: colors.textPrimary, flexShrink: 1 },
    edgeOutcome: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 0 },
    multiplierBadge: {
      minWidth: MULTIPLIER_MIN_WIDTH,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      alignItems: 'center',
    },
    multiplierText: { ...typography.micro, color: colors.textInverse },
    neutralRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, paddingVertical: spacing.xs },
    neutralText: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
    groupList: { gap: spacing.sm },
    groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    rowSprite: { width: ROW_SPRITE_SIZE, height: ROW_SPRITE_SIZE, borderRadius: radii.pill, backgroundColor: colors.spriteBackdrop, flexShrink: 0 },
    groupName: { ...typography.bodyBold, color: colors.textPrimary, flex: 1, minWidth: 0 },
    strongLabel: { ...typography.micro, color: colors.textMuted },
    chipsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    advantageChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    chipName: { ...typography.caption, color: colors.textPrimary },
    noAdvantageHint: { ...typography.caption, color: colors.textSubtle },
  });
