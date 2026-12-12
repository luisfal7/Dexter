import { StyleSheet } from 'react-native';
import {
  colors,
  fontWeights,
  metrics,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';

// English: Named layout constants for the search input and floating suggestions dropdown
// Español: Constantes nombradas de diseño para el campo de búsqueda y el desplegable flotante de sugerencias
const DROPDOWN_TOP_OFFSET = metrics.buttonHeight + spacing.xs;
const DROPDOWN_MAX_HEIGHT = 350;
const RESULT_IMAGE_SIZE = 30;
const SEARCH_BAR_Z_INDEX = 100;
const DROPDOWN_Z_INDEX = 1000;
const DIVIDER_HEIGHT = 1;

// English: Extracted styles for PokemonSearchBar using shared design tokens
// Español: Estilos extraídos para PokemonSearchBar usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  wrapper: {
    zIndex: SEARCH_BAR_Z_INDEX,
  },
  inputContainer: {
    height: metrics.buttonHeight,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  input: {
    ...typography.subtitle,
    flex: 1,
    color: colors.textPrimary,
    fontWeight: fontWeights.regular,
  },
  clearButton: {
    padding: spacing.xs,
  },
  dropdown: {
    position: 'absolute',
    top: DROPDOWN_TOP_OFFSET,
    left: spacing.none,
    right: spacing.none,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    maxHeight: DROPDOWN_MAX_HEIGHT,
    zIndex: DROPDOWN_Z_INDEX,
    overflow: 'hidden',
    ...shadows.lg,
  },
  list: {
    flex: 1,
    width: '100%',
    borderRadius: radii.lg,
  },
  listContent: {
    flexGrow: 1,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
  },
  resultImage: {
    width: RESULT_IMAGE_SIZE,
    height: RESULT_IMAGE_SIZE,
    marginRight: spacing.sm,
  },
  resultLabel: {
    ...typography.body,
    color: colors.textPrimary,
    textTransform: 'capitalize',
    flex: 1,
  },
});
