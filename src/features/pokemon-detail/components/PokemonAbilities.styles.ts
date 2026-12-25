import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for wrapping interactive ability chips on narrow screens
// Español: Constantes nombradas de geometría para chips envolventes interactivos de habilidades
const CHIP_BORDER_WIDTH = 1;
const HIDDEN_BORDER_WIDTH = 1.5;
const CHIP_MIN_WIDTH = 144;

// English: Builds reactive flat styles for PokemonAbilities using active theme colors
// Español: Construye estilos planos reactivos para PokemonAbilities usando colores activos
export const createPokemonAbilitiesStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    section: { marginBottom: spacing.lg },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary, marginBottom: spacing.sm },
    chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    abilityChip: {
      flexGrow: 1,
      minWidth: CHIP_MIN_WIDTH,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      borderWidth: CHIP_BORDER_WIDTH,
      borderColor: colors.border,
    },
    abilityChipHidden: { borderWidth: HIDDEN_BORDER_WIDTH, borderColor: colors.abilityHidden },
    chipContent: { flex: 1, minWidth: 0, gap: spacing.xs },
    abilityName: { ...typography.bodyBold, color: colors.textPrimary },
    normalBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CHIP_BORDER_WIDTH,
      borderColor: colors.border,
    },
    normalBadgeText: { ...typography.micro, color: colors.textMuted },
    hiddenBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: spacing.xxs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.abilityHidden,
    },
    hiddenBadgeText: { ...typography.micro, color: colors.textInverse },
  });
