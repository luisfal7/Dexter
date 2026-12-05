import type { ViewStyle } from 'react-native';
import { colors } from './colors';

// English: Supported elevation preset names across iOS and Android
// Español: Nombres de presets de elevación soportados en iOS y Android
export type ShadowPreset = 'none' | 'sm' | 'md' | 'lg' | 'xl';

// English: Cross-platform shadow and elevation presets derived from theme tokens
// Español: Presets multiplataforma de sombras y elevación derivados de los tokens del tema
export const shadows: Record<ShadowPreset, ViewStyle> = {
  none: {
    shadowColor: colors.transparent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  lg: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 5,
  },
  xl: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
  },
};
