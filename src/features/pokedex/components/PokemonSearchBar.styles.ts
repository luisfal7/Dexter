import { StyleSheet } from 'react-native';
import {
  colors,
  fontWeights,
  metrics,
  radii,
  spacing,
  typography,
} from '@/shared/theme';

// English: Extracted styles for the compact PokemonSearchBar trigger using shared design tokens
// Español: Estilos extraídos para el disparador compacto PokemonSearchBar usando tokens compartidos del sistema de diseño
export const styles = StyleSheet.create({
  trigger: {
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
  placeholderText: {
    ...typography.subtitle,
    fontWeight: fontWeights.regular,
    color: colors.textSubtle,
    flex: 1,
  },
});
