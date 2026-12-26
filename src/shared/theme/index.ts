// English: Public barrel export for the Dexter Design System (internal raw palettes remain private)
// Español: Barrel público de exportación para el Design System de Dexter (las paletas crudas internas permanecen privadas)
export {
  colors,
  lightColors,
  darkColors,
  LIGHT_SURFACE_POKEMON_TYPES,
  isPokemonTypeKey,
  getPokemonTypeColor,
  getTypeCardContrastTone,
  type ColorPalette,
  type PokemonTypeKey,
  type HomeQuickAccessKey,
  type QuickAccessToken,
  type TypeCardContrastTone,
} from './colors';

export {
  spacing,
  radii,
  metrics,
  type SpacingToken,
  type RadiusToken,
  type IconSizeToken,
} from './spacing';

export {
  fontSizes,
  fontWeights,
  lineHeights,
  typography,
  type TypographyVariant,
} from './typography';

export {
  shadows,
  createShadows,
  type ShadowPreset,
  type ShadowPalette,
} from './shadows';

export {
  AppThemeProvider,
  useTheme,
  useThemedStyles,
  type ThemeContextValue,
  type ThemedStyleFactory,
} from './ThemeProvider';
