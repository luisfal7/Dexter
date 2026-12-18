import { StyleSheet } from 'react-native';
import {
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';

// English: Named layout constants for the language selector modal card and option rows
// Español: Constantes nombradas de diseño para la tarjeta modal del selector de idioma y sus filas de opción
const MODAL_MAX_WIDTH = 360;
const OPTION_BORDER_WIDTH = 1.5;
const RADIO_INDICATOR_SIZE = 22;
const RADIO_BORDER_WIDTH = 1.5;

// English: Extracted styles for the private LanguageSelectorModal component using shared design tokens
// Español: Estilos extraídos para el componente privado LanguageSelectorModal usando tokens compartidos del tema
export const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  card: {
    width: '100%',
    maxWidth: MODAL_MAX_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.lg,
    ...shadows.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
    flexShrink: 0,
  },
  headerTextGroup: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
    marginBottom: spacing.xxs,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  closeButton: {
    padding: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  optionsScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  optionsList: {
    gap: spacing.sm,
    paddingBottom: spacing.xxs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: OPTION_BORDER_WIDTH,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionTextGroup: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  optionLabel: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  optionLabelSelected: {
    color: colors.primary,
  },
  optionSubtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
  radioPlaceholder: {
    width: RADIO_INDICATOR_SIZE,
    height: RADIO_INDICATOR_SIZE,
    borderRadius: radii.pill,
    borderWidth: RADIO_BORDER_WIDTH,
    borderColor: colors.borderStrong,
  },
});
