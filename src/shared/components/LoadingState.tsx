import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, spacing, typography } from '@/shared/theme';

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

// English: Unified presentational loading state supporting full-screen and inline section modes
// Español: Estado de carga presentacional unificado compatible con modos de pantalla completa y sección en línea
const LoadingStateComponent: React.FC<LoadingStateProps> = ({
  message,
  subtitle,
  size = 'large',
  color = colors.primary,
  fullScreen = true,
  style,
  testID,
}) => {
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
      <ActivityIndicator size={size} color={color} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

// English: Memoized export to avoid unnecessary indicator restarts
// Español: Exportación memoizada para evitar reinicios innecesarios del indicador
export const LoadingState = React.memo(LoadingStateComponent);

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  fullScreen: {
    flex: 1,
  },
  inline: {
    paddingVertical: spacing.xl,
  },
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
