import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, spacing, typography, useTheme } from '@/shared/theme';

// English: Touch feedback opacity for header icon buttons
// Español: Opacidad de respuesta táctil para botones de icono en la cabecera
const HEADER_BUTTON_ACTIVE_OPACITY = 0.7;

// English: Strictly typed props for the shared ScreenHeader component
// Español: Props estrictamente tipadas para el componente compartido ScreenHeader
export interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  backAccessibilityLabel?: string;
  rightElement?: React.ReactNode;
  tintColor?: string;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  testID?: string;
}

// English: Reusable presentational screen header with optional back action and right slot
// Español: Cabecera de pantalla presentacional reutilizable con acción opcional de retroceso y ranura derecha
const ScreenHeaderComponent: React.FC<ScreenHeaderProps> = ({
  title,
  onBack,
  backAccessibilityLabel,
  rightElement,
  tintColor,
  style,
  titleStyle,
  testID,
}) => {
  const { colors } = useTheme();
  const resolvedTint = tintColor ?? colors.textPrimary;

  return (
    <View style={[styles.container, style]} testID={testID}>
      <View style={styles.leftGroup}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={HEADER_BUTTON_ACTIVE_OPACITY}
            hitSlop={metrics.hitSlop}
            accessibilityRole="button"
            accessibilityLabel={backAccessibilityLabel}
            style={styles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={metrics.icons.xl}
              color={resolvedTint}
            />
          </TouchableOpacity>
        ) : null}

        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[styles.title, { color: resolvedTint }, titleStyle]}
        >
          {title}
        </Text>
      </View>

      {rightElement ? (
        <View style={styles.rightSlot}>{rightElement}</View>
      ) : null}
    </View>
  );
};

// English: Memoized export to prevent redundant re-renders when parent state updates
// Español: Exportación memoizada para evitar re-renderizados innecesarios cuando cambia el estado padre
export const ScreenHeader = React.memo(ScreenHeaderComponent);

const styles = StyleSheet.create({
  container: {
    minHeight: metrics.headerHeight,
    paddingHorizontal: metrics.screenHorizontalPadding,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: spacing.xs,
    marginRight: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.screenTitle,
    flex: 1,
  },
  rightSlot: {
    marginLeft: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
