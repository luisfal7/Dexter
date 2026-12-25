import { StyleSheet } from 'react-native';
import {
  radii,
  spacing,
  typography,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Layout constants for two-column favorite cards, sprite halo, and elevated quick-remove button
// Español: Constantes de diseño para tarjetas de favoritos, halo de sprite y botón elevado de borrado rápido
const ARTWORK_SIZE = 84;
const ARTWORK_BACKDROP_SIZE = 92;
const REMOVE_BUTTON_Z_INDEX = 10;
const REMOVE_BUTTON_ELEVATION = 4;
const TOP_ROW_RIGHT_CLEARANCE = 28;

// English: Builds reactive styles for FavoritePokemonCard with spriteBackdrop and dark-mode elevation borders
// Español: Construye estilos reactivos para FavoritePokemonCard con spriteBackdrop y bordes en modo oscuro
export const createFavoritePokemonCardStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    card: {
      width: '48.5%',
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      marginBottom: spacing.md,
      position: 'relative',
      ...shadows.md,
    },
    cardBody: { padding: spacing.md, alignItems: 'center' },
    topRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingRight: TOP_ROW_RIGHT_CLEARANCE,
    },
    idBadge: {
      backgroundColor: colors.badgeSoftGreen,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xxs,
      borderRadius: radii.xs,
    },
    idText: { ...typography.micro, color: colors.secondary },
    artworkBackdrop: {
      width: ARTWORK_BACKDROP_SIZE,
      height: ARTWORK_BACKDROP_SIZE,
      borderRadius: ARTWORK_BACKDROP_SIZE / 2,
      backgroundColor: colors.spriteBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      marginVertical: spacing.xs,
    },
    artwork: { width: ARTWORK_SIZE, height: ARTWORK_SIZE },
    name: {
      ...typography.bodyBold,
      color: colors.textPrimary,
      textAlign: 'center',
      marginBottom: spacing.xs,
    },
    statsPill: {
      backgroundColor: colors.surfaceMuted,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
      marginBottom: spacing.xs,
    },
    statsText: { ...typography.micro, color: colors.textMuted },
    typesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    removeButton: {
      position: 'absolute',
      top: spacing.xs,
      right: spacing.xs,
      zIndex: REMOVE_BUTTON_Z_INDEX,
      elevation: REMOVE_BUTTON_ELEVATION,
      padding: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surface,
    },
  });
