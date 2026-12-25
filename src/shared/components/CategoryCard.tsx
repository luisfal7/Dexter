import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { createCategoryCardStyles } from './CategoryCard.styles';

// English: Touch feedback opacity for interactive category navigation cards
// Español: Opacidad de respuesta táctil para tarjetas interactivas de navegación por categoría
const CARD_ACTIVE_OPACITY = 0.8;

// English: Strictly typed Ionicons glyph name for default category icons
// Español: Nombre de glifo de Ionicons estrictamente tipado para iconos de categoría por defecto
export type CategoryCardIoniconsName = keyof typeof Ionicons.glyphMap;

// English: Icon styling parameters passed to custom icon renderers
// Español: Parámetros de estilo de icono pasados a renderizadores de iconos personalizados
export interface CategoryCardIconProps {
  size: number;
  color: string;
}

// English: Strictly typed props for CategoryCard without any untyped component references
// Español: Props estrictamente tipadas para CategoryCard sin referencias de componentes sin tipar
export interface CategoryCardProps {
  title: string;
  color: string;
  onPress: () => void;
  iconName?: CategoryCardIoniconsName;
  renderIcon?: (iconProps: CategoryCardIconProps) => React.ReactNode;
  badgeText?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

// English: Reusable category navigation card shared across Home and Pokédex Type screens
// Español: Tarjeta reutilizable de navegación por categoría compartida entre Home y pantallas de tipos de Pokédex
const CategoryCardComponent: React.FC<CategoryCardProps> = ({
  title,
  color,
  onPress,
  iconName,
  renderIcon,
  badgeText,
  style,
  accessibilityLabel,
  testID,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createCategoryCardStyles);

  const iconProps: CategoryCardIconProps = {
    size: metrics.icons.lg,
    color: colors.overlayMedium,
  };

  const renderedIcon = renderIcon ? (
    renderIcon(iconProps)
  ) : iconName ? (
    <Ionicons name={iconName} size={iconProps.size} color={iconProps.color} />
  ) : null;

  return (
    <TouchableOpacity
      activeOpacity={CARD_ACTIVE_OPACITY}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      testID={testID}
      style={[styles.container, style, { backgroundColor: color }]}
    >
      {/* English: Inner clipped surface isolates overflow clipping from Android outer elevation */}
      {/* Español: Superficie interna recortada que aísla overflow hidden de la elevación externa en Android */}
      <View style={styles.clipSurface}>
        {/* English: Decorative top-left translucent accent circle */}
        {/* Español: Círculo decorativo translúcido en la esquina superior izquierda */}
        <View style={styles.decorativeCircle} pointerEvents="none" />

        {/* English: Decorative Pokéball silhouette rendered in the top-right corner */}
        {/* Español: Silueta decorativa de Pokéball renderizada en la esquina superior derecha */}
        <View style={styles.pokeballOverlay} pointerEvents="none">
          <View style={styles.pokeballRing} />
          <View style={styles.pokeballCenter} />
        </View>

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
            {title}
          </Text>

          {badgeText || renderedIcon ? (
            <View style={styles.trailingGroup}>
              {badgeText ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText} numberOfLines={1}>
                    {badgeText}
                  </Text>
                </View>
              ) : null}
              {renderedIcon ? (
                <View style={styles.iconContainer}>{renderedIcon}</View>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
};

// English: Memoized export for smooth scrolling in multi-column grids
// Español: Exportación memoizada para un desplazamiento fluido en cuadrículas de varias columnas
export const CategoryCard = React.memo(CategoryCardComponent);
