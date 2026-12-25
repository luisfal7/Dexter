import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for the Pokémon breeding profile card and gender bar
// Español: Constantes nombradas de geometría para la tarjeta de crianza Pokémon y la barra de género
const CARD_BORDER_WIDTH = 1;
const DIVIDER_HEIGHT = 1;
const GENDER_BAR_HEIGHT = 8;
const GENDERLESS_DOT_SIZE = 8;

// English: Builds reactive flat styles for PokemonBreeding using active theme colors
// Español: Construye estilos planos reactivos para PokemonBreeding usando colores activos
export const createPokemonBreedingStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    section: { marginBottom: spacing.lg },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary, marginBottom: spacing.sm },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    row: { paddingHorizontal: spacing.base, paddingVertical: spacing.md, gap: spacing.xs },
    inlineRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: spacing.sm,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
    },
    rowDivider: { borderBottomWidth: DIVIDER_HEIGHT, borderBottomColor: colors.border },
    rowLabel: { ...typography.caption, color: colors.textMuted, flexShrink: 0 },
    rowValue: { ...typography.bodyBold, color: colors.textPrimary, flexShrink: 1, textAlign: 'right' },
    rowValueMuted: { color: colors.textSubtle },
    genderBarTrack: {
      flexDirection: 'row',
      width: '100%',
      height: GENDER_BAR_HEIGHT,
      borderRadius: radii.pill,
      overflow: 'hidden',
      backgroundColor: colors.surfaceMuted,
      marginTop: spacing.xxs,
    },
    genderBarMale: { height: GENDER_BAR_HEIGHT, backgroundColor: colors.gender.male },
    genderBarFemale: { height: GENDER_BAR_HEIGHT, backgroundColor: colors.gender.female },
    genderLabelsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginTop: spacing.xxs,
    },
    maleRatioText: { ...typography.caption, color: colors.gender.male },
    femaleRatioText: { ...typography.caption, color: colors.gender.female },
    genderlessPill: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    genderlessDot: {
      width: GENDERLESS_DOT_SIZE,
      height: GENDERLESS_DOT_SIZE,
      borderRadius: GENDERLESS_DOT_SIZE / 2,
      backgroundColor: colors.gender.neutral,
    },
    pillGroup: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: spacing.xs,
      flex: 1,
    },
    eggPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    eggPillText: { ...typography.caption, color: colors.textSecondary },
  });
