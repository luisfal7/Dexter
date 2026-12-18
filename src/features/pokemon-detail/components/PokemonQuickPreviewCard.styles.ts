import { StyleSheet } from 'react-native';
import {
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';

// English: Named geometry constants for the Quick Preview Card layout
// Español: Constantes nombradas de geometría para el diseño de la tarjeta Quick Preview
const CARD_MAX_WIDTH = 360;
const HEADER_BUTTON_SIZE = 36;
const DISABLED_BUTTON_OPACITY = 0.45;
const POKEBALL_DECORATION_SIZE = 120;
const POKEBALL_DECORATION_OFFSET = -30;
const SPRITE_MEDALLION_SIZE = 112;
const SPRITE_MEDALLION_OVERLAP = -40;
const SPRITE_MEDALLION_BORDER = 4;
const CLASSIC_SPRITE_SIZE = 88;
const METRIC_DIVIDER_WIDTH = 1;

// English: Extracted styles for PokemonQuickPreviewCard using shared design tokens
// Español: Estilos extraídos para PokemonQuickPreviewCard usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: CARD_MAX_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    overflow: 'hidden',
    ...shadows.xl,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.huge,
    position: 'relative',
    overflow: 'hidden',
  },
  pokeballDecoration: {
    position: 'absolute',
    top: POKEBALL_DECORATION_OFFSET,
    right: POKEBALL_DECORATION_OFFSET,
    width: POKEBALL_DECORATION_SIZE,
    height: POKEBALL_DECORATION_SIZE,
    borderRadius: POKEBALL_DECORATION_SIZE / 2,
    backgroundColor: colors.overlaySubtle,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  idText: {
    ...typography.badge,
    color: colors.textInverse,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerIconButton: {
    width: HEADER_BUTTON_SIZE,
    height: HEADER_BUTTON_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.overlayLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconButtonDisabled: {
    opacity: DISABLED_BUTTON_OPACITY,
  },
  name: {
    ...typography.sectionTitle,
    color: colors.textInverse,
  },
  spriteSection: {
    alignItems: 'center',
    marginTop: SPRITE_MEDALLION_OVERLAP,
    marginBottom: spacing.sm,
  },
  spriteMedallion: {
    width: SPRITE_MEDALLION_SIZE,
    height: SPRITE_MEDALLION_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: SPRITE_MEDALLION_BORDER,
    borderColor: colors.surfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  classicSprite: {
    width: CLASSIC_SPRITE_SIZE,
    height: CLASSIC_SPRITE_SIZE,
  },
  spriteCaption: {
    ...typography.micro,
    color: colors.textSubtle,
    marginTop: spacing.xs,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  typesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.base,
  },
  metricsCard: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    justifyContent: 'space-around',
    marginBottom: spacing.base,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricDivider: {
    width: METRIC_DIVIDER_WIDTH,
    backgroundColor: colors.border,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xxs,
  },
  metricValue: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
  },
  detailButtonText: {
    ...typography.bodyBold,
    color: colors.textInverse,
  },
  retryButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
  },
  retryButtonText: {
    ...typography.bodyBold,
    color: colors.textInverse,
  },
});
