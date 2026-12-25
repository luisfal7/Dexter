import { Platform, type ViewStyle } from 'react-native';
import { lightColors, type ColorPalette } from './colors';

// English: Supported elevation preset names across iOS and Android
// Español: Nombres de presets de elevación soportados en iOS y Android
export type ShadowPreset = 'none' | 'sm' | 'md' | 'lg' | 'xl';

// English: Complete elevation dictionary keyed by semantic ShadowPreset
// Español: Diccionario completo de elevación indexado por ShadowPreset semántico
export type ShadowPalette = Record<ShadowPreset, ViewStyle>;

// English: Hairline elevation border width applied in dark mode so layered surfaces stay distinct
// Español: Ancho de borde de elevación en modo oscuro para diferenciar superficies superpuestas
const DARK_ELEVATION_BORDER_WIDTH = 1;
const LIGHT_ELEVATION_BORDER_WIDTH = 0;

// English: Resolves Android elevation cleanly, avoiding dark-mode elevation+border outline artifacts
// Español: Resuelve la elevación Android evitando artefactos de contorno al combinar elevation y borde en oscuro
const resolveAndroidElevation = (lightElevation: number, isDark: boolean): number => {
  if (Platform.OS === 'android' && isDark) {
    return 0;
  }
  return lightElevation;
};

// English: Builds cross-platform shadow presets with explicit light-mode border resets for Android Fabric
// Español: Construye presets multiplataforma con reseteo explícito de bordes en modo claro para Android Fabric
export const createShadows = (palette: ColorPalette, isDark: boolean): ShadowPalette => {
  const surfaceBorder: ViewStyle = isDark
    ? { borderWidth: DARK_ELEVATION_BORDER_WIDTH, borderColor: palette.cardBorder }
    : { borderWidth: LIGHT_ELEVATION_BORDER_WIDTH, borderColor: palette.transparent };

  return {
    none: {
      shadowColor: palette.transparent,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
      borderWidth: LIGHT_ELEVATION_BORDER_WIDTH,
      borderColor: palette.transparent,
    },
    sm: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.24 : 0.08,
      shadowRadius: 3,
      elevation: resolveAndroidElevation(2, isDark),
      ...surfaceBorder,
    },
    md: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.28 : 0.1,
      shadowRadius: 5,
      elevation: resolveAndroidElevation(3, isDark),
      ...surfaceBorder,
    },
    lg: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.34 : 0.18,
      shadowRadius: 6,
      elevation: resolveAndroidElevation(5, isDark),
      ...surfaceBorder,
    },
    xl: {
      shadowColor: palette.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.42 : 0.22,
      shadowRadius: 12,
      elevation: resolveAndroidElevation(8, isDark),
      ...surfaceBorder,
    },
  };
};

// English: Default light shadow presets kept for compatibility exports in the theme barrel
// Español: Presets de sombra claros mantenidos por compatibilidad de exportaciones en el barrel de tema
export const shadows: ShadowPalette = createShadows(lightColors, false);
