import React from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  getPokemonTypeColor,
  metrics,
  radii,
  spacing,
  typography,
  useTheme,
  useThemedStyles,
  type ColorPalette,
} from '@/shared/theme';
import { getPokemonTypeIcon } from './pokemonTypeIcons';

// English: Supported visual variants and size presets for TypeBadge across detail headers and cards
// Español: Variantes visuales y presets de tamaño soportados para TypeBadge en cabeceras y tarjetas
export type TypeBadgeVariant = 'pill' | 'icon' | 'translucent';
export type TypeBadgeSize = 'xs' | 'sm' | 'md' | 'lg';

// English: Named geometry constants for the ultra-compact 'xs' TypeBadge preset
// Español: Constantes nombradas de geometría para el preset ultracompacto 'xs' de TypeBadge
const XS_ICON_ONLY_SIZE = 20;
const XS_ICON_SIZE = 12;
const XS_PADDING_HORIZONTAL = 6;
const XS_PADDING_VERTICAL = 2;

// English: Strictly typed layout measurements per badge size preset
// Español: Medidas de diseño estrictamente tipadas por cada preset de tamaño de insignia
interface BadgeSizeMetrics {
  iconOnlySize: number;
  iconSize: number;
  paddingHorizontal: number;
  paddingVertical: number;
}

const BADGE_SIZE_CONFIG: Record<TypeBadgeSize, BadgeSizeMetrics> = {
  xs: {
    iconOnlySize: XS_ICON_ONLY_SIZE,
    iconSize: XS_ICON_SIZE,
    paddingHorizontal: XS_PADDING_HORIZONTAL,
    paddingVertical: XS_PADDING_VERTICAL,
  },
  sm: { iconOnlySize: 26, iconSize: metrics.icons.xs, paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs },
  md: { iconOnlySize: 30, iconSize: metrics.icons.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  lg: { iconOnlySize: 36, iconSize: metrics.icons.md, paddingHorizontal: spacing.base, paddingVertical: spacing.sm },
};

// English: Strictly typed props for the shared TypeBadge component
// Español: Props estrictamente tipadas para el componente compartido TypeBadge
export interface TypeBadgeProps {
  type: string;
  label?: string;
  variant?: TypeBadgeVariant;
  size?: TypeBadgeSize;
  showIcon?: boolean;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

// English: Builds reactive styles for TypeBadge from the active ColorPalette
// Español: Construye estilos reactivos para TypeBadge a partir de la ColorPalette activa
const createTypeBadgeStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    iconBadge: { justifyContent: 'center', alignItems: 'center' },
    pillBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill },
    pillIcon: { marginRight: spacing.xs },
    pillText: { ...typography.badge, color: colors.textInverse },
    pillTextCompact: { ...typography.micro, color: colors.textInverse },
  });

// English: Formats a raw type identifier into a display-ready capitalized label
// Español: Formatea un identificador crudo de tipo en una etiqueta capitalizada lista para mostrar
const formatTypeLabel = (type: string): string => {
  const trimmed = type.trim();
  if (trimmed.length === 0) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
};

// English: Presentational Pokémon type badge supporting solid pills, translucent pills, and circular icons
// Español: Insignia presentacional de tipo Pokémon compatible con píldoras sólidas, translúcidas e iconos circulares
const TypeBadgeComponent: React.FC<TypeBadgeProps> = ({
  type,
  label,
  variant = 'pill',
  size = 'md',
  showIcon = true,
  textColor,
  style,
  accessibilityLabel,
  testID,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createTypeBadgeStyles);
  const sizeMetrics = BADGE_SIZE_CONFIG[size];
  const iconName = getPokemonTypeIcon(type);
  const displayLabel = label ?? formatTypeLabel(type);
  const resolvedTextColor = textColor ?? colors.textInverse;
  const backgroundColor =
    variant === 'translucent'
      ? colors.overlayLight
      : getPokemonTypeColor(type, colors);

  if (variant === 'icon') {
    return (
      <View
        accessible
        accessibilityLabel={accessibilityLabel ?? displayLabel}
        testID={testID}
        style={[
          styles.iconBadge,
          {
            width: sizeMetrics.iconOnlySize,
            height: sizeMetrics.iconOnlySize,
            borderRadius: sizeMetrics.iconOnlySize / 2,
            backgroundColor,
          },
          style,
        ]}
      >
        <MaterialCommunityIcons
          name={iconName}
          size={sizeMetrics.iconSize}
          color={resolvedTextColor}
        />
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? displayLabel}
      testID={testID}
      style={[
        styles.pillBadge,
        {
          backgroundColor,
          paddingHorizontal: sizeMetrics.paddingHorizontal,
          paddingVertical: sizeMetrics.paddingVertical,
        },
        style,
      ]}
    >
      {showIcon ? (
        <MaterialCommunityIcons
          name={iconName}
          size={sizeMetrics.iconSize}
          color={resolvedTextColor}
          style={styles.pillIcon}
        />
      ) : null}
      <Text
        style={[
          size === 'xs' ? styles.pillTextCompact : styles.pillText,
          { color: resolvedTextColor },
        ]}
        numberOfLines={1}
      >
        {displayLabel}
      </Text>
    </View>
  );
};

// English: Memoized export for optimal rendering inside matchup lists and cards
// Español: Exportación memoizada para un renderizado óptimo dentro de listas de debilidades y tarjetas
export const TypeBadge = React.memo(TypeBadgeComponent);
