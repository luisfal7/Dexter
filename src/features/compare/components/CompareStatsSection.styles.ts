import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for grouped horizontal comparison bars supporting 2 to 5 Pokémon
// Español: Constantes nombradas de geometría para barras horizontales agrupadas que soportan de 2 a 5 Pokémon
const CARD_BORDER_WIDTH = 1;
const ROW_SPRITE_SIZE = 22;
const NAME_COLUMN_WIDTH = 84;
const BAR_TRACK_HEIGHT = 8;
const VALUE_MIN_WIDTH = 34;

// English: Builds reactive styles for CompareStatsSection using active theme colors
// Español: Construye estilos reactivos para CompareStatsSection usando colores activos del tema
export const createCompareStatsSectionStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    section: { gap: spacing.sm },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary },
    list: { gap: spacing.sm },
    statCard: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.xs,
    },
    totalCard: { borderColor: colors.compare.winnerAccent },
    statHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      marginBottom: spacing.xxs,
    },
    statTitle: { ...typography.bodyBold, color: colors.textPrimary },
    leaderPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.compare.winnerSurface,
    },
    leaderPillText: { ...typography.micro, color: colors.compare.winnerAccent },
    leaderPillTextTie: { color: colors.compare.tieAccent },
    pokemonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.sm,
    },
    pokemonRowWinner: { backgroundColor: colors.compare.winnerSurface },
    pokemonSprite: { width: ROW_SPRITE_SIZE, height: ROW_SPRITE_SIZE, flexShrink: 0 },
    pokemonName: { ...typography.caption, color: colors.textSecondary, width: NAME_COLUMN_WIDTH, flexShrink: 0 },
    pokemonNameWinner: { ...typography.badge, color: colors.textPrimary },
    barTrack: {
      flex: 1,
      height: BAR_TRACK_HEIGHT,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
      overflow: 'hidden',
    },
    barFill: { height: '100%', borderRadius: radii.pill },
    valueGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: spacing.xxs,
      minWidth: VALUE_MIN_WIDTH,
      flexShrink: 0,
    },
    valueText: { ...typography.caption, color: colors.textSecondary, textAlign: 'right' },
    valueTextWinner: { ...typography.badge, color: colors.compare.winnerAccent },
    valueTextTie: { color: colors.compare.tieAccent },
  });
