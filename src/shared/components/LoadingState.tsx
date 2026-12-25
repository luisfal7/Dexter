import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  spacing,
  typography,
  useTheme,
  useThemedStyles,
  type ColorPalette,
} from '@/shared/theme';

// English: Strictly typed props for the unified LoadingState component
// Español: Props estrictamente tipadas para el componente unificado LoadingState
export interface LoadingStateProps {
  message?: string;
  subtitle?: string;
  size?: 'small' | 'large';
  color?: string;
  fullScreen?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

// English: Builds reactive styles for LoadingState from the active ColorPalette
// Español: Construye estilos reactivos para LoadingState a partir de la ColorPalette activa
const createLoadingStateStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: {
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
    },
    fullScreen: { flex: 1 },
    inline: { paddingVertical: spacing.xl },
    message: {
      ...typography.subtitle,
      color: colors.textMuted,
      marginTop: spacing.md,
      textAlign: 'center',
    },
    subtitle: {
      ...typography.caption,
      color: colors.textSubtle,
      marginTop: spacing.xs,
      textAlign: 'center',
    },
  });

// English: Unified presentational loading state supporting full-screen and inline section modes
// Español: Estado de carga presentacional unificado compatible con modos de pantalla completa y sección en línea
const LoadingStateComponent: React.FC<LoadingStateProps> = ({
  message,
  subtitle,
  size = 'large',
  color,
  fullScreen = true,
  style,
  testID,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createLoadingStateStyles);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      testID={testID}
      style={[
        styles.container,
        fullScreen ? styles.fullScreen : styles.inline,
        style,
      ]}
    >
      <ActivityIndicator size={size} color={color ?? colors.primary} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

// English: Memoized export to avoid unnecessary indicator restarts
// Español: Exportación memoizada para evitar reinicios innecesarios del indicador
export const LoadingState = React.memo(LoadingStateComponent);
