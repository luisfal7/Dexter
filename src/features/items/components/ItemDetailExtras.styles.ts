import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for TM/HM move cards and navigable wild Pokémon chips
// Español: Constantes nombradas de geometría para tarjetas de MT/MO y chips navegables de Pokémon salvajes
const CARD_BORDER_WIDTH = 1;
const DIVIDER_THICKNESS = 1;
const POKEMON_SPRITE_SIZE = 32;

// English: Builds reactive flat styles for ItemDetailExtras using active theme colors
// Español: Construye estilos planos reactivos para ItemDetailExtras usando colores activos del tema
export const createItemDetailExtrasStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: { gap: spacing.base },
    sectionBlock: { gap: spacing.xs },
    sectionTitle: { ...typography.caption, color: colors.textMuted },
    sectionHint: { ...typography.micro, color: colors.textSubtle },
    machineCard: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.sm,
    },
    machineHeader: { gap: spacing.xxs },
    teachesLabel: { ...typography.micro, color: colors.textMuted },
    moveName: { ...typography.cardTitle, color: colors.textPrimary },
    badgesRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
    categoryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xxs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
    },
    categoryBadgeText: { ...typography.micro, color: colors.textInverse },
    metricsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: spacing.sm,
      borderTopWidth: DIVIDER_THICKNESS,
      borderTopColor: colors.border,
    },
    metricItem: { flex: 1, alignItems: 'center', gap: spacing.xxs },
    metricDivider: { width: DIVIDER_THICKNESS, alignSelf: 'stretch', backgroundColor: colors.border },
    metricLabel: { ...typography.micro, color: colors.textMuted },
    metricValue: { ...typography.bodyBold, color: colors.textPrimary },
    metricValueMuted: { color: colors.textSubtle },
    pokemonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    pokemonChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    pokemonSprite: {
      width: POKEMON_SPRITE_SIZE,
      height: POKEMON_SPRITE_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.spriteBackdrop,
    },
    pokemonName: { ...typography.caption, color: colors.textPrimary },
    rarityPill: {
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
    },
    rarityText: { ...typography.micro, color: colors.textMuted },
  });
