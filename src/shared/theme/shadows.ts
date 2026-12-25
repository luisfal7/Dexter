import type { ViewStyle } from 'react-native';
import { lightColors, type ColorPalette } from './colors';

// English: Supported elevation preset names across iOS and Android
// Español: Nombres de presets de elevación soportados en iOS y Android
export type ShadowPreset = 'none' | 'sm' | 'md' | 'lg' | 'xl';

// English: Complete elevation dictionary keyed by semantic ShadowPreset
// Español: Diccionario completo de elevación indexado por ShadowPreset semántico
export type ShadowPalette = Record<ShadowPreset, ViewStyle>;

// English: Subtle hairline elevation border applied in dark mode so layered surfaces stay distinct
// Español: Borde sutil de elevación aplicado en modo oscuro para diferenciar superficies superpuestas
const DARK_ELEVATION_BORDER_WIDTH = 1;

// English: Builds cross-platform shadow presets combining elevation with subtle dark-mode hairline borders
// Español: Construye presets multiplataforma combinando elevación con bordes sutiles en modo oscuro
export const createShadows = (palette: ColorPalette, isDark: boolean): ShadowPalette => {
  const darkSurfaceBorder: ViewStyle = isDark
    ? { borderWidth: DARK_ELEVATION_BORDER_WIDTH, borderColor: palette.cardBorder }
    : {};

  return {
    none: {
      shadowColor: palette.transparent,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.24 : 0.08,
      shadowRadius: 3,
      elevation: 2,
      ...darkSurfaceBorder,
    },
    md: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.28 : 0.1,
      shadowRadius: 5,
      elevation: 3,
      ...darkSurfaceBorder,
    },
    lg: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.34 : 0.18,
      shadowRadius: 6,
      elevation: 5,
      ...darkSurfaceBorder,
    },
    xl: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.42 : 0.22,
      shadowRadius: 12,
      elevation: 8,
      ...darkSurfaceBorder,
    },
  };
};

// English: Default light shadow presets kept temporarily for Track 2 compatibility until B19-UI-02
// Español: Presets de sombra claros mantenidos temporalmente por compatibilidad de Track 2 hasta B19-UI-02
export const shadows: ShadowPalette = createShadows(lightColors, false);
