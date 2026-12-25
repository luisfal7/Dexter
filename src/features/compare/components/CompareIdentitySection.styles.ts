import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for combat identity cards, ability chips, and profile buttons
// Español: Constantes nombradas de geometría para tarjetas de identidad, chips de habilidad y botones de ficha
const CARD_BORDER_WIDTH = 1;
const SPRITE_SIZE = 38;

// English: Builds reactive styles for CompareIdentitySection using active theme colors and spriteBackdrop
// Español: Construye estilos reactivos para CompareIdentitySection con colores activos y spriteBackdrop
export const createCompareIdentitySectionStyles = (colors: ColorPalette) =>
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
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    identityGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minWidth: 0 },
    sprite: {
      width: SPRITE_SIZE,
      height: SPRITE_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.spriteBackdrop,
      flexShrink: 0,
    },
    titleBlock: { flex: 1, minWidth: 0, gap: spacing.xxs },
    nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs },
    pokemonName: { ...typography.bodyBold, color: colors.textPrimary, flexShrink: 1 },
    specialBadge: { paddingHorizontal: spacing.xs, paddingVertical: spacing.xxs, borderRadius: radii.pill },
    specialBadgeText: { ...typography.micro, color: colors.textInverse },
    genusText: { ...typography.caption, color: colors.textMuted },
    detailButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xxs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.compare.winnerSurface,
      flexShrink: 0,
    },
    detailButtonText: { ...typography.micro, color: colors.compare.winnerAccent },
    typesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    metricsRow: { flexDirection: 'row', gap: spacing.sm },
    metricTile: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      gap: spacing.xs,
    },
    metricLabel: { ...typography.micro, color: colors.textMuted },
    metricValue: { ...typography.caption, color: colors.textPrimary },
    abilitiesBlock: { gap: spacing.xs },
    abilitiesTitle: { ...typography.micro, color: colors.textMuted },
    abilitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    abilityChip: {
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
    abilityChipHidden: { borderColor: colors.abilityHidden },
    abilityName: { ...typography.caption, color: colors.textPrimary },
    hiddenTag: {
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.abilityHidden,
    },
    hiddenTagText: { ...typography.micro, color: colors.textInverse },
    noAbilitiesText: { ...typography.caption, color: colors.textSubtle },
  });
