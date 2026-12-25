import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for defensive type profile cards and expandable badge rows
// Español: Constantes nombradas de geometría para tarjetas defensivas y filas desplegables de tipos
const CARD_BORDER_WIDTH = 1;
const SPRITE_SIZE = 30;
const MULTIPLIER_MIN_WIDTH = 34;

// English: Builds reactive styles for CompareDefensesSection using active theme colors
// Español: Construye estilos reactivos para CompareDefensesSection usando colores activos del tema
export const createCompareDefensesSectionStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    section: { gap: spacing.sm },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary },
    list: { gap: spacing.sm },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.sm,
    },
    cardTop: { borderColor: colors.compare.winnerAccent },
    cardTie: { borderColor: colors.compare.tieAccent },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    identityGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minWidth: 0 },
    sprite: { width: SPRITE_SIZE, height: SPRITE_SIZE, borderRadius: radii.pill, backgroundColor: colors.spriteBackdrop, flexShrink: 0 },
    nameBlock: { flex: 1, minWidth: 0, gap: spacing.xxs },
    pokemonName: { ...typography.bodyBold, color: colors.textPrimary },
    typesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    scoreBlock: { alignItems: 'flex-end', gap: spacing.xxs, flexShrink: 0 },
    solidityPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    solidityText: { ...typography.micro, color: colors.textPrimary },
    leaderBadge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.compare.winnerAccent,
    },
    leaderBadgeTie: { backgroundColor: colors.compare.tieAccent },
    leaderBadgeText: { ...typography.micro, color: colors.textInverse },
    countersRow: { flexDirection: 'row', gap: spacing.xs },
    counterTile: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.xxs,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      gap: spacing.xxs,
    },
    counterValue: { ...typography.bodyBold, color: colors.textPrimary },
    counterValueMuted: { color: colors.textSubtle },
    counterLabel: { ...typography.micro, color: colors.textMuted, textAlign: 'center' },
    toggleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.xs,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
    },
    toggleText: { ...typography.caption, color: colors.compare.winnerAccent },
    breakdownList: { gap: spacing.xs, paddingTop: spacing.xs, borderTopWidth: CARD_BORDER_WIDTH, borderTopColor: colors.border },
    bucketRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
    multiplierPill: {
      minWidth: MULTIPLIER_MIN_WIDTH,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      alignItems: 'center',
      flexShrink: 0,
    },
    multiplierText: { ...typography.micro, color: colors.textInverse },
    bucketBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, flex: 1 },
  });
