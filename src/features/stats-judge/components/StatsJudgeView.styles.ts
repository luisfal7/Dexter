import { StyleSheet } from 'react-native';
import { colors, metrics, radii, spacing, typography } from '@/shared/theme';

// English: Named geometry constants for the Stats Judge header button, mode switch, and scroll layout
// Español: Constantes nombradas de geometría para cabecera, selector de modo y layout del Juez de IVs
const GUIDE_BUTTON_SIZE = 36;
const CARD_BORDER_WIDTH = 1;

// English: Extracted styles for the private StatsJudgeView screen using shared theme tokens
// Español: Estilos extraídos para la pantalla privada StatsJudgeView usando tokens compartidos del tema
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
  },
  guideButton: {
    width: GUIDE_BUTTON_SIZE,
    height: GUIDE_BUTTON_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subHeader: {
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  contextChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.statsJudge.verdictSurface,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.categories.statsJudge,
  },
  contextChipText: {
    ...typography.micro,
    color: colors.categories.statsJudge,
  },
  modeSwitch: {
    flexDirection: 'row',
    marginHorizontal: metrics.screenHorizontalPadding,
    marginBottom: spacing.xs,
    padding: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
  },
  modeTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
  },
  modeTabActive: {
    backgroundColor: colors.categories.statsJudge,
  },
  modeTabText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  modeTabTextActive: {
    ...typography.badge,
    color: colors.textInverse,
  },
  scrollContent: {
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  statsList: {
    gap: spacing.sm,
  },
});
