import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import {
  metrics,
  spacing,
  typography,
  useTheme,
  useThemedStyles,
  type ColorPalette,
} from '@/shared/theme';

// English: Default square dimension for optional empty state artwork rendered via expo-image
// Español: Dimensión cuadrada por defecto para la ilustración opcional del estado vacío renderizada con expo-image
const EMPTY_IMAGE_SIZE = 96;

// English: Strictly typed Ionicons glyph name for EmptyState illustrations
// Español: Nombre de glifo de Ionicons estrictamente tipado para ilustraciones de EmptyState
export type EmptyStateIconName = keyof typeof Ionicons.glyphMap;

// English: Strictly typed props for the reusable EmptyState component
// Español: Props estrictamente tipadas para el componente reutilizable EmptyState
export interface EmptyStateProps {
  title: string;
  description?: string;
  iconName?: EmptyStateIconName;
  iconSize?: number;
  iconColor?: string;
  imageSource?: ImageProps['source'];
  action?: React.ReactNode;
  fullScreen?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

// English: Builds reactive styles for EmptyState from the active ColorPalette
// Español: Construye estilos reactivos para EmptyState a partir de la ColorPalette activa
const createEmptyStateStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xxl,
    },
    fullScreen: { flex: 1, paddingVertical: spacing.xxl },
    inline: { paddingVertical: spacing.xl },
    icon: { marginBottom: spacing.md },
    image: { width: EMPTY_IMAGE_SIZE, height: EMPTY_IMAGE_SIZE, marginBottom: spacing.md },
    title: { ...typography.sectionTitle, color: colors.textMuted, textAlign: 'center' },
    description: { ...typography.body, color: colors.textSubtle, marginTop: spacing.sm, textAlign: 'center' },
    actionContainer: { marginTop: spacing.lg },
  });

// English: Reusable presentational empty state supporting full-screen and inline layout modes
// Español: Estado vacío presentacional reutilizable compatible con modos de pantalla completa y en línea
const EmptyStateComponent: React.FC<EmptyStateProps> = ({
  title,
  description,
  iconName,
  iconSize = metrics.icons.hero,
  iconColor,
  imageSource,
  action,
  fullScreen = true,
  style,
  testID,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createEmptyStateStyles);

  return (
    <View
      style={[
        styles.container,
        fullScreen ? styles.fullScreen : styles.inline,
        style,
      ]}
      testID={testID}
    >
      {imageSource ? (
        <Image
          source={imageSource}
          style={styles.image}
          contentFit="contain"
          accessibilityIgnoresInvertColors
        />
      ) : iconName ? (
        <Ionicons
          name={iconName}
          size={iconSize}
          color={iconColor ?? colors.textSubtle}
          style={styles.icon}
        />
      ) : null}

      <Text style={styles.title}>{title}</Text>

      {description ? (
        <Text style={styles.description}>{description}</Text>
      ) : null}

      {action ? <View style={styles.actionContainer}>{action}</View> : null}
    </View>
  );
};

// English: Memoized export for stable empty view rendering across lists
// Español: Exportación memoizada para un renderizado estable de vistas vacías en listas
export const EmptyState = React.memo(EmptyStateComponent);
