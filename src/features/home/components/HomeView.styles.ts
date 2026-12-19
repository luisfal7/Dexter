import { StyleSheet } from 'react-native';
import { colors, metrics, radii, spacing, typography } from '@/shared/theme';

// English: Named geometry constants for the curved red header and decorative Pokéball silhouette
// Español: Constantes nombradas de geometría para la cabecera roja curva y la silueta decorativa de Pokéball
const HERO_WRAPPER_HEIGHT = 420;
const HERO_CURVE_HEIGHT = 380;
const HERO_CURVE_RADIUS = 30;
const POKEBALL_DECORATION_SIZE = 250;
const POKEBALL_DECORATION_OFFSET = -50;
const SUBTITLE_OPACITY = 0.9;
const NEWS_SHEET_CLEARANCE = 160;

// English: Extracted styles for HomeView using shared design tokens
// Español: Estilos extraídos para HomeView usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
  },
  backgroundContainer: {
    position: 'absolute',
    top: spacing.none,
    width: metrics.screenWidth,
    height: HERO_WRAPPER_HEIGHT,
    backgroundColor: colors.transparent,
    overflow: 'hidden',
  },
  heroCurve: {
    backgroundColor: colors.primary,
    height: HERO_CURVE_HEIGHT,
    width: metrics.screenWidth,
    borderBottomLeftRadius: HERO_CURVE_RADIUS,
    borderBottomRightRadius: HERO_CURVE_RADIUS,
    position: 'absolute',
    top: spacing.none,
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
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingTop: spacing.xxxl,
    paddingBottom: NEWS_SHEET_CLEARANCE,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  headerTitle: {
    ...typography.hero,
    color: colors.textInverse,
    flexShrink: 1,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.overlayLight,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexShrink: 0,
  },
  languageButtonText: {
    ...typography.badge,
    color: colors.textInverse,
  },
  subtitle: {
    ...typography.subtitle,
    color: colors.textInverse,
    marginTop: spacing.xs,
    marginBottom: spacing.xxxl,
    opacity: SUBTITLE_OPACITY,
  },
  searchBarSlot: {
    marginBottom: spacing.xxl,
  },
  categoriesGrid: {
    marginBottom: spacing.base,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  leftCard: {
    flex: 1,
    marginRight: spacing.sm,
  },
  rightCard: {
    flex: 1,
  },
  featuredCard: {
    width: '100%',
  },
  policyButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.base,
  },
  policyText: {
    ...typography.body,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
