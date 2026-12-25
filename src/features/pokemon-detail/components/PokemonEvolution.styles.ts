import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Layout constants for evolution chain nodes and artwork thumbnails
// Español: Constantes de diseño para los nodos de la cadena evolutiva y miniaturas de ilustraciones
const STAGE_CONTAINER_WIDTH = 74;
const STAGE_CIRCLE_SIZE = 60;
const STAGE_IMAGE_SIZE = 50;
const ACTIVE_BORDER_WIDTH = 2;

// English: Builds reactive styles for PokemonEvolution using active theme colors and spriteBackdrop
// Español: Construye estilos reactivos para PokemonEvolution usando colores activos y spriteBackdrop
export const createPokemonEvolutionStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { marginTop: spacing.base, marginBottom: spacing.lg, width: '100%' },
    sectionTitle: { ...typography.cardTitle, color: colors.textPrimary, marginBottom: spacing.base },
    columnContainer: { width: '100%' },
    evolutionRow: {
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      alignItems: 'center',
      marginBottom: spacing.lg,
      width: '100%',
    },
    stageButton: { alignItems: 'center', width: STAGE_CONTAINER_WIDTH },
    imageCircle: {
      width: STAGE_CIRCLE_SIZE,
      height: STAGE_CIRCLE_SIZE,
      borderRadius: radii.pill,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.spriteBackdrop,
    },
    activeImageCircle: {
      borderWidth: ACTIVE_BORDER_WIDTH,
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    stageImage: { width: STAGE_IMAGE_SIZE, height: STAGE_IMAGE_SIZE },
    stageName: { ...typography.micro, marginTop: spacing.xs, color: colors.textPrimary, textAlign: 'center' },
    activeStageName: { color: colors.primary },
    arrowContainer: { alignItems: 'center', justifyContent: 'center', flex: 1, paddingHorizontal: spacing.xxs },
    triggersContainer: { alignItems: 'center', marginTop: spacing.xxs },
    triggerText: { ...typography.micro, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.xxs },
  });
