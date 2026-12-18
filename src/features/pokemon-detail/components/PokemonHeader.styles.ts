import { StyleSheet } from 'react-native';
import { colors, metrics, radii, spacing, typography } from '@/shared/theme';

// English: Named layout constants for the detail hero header geometry
// Español: Constantes nombradas de diseño para la geometría de la cabecera principal de detalle
const POKEBALL_DECORATION_SIZE = 200;
const POKEBALL_DECORATION_TOP = 150;
const POKEBALL_DECORATION_RIGHT = -20;
const HERO_IMAGE_TOP = 130;
const HERO_IMAGE_SIZE = 250;

// English: Extracted styles for PokemonHeader using shared design tokens
// Español: Estilos extraídos para PokemonHeader usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    zIndex: 1,
  },
  header: {
    paddingHorizontal: metrics.screenHorizontalPadding,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  rightNav: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shinyButton: {
    marginRight: spacing.base,
    padding: spacing.xs,
    borderRadius: radii.xl,
    backgroundColor: colors.overlayLight,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  identityGroup: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  name: {
    ...typography.hero,
    color: colors.textInverse,
    marginBottom: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeBadge: {
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  idText: {
    ...typography.sectionTitle,
    color: colors.textInverse,
  },
  pokeballDecoration: {
    position: 'absolute',
    top: POKEBALL_DECORATION_TOP,
    right: POKEBALL_DECORATION_RIGHT,
    width: POKEBALL_DECORATION_SIZE,
    height: POKEBALL_DECORATION_SIZE,
    borderRadius: POKEBALL_DECORATION_SIZE / 2,
    backgroundColor: colors.overlaySubtle,
    zIndex: -1,
  },
  imageContainer: {
    position: 'absolute',
    top: HERO_IMAGE_TOP,
    alignSelf: 'center',
    zIndex: 2,
  },
  image: {
    width: HERO_IMAGE_SIZE,
    height: HERO_IMAGE_SIZE,
  },
  heroGestureContainer: {
    flex: 1,
    width: '100%',
  },
});
