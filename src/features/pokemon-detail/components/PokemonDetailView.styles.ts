import { StyleSheet } from 'react-native';
import {
  metrics,
  radii,
  spacing,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';

// English: Named geometry constants for the expandable Pokémon detail bottom sheet
// Español: Constantes nombradas de geometría para la hoja inferior expandible de detalle Pokémon
const HANDLE_WIDTH = 40;
const HANDLE_HEIGHT = 5;
const SHEET_BORDER_RADIUS = 30;
const SCROLL_LAYER_Z_INDEX = 100;
const HEADER_LAYER_Z_INDEX = 0;
const BOTTOM_SPACER_HEIGHT = 100;

// English: Builds reactive styles for PokemonDetailView using active theme colors and shadows
// Español: Construye estilos reactivos para PokemonDetailView usando colores y sombras activos
export const createPokemonDetailViewStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    container: { flex: 1 },
    headerLayer: {
      position: 'absolute',
      top: spacing.none,
      left: spacing.none,
      right: spacing.none,
      height: '100%',
      zIndex: HEADER_LAYER_Z_INDEX,
    },
    scrollView: { flex: 1, zIndex: SCROLL_LAYER_Z_INDEX },
    scrollContentContainer: { flexGrow: 1 },
    // English: Kept at full alpha (opacity 1) so Android GestureHandlerOrchestrator traverses heroGestureZone
    // Español: Mantenido con opacidad 1 para que GestureHandlerOrchestrator en Android recorra heroGestureZone
    ghostHeader: { width: '100%', backgroundColor: colors.transparent },
    ghostHeaderControls: { opacity: 0, flexShrink: 0 },
    heroGestureZone: { flex: 1, width: '100%', backgroundColor: colors.transparent },
    sheetSurface: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: SHEET_BORDER_RADIUS,
      borderTopRightRadius: SHEET_BORDER_RADIUS,
      minHeight: metrics.screenHeight,
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingTop: spacing.sm,
      ...shadows.xl,
    },
    handleIndicator: {
      width: HANDLE_WIDTH,
      height: HANDLE_HEIGHT,
      backgroundColor: colors.borderStrong,
      borderRadius: radii.pill,
      alignSelf: 'center',
      marginVertical: spacing.base,
    },
    aboutSection: { paddingBottom: spacing.lg },
    bottomSpacer: { height: BOTTOM_SPACER_HEIGHT },
  });
