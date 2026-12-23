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

// English: Named hairline divider thickness for the search overlay panel header
// Español: Grosor nombrado de divisor para la cabecera del panel superpuesto de búsqueda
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
  body: {
    flexShrink: 1,
  },
  resultsList: {
    flexGrow: 0,
  },
  resultsContent: {
    paddingBottom: spacing.xs,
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
