import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants aligning MoveDetailCard with Dexter's Quick Preview Card language
// Español: Constantes nombradas de geometría alineando MoveDetailCard con el lenguaje visual de Quick Preview Card
const CARD_MAX_WIDTH = 360;
const CLOSE_BUTTON_SIZE = 34;
const POKEBALL_DECORATION_SIZE = 124;
const POKEBALL_DECORATION_OFFSET = -32;
const DIVIDER_THICKNESS = 1;
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for MoveDetailCard using active theme colors and shadows
// Español: Construye estilos reactivos para MoveDetailCard usando colores y sombras activos
export const createMoveDetailCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    card: {
      width: '100%',
      maxWidth: CARD_MAX_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: radii.xxl,
      overflow: 'hidden',
      ...shadows.xl,
    },
    header: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.base,
      position: 'relative',
      overflow: 'hidden',
      flexShrink: 0,
    },
    pokeballDecoration: {
      position: 'absolute',
      top: POKEBALL_DECORATION_OFFSET,
      right: POKEBALL_DECORATION_OFFSET,
      width: POKEBALL_DECORATION_SIZE,
      height: POKEBALL_DECORATION_SIZE,
      borderRadius: POKEBALL_DECORATION_SIZE / 2,
      backgroundColor: colors.overlaySubtle,
    },
    headerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
    title: { ...typography.sectionTitle, color: colors.textInverse, flex: 1 },
    closeButton: {
      width: CLOSE_BUTTON_SIZE,
      height: CLOSE_BUTTON_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.overlayLight,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    badgesRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
    categoryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
    },
    translucentPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.overlayLight,
    },
    pillText: { ...typography.badge, color: colors.textInverse },
    statsBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceSubtle,
      borderBottomWidth: DIVIDER_THICKNESS,
      borderBottomColor: colors.border,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      flexShrink: 0,
    },
    statItem: { flex: 1, alignItems: 'center', gap: spacing.xxs },
    statDivider: { width: DIVIDER_THICKNESS, alignSelf: 'stretch', backgroundColor: colors.border },
    statLabel: { ...typography.micro, color: colors.textMuted },
    statValue: { ...typography.cardTitle, color: colors.textPrimary },
    statValueMuted: { color: colors.textSubtle },
    bodyScroll: { flexGrow: 0, flexShrink: 1 },
    bodyContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.base, gap: spacing.base },
    description: { ...typography.body, color: colors.textSecondary },
    sectionBlock: { gap: spacing.xs },
    sectionTitle: { ...typography.caption, color: colors.textMuted },
    effectBox: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.md,
    },
    effectText: { ...typography.caption, color: colors.textSecondary },
    mechanicsBox: {
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    mechanicRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    mechanicRowDivider: { borderBottomWidth: DIVIDER_THICKNESS, borderBottomColor: colors.border },
    mechanicLabel: { ...typography.caption, color: colors.textMuted, flexShrink: 0 },
    mechanicValue: { ...typography.caption, color: colors.textPrimary, flex: 1, textAlign: 'right' },
    retryButton: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radii.pill },
    retryButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });
