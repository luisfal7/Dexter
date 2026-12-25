import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named border width constants distinguishing extreme (4x/1/4x/0x) from standard (2x/1/2x) chips
// Español: Constantes nombradas de borde que distinguen fichas extremas (4x/¼x/0x) de estándar (2x/½x)
const STANDARD_CHIP_BORDER_WIDTH = 1;
const EXTREME_CHIP_BORDER_WIDTH = 1.5;

// English: Builds reactive flat styles for PokemonTypeMatchups using active theme colors
// Español: Construye estilos planos reactivos para PokemonTypeMatchups usando colores activos
export const createPokemonTypeMatchupsStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    section: { marginTop: spacing.lg },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary, marginBottom: spacing.sm },
    groupCard: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: STANDARD_CHIP_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.base,
      gap: spacing.base,
    },
    groupBlock: { gap: spacing.xs },
    groupHeader: { ...typography.caption, color: colors.textMuted },
    chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    typeChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingVertical: spacing.xs,
      paddingLeft: spacing.xs,
      paddingRight: spacing.sm,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: STANDARD_CHIP_BORDER_WIDTH,
      borderColor: colors.border,
    },
    typeChipExtreme: { borderWidth: EXTREME_CHIP_BORDER_WIDTH, backgroundColor: colors.surface },
    typeLabel: { ...typography.caption, color: colors.textPrimary },
    multiplierPill: {
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
    },
    multiplierTextStandard: { ...typography.micro },
    multiplierTextExtreme: { ...typography.micro, color: colors.textInverse },
  });
