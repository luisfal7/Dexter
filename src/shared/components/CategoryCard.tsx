import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  metrics,
  radii,
  shadows,
  spacing,
  typography,
} from '@/shared/theme';

// English: Named layout constants for decorative Pokéball overlay geometry
// Español: Constantes nombradas de diseño para la geometría decorativa de Pokéball
const CARD_ACTIVE_OPACITY = 0.8;
const DECORATIVE_CIRCLE_SIZE = 60;
const DECORATIVE_CIRCLE_OFFSET = -15;
const POKEBALL_CONTAINER_SIZE = 60;
const POKEBALL_CONTAINER_OFFSET = -10;
const POKEBALL_RING_SIZE = 50;
const POKEBALL_CENTER_SIZE = 16;
const POKEBALL_CENTER_OFFSET = 17;
const POKEBALL_OVERLAY_OPACITY = 0.3;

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
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

// English: Decorative Pokéball silhouette rendered in the corner of each category card
// Español: Silueta decorativa de Pokéball renderizada en la esquina de cada tarjeta de categoría
const PokeballOverlay: React.FC = () => (
  <View style={styles.pokeballOverlay} pointerEvents="none">
    <View style={styles.pokeballRing} />
    <View style={styles.pokeballCenter} />
  </View>
);

// English: Reusable category navigation card shared across Home and Pokédex Type screens
// Español: Tarjeta reutilizable de navegación por categoría compartida entre Home y pantallas de tipos de Pokédex
const CategoryCardComponent: React.FC<CategoryCardProps> = ({
  title,
  color,
  onPress,
  iconName,
  renderIcon,
  style,
  accessibilityLabel,
  testID,
}) => {
  const iconProps: CategoryCardIconProps = {
    size: metrics.icons.lg,
    color: colors.overlayMedium,
  };

  const renderedIcon = renderIcon ? (
    renderIcon(iconProps)
  ) : iconName ? (
    <Ionicons
      name={iconName}
      size={iconProps.size}
      color={iconProps.color}
    />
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
      {/* English: Decorative top-left translucent accent circle */}
      {/* Español: Círculo decorativo translúcido en la esquina superior izquierda */}
      <View style={styles.decorativeCircle} pointerEvents="none" />

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
          {title}
        </Text>
        {renderedIcon ? (
          <View style={styles.iconContainer}>{renderedIcon}</View>
        ) : null}
      </View>

      <PokeballOverlay />
    </TouchableOpacity>
  );
};

// English: Memoized export for smooth scrolling in multi-column grids
// Español: Exportación memoizada para un desplazamiento fluido en cuadrículas de varias columnas
export const CategoryCard = React.memo(CategoryCardComponent);

const styles = StyleSheet.create({
  container: {
    height: metrics.categoryCardHeight,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    marginBottom: spacing.base,
    overflow: 'hidden',
    position: 'relative',
    ...shadows.lg,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  title: {
    ...typography.cardTitle,
    color: colors.textInverse,
    flexShrink: 1,
  },
  decorativeCircle: {
    position: 'absolute',
    left: DECORATIVE_CIRCLE_OFFSET,
    top: DECORATIVE_CIRCLE_OFFSET,
    width: DECORATIVE_CIRCLE_SIZE,
    height: DECORATIVE_CIRCLE_SIZE,
    borderRadius: DECORATIVE_CIRCLE_SIZE / 2,
    backgroundColor: colors.overlayLight,
    zIndex: 1,
  },
  pokeballOverlay: {
    position: 'absolute',
    right: POKEBALL_CONTAINER_OFFSET,
    top: POKEBALL_CONTAINER_OFFSET,
    width: POKEBALL_CONTAINER_SIZE,
    height: POKEBALL_CONTAINER_SIZE,
    opacity: POKEBALL_OVERLAY_OPACITY,
    zIndex: 1,
  },
  pokeballRing: {
    position: 'absolute',
    width: POKEBALL_RING_SIZE,
    height: POKEBALL_RING_SIZE,
    borderRadius: POKEBALL_RING_SIZE / 2,
    backgroundColor: colors.overlayLight,
    right: spacing.none,
    top: spacing.none,
  },
  pokeballCenter: {
    position: 'absolute',
    width: POKEBALL_CENTER_SIZE,
    height: POKEBALL_CENTER_SIZE,
    borderRadius: POKEBALL_CENTER_SIZE / 2,
    backgroundColor: colors.overlayLight,
    right: POKEBALL_CENTER_OFFSET,
    top: POKEBALL_CENTER_OFFSET,
    zIndex: 2,
  },
  iconContainer: {
    marginLeft: spacing.sm,
    padding: spacing.xs,
    borderRadius: radii.lg,
    backgroundColor: colors.overlaySubtle,
  },
});
