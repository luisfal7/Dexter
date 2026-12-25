import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Shared geometry constants keeping circular medallion framing uniform across pixel-art and HD artwork
// Español: Constantes geométricas compartidas que mantienen uniforme el encuadre circular entre pixel-art y arte HD
const MEDALLION_SIZE = 120;
const MEDALLION_BORDER_WIDTH = 4;
const MEDALLION_OVERLAP = -40;
const NAV_BUTTON_SIZE = 34;
const NAV_BUTTON_BORDER_WIDTH = 1;
const DOT_HEIGHT = 6;
const DOT_INACTIVE_WIDTH = 6;
const DOT_ACTIVE_WIDTH = 14;
const COUNTER_BORDER_WIDTH = 1;
const VIRTUAL_SLOT_COUNT = 3;

// English: Exact inner stage step width shared by the 3-slot Reanimated track and swipe thresholds
// Español: Ancho exacto del escenario interno compartido por la pista de 3 slots de Reanimated y los umbrales de deslizamiento
export const SPRITE_STAGE_STEP = MEDALLION_SIZE - MEDALLION_BORDER_WIDTH * 2;

// English: Builds reactive styles for PokemonSpriteCarousel using active theme colors, shadows, and spriteBackdrop
// Español: Construye estilos reactivos para PokemonSpriteCarousel usando colores, sombras y spriteBackdrop
export const createPokemonSpriteCarouselStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    section: { alignItems: 'center', marginTop: MEDALLION_OVERLAP, marginBottom: spacing.sm },
    carouselRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      gap: spacing.lg,
    },
    navButton: {
      width: NAV_BUTTON_SIZE,
      height: NAV_BUTTON_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: NAV_BUTTON_BORDER_WIDTH,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      ...shadows.sm,
    },
    medallion: {
      width: MEDALLION_SIZE,
      height: MEDALLION_SIZE,
      borderRadius: radii.pill,
      backgroundColor: colors.surface,
      borderWidth: MEDALLION_BORDER_WIDTH,
      borderColor: colors.surfaceSubtle,
      justifyContent: 'center',
      alignItems: 'center',
      ...shadows.md,
    },
    medallionClip: {
      width: SPRITE_STAGE_STEP,
      height: SPRITE_STAGE_STEP,
      borderRadius: radii.pill,
      backgroundColor: colors.spriteBackdrop,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    track: {
      flexDirection: 'row',
      width: SPRITE_STAGE_STEP * VIRTUAL_SLOT_COUNT,
      height: SPRITE_STAGE_STEP,
      marginLeft: -SPRITE_STAGE_STEP,
    },
    spriteSlot: {
      width: SPRITE_STAGE_STEP,
      height: SPRITE_STAGE_STEP,
      padding: spacing.base,
      justifyContent: 'center',
      alignItems: 'center',
    },
    spriteImage: { width: '100%', height: '100%' },
    caption: {
      ...typography.micro,
      color: colors.textSubtle,
      marginTop: spacing.xs,
      paddingHorizontal: spacing.lg,
      textAlign: 'center',
    },
    indicatorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    dotsContainer: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    dot: {
      width: DOT_INACTIVE_WIDTH,
      height: DOT_HEIGHT,
      borderRadius: radii.pill,
      backgroundColor: colors.borderStrong,
    },
    dotActive: { width: DOT_ACTIVE_WIDTH },
    counterPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: COUNTER_BORDER_WIDTH,
      borderColor: colors.border,
    },
    counterText: { ...typography.micro, color: colors.textMuted },
  });
