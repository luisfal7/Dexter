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

// English: Named layout constants for the search overlay modal and virtualized result rows
// Español: Constantes nombradas de diseño para el modal de búsqueda y las filas virtualizadas de resultados
const RESULT_IMAGE_SIZE = 36;
const DIVIDER_HEIGHT = 1;

// English: Extracted styles for the private PokemonSearchOverlay component using shared design tokens
// Español: Estilos extraídos para el componente privado PokemonSearchOverlay usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  safeArea: {
    flex: 1,
  },
  keyboardAvoider: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  panel: {
    flexShrink: 1,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.base,
    marginTop: spacing.sm,
    marginBottom: spacing.base,
    borderRadius: radii.xl,
    overflow: 'hidden',
    ...shadows.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
  },
  inputContainer: {
    flex: 1,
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
    fontWeight: fontWeights.regular,
    color: colors.textPrimary,
    flex: 1,
  },
  clearButton: {
    padding: spacing.xs,
  },
  cancelButton: {
    marginLeft: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  cancelText: {
    ...typography.bodyBold,
    color: colors.primary,
  },
  metaBar: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceSubtle,
    borderBottomWidth: DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
  },
  metaText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  body: {
    flexShrink: 1,
  },
  resultsList: {
    flexGrow: 0,
  },
  resultsContent: {
    paddingBottom: spacing.base,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
  },
  resultImage: {
    width: RESULT_IMAGE_SIZE,
    height: RESULT_IMAGE_SIZE,
    marginRight: spacing.md,
  },
  resultLabel: {
    ...typography.body,
    color: colors.textPrimary,
    textTransform: 'capitalize',
    flex: 1,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  retryLabel: {
    ...typography.bodyBold,
    color: colors.textInverse,
  },
});
