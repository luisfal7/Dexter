import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants keeping the 2-5 slot dock compact and thumb-friendly on 360dp screens
// Español: Constantes nombradas de geometría que mantienen el dock de 2-5 slots compacto y cómodo en 360dp
const SLOT_WIDTH = 78;
const SLOT_HEIGHT = 86;
const AVATAR_SIZE = 44;
const SPRITE_SIZE = 34;
const AVATAR_BORDER_WIDTH = 2;
const REMOVE_BUTTON_SIZE = 20;
const REMOVE_BUTTON_OFFSET = 4;
const SWAP_BADGE_SIZE = 16;
const CARD_BORDER_WIDTH = 1;

// English: Builds reactive styles for CompareSlotBar using active theme colors and spriteBackdrop
// Español: Construye estilos reactivos para CompareSlotBar usando colores activos y spriteBackdrop
export const createCompareSlotBarStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    dockContainer: {
      backgroundColor: colors.surface,
      borderBottomWidth: CARD_BORDER_WIDTH,
      borderBottomColor: colors.border,
      paddingTop: spacing.xs,
      paddingBottom: spacing.sm,
      gap: spacing.xs,
    },
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
    countBadge: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs, borderRadius: radii.pill, backgroundColor: colors.compare.winnerSurface },
    countText: { ...typography.micro, color: colors.compare.winnerAccent },
    slotsContent: { paddingHorizontal: spacing.lg, gap: spacing.sm, alignItems: 'center' },
    slotWrapper: { width: SLOT_WIDTH, height: SLOT_HEIGHT, position: 'relative' },
    slotBody: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surfaceSubtle,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      padding: spacing.xs,
      gap: spacing.xs,
    },
    slotBodyError: { borderColor: colors.danger },
    avatarRing: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
      borderWidth: AVATAR_BORDER_WIDTH,
      backgroundColor: colors.spriteBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    spriteImage: { width: SPRITE_SIZE, height: SPRITE_SIZE },
    swapBadge: {
      position: 'absolute',
      right: -spacing.xxs,
      bottom: -spacing.xxs,
      width: SWAP_BADGE_SIZE,
      height: SWAP_BADGE_SIZE,
      borderRadius: SWAP_BADGE_SIZE / 2,
      backgroundColor: colors.surface,
      borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    slotName: { ...typography.micro, color: colors.textPrimary, textAlign: 'center' },
    removeButton: {
      position: 'absolute',
      top: REMOVE_BUTTON_OFFSET,
      right: REMOVE_BUTTON_OFFSET,
      zIndex: 2,
      width: REMOVE_BUTTON_SIZE,
      height: REMOVE_BUTTON_SIZE,
      borderRadius: REMOVE_BUTTON_SIZE / 2,
      backgroundColor: colors.surfaceMuted,
      justifyContent: 'center',
      alignItems: 'center',
    },
    addSlotButton: {
      width: SLOT_WIDTH,
      height: SLOT_HEIGHT,
      borderRadius: radii.md,
      borderWidth: CARD_BORDER_WIDTH,
      borderStyle: 'dashed',
      borderColor: colors.compare.slotBorder,
      backgroundColor: colors.compare.slotEmptyBg,
      justifyContent: 'center',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.xs,
    },
    addSlotLabel: { ...typography.micro, color: colors.compare.winnerAccent, textAlign: 'center' },
    limitBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      marginHorizontal: spacing.lg,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.sm,
      backgroundColor: colors.compare.winnerSurface,
    },
    limitBannerText: { ...typography.micro, color: colors.compare.winnerAccent, flex: 1 },
  });
