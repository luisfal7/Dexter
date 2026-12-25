import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for the berry cultivation grid and flavor potency bars
// Español: Constantes nombradas de geometría para la grilla de cultivo y barras de potencia de sabores
const CARD_BORDER_WIDTH = 1;
const FLAVOR_BAR_HEIGHT = 8;
const FLAVOR_LABEL_WIDTH = 72;
const FLAVOR_VALUE_MIN_WIDTH = 24;

// English: Builds reactive styles for BerryProfileSection using active theme colors
// Español: Construye estilos reactivos para BerryProfileSection usando colores activos del tema
export const createBerryProfileSectionStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    sectionBlock: { gap: spacing.xs },
    sectionTitle: { ...typography.caption, color: colors.textMuted },
    card: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.md,
    },
    statsGrid: { gap: spacing.sm },
    statsRow: { flexDirection: 'row', gap: spacing.sm },
    statTile: {
      flex: 1,
      minWidth: 0,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.sm,
      gap: spacing.xxs,
    },
    statLabel: { ...typography.micro, color: colors.textMuted },
    statValue: { ...typography.bodyBold, color: colors.textPrimary },
    statSubValue: { ...typography.micro, color: colors.textSubtle },
    naturalGiftRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    naturalGiftLabel: { ...typography.caption, color: colors.textMuted },
    naturalGiftValues: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
    powerPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
    },
    powerText: { ...typography.micro, color: colors.textPrimary },
    flavorsBlock: { gap: spacing.sm },
    flavorsTitle: { ...typography.caption, color: colors.textMuted },
    flavorsList: { gap: spacing.xs },
    flavorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    flavorLabel: { ...typography.caption, color: colors.textSecondary, width: FLAVOR_LABEL_WIDTH, flexShrink: 0 },
    flavorTrack: {
      flex: 1,
      height: FLAVOR_BAR_HEIGHT,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
      overflow: 'hidden',
    },
    flavorFill: { height: '100%', borderRadius: radii.pill },
    flavorValue: { ...typography.micro, color: colors.textPrimary, minWidth: FLAVOR_VALUE_MIN_WIDTH, textAlign: 'right' },
    inactiveFlavorsText: { ...typography.micro, color: colors.textSubtle },
    noFlavorsText: { ...typography.caption, color: colors.textSubtle },
  });
