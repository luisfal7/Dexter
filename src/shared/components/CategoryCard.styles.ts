import { StyleSheet } from 'react-native';
import {
  metrics,
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named layout constants for decorative Pokéball overlay geometry inside CategoryCard
// Español: Constantes nombradas de diseño para la geometría decorativa de Pokéball en CategoryCard
const DECORATIVE_CIRCLE_SIZE = 60;
const DECORATIVE_CIRCLE_OFFSET = -15;
const POKEBALL_CONTAINER_SIZE = 60;
const POKEBALL_CONTAINER_OFFSET = -10;
const POKEBALL_RING_SIZE = 50;
const POKEBALL_CENTER_SIZE = 16;
const POKEBALL_CENTER_OFFSET = 17;
const POKEBALL_OVERLAY_OPACITY = 0.3;

// English: Builds themed CategoryCard styles separating outer elevation from inner clipped surface for Android
// Español: Construye estilos de CategoryCard separando la elevación externa del recorte interno para Android
export const createCategoryCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    container: {
      height: metrics.categoryCardHeight,
      borderRadius: radii.lg,
      marginBottom: spacing.base,
      ...shadows.lg,
      borderWidth: 0,
      borderColor: colors.transparent,
    },
    clipSurface: {
      flex: 1,
      borderRadius: radii.lg,
      paddingHorizontal: spacing.lg,
      justifyContent: 'center',
      overflow: 'hidden',
      position: 'relative',
    },
    content: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.xs,
    },
    title: {
      ...typography.cardTitle,
      color: colors.textInverse,
      flexShrink: 1,
    },
    trailingGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      flexShrink: 0,
    },
    badge: {
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      backgroundColor: colors.overlayLight,
    },
    badgeText: {
      ...typography.micro,
      color: colors.textInverse,
    },
    decorativeCircle: {
      position: 'absolute',
      left: DECORATIVE_CIRCLE_OFFSET,
      top: DECORATIVE_CIRCLE_OFFSET,
      width: DECORATIVE_CIRCLE_SIZE,
      height: DECORATIVE_CIRCLE_SIZE,
      borderRadius: DECORATIVE_CIRCLE_SIZE / 2,
      backgroundColor: colors.overlayLight,
    },
    pokeballOverlay: {
      position: 'absolute',
      right: POKEBALL_CONTAINER_OFFSET,
      top: POKEBALL_CONTAINER_OFFSET,
      width: POKEBALL_CONTAINER_SIZE,
      height: POKEBALL_CONTAINER_SIZE,
      opacity: POKEBALL_OVERLAY_OPACITY,
    },
    pokeballRing: {
      position: 'absolute',
      width: POKEBALL_RING_SIZE,
      height: POKEBALL_RING_SIZE,
      borderRadius: POKEBALL_RING_SIZE / 2,
      backgroundColor: colors.overlayLight,
      right: spacing.none,
      top: spacing.none,
    },
    pokeballCenter: {
      position: 'absolute',
      width: POKEBALL_CENTER_SIZE,
      height: POKEBALL_CENTER_SIZE,
      borderRadius: POKEBALL_CENTER_SIZE / 2,
      backgroundColor: colors.overlayLight,
      right: POKEBALL_CENTER_OFFSET,
      top: POKEBALL_CENTER_OFFSET,
    },
    iconContainer: {
      padding: spacing.xs,
      borderRadius: radii.lg,
      backgroundColor: colors.overlaySubtle,
    },
  });
