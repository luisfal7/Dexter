import React, { useCallback, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n';
import { triggerLightImpact } from '@/shared/platform';
import { metrics, spacing, useTheme, useThemedStyles } from '@/shared/theme';
import { FloatingSettingsHost, type ActiveSettingsModal } from './FloatingSettingsHost';
import { createFloatingTabBarStyles } from './FloatingTabBar.styles';
import { PokeballTabIcon } from './PokeballTabIcon';
import { useOptionalTabBarVisibility } from './TabBarVisibilityContext';

// English: Touch feedback, typography scale, icon sizing, and Reanimated interpolation thresholds
// Español: Respuesta táctil, escala tipográfica, tamaño de ícono y umbrales de interpolación Reanimated
const TAB_ACTIVE_OPACITY = 0.72;
const TAB_ICON_SIZE = 22;
const MIN_LABEL_FONT_SCALE = 0.82;
const TRANSLATE_HIDE_THRESHOLD = 0.35;
const OPACITY_HIDE_THRESHOLD = 0.3;

// English: Literal i18n keys for the 4 root tab routes ensuring strict translation coverage
// Español: Llaves literales i18n para las 4 rutas raíz garantizando cobertura estricta de traducciones
type RootTabRouteName = 'index' | 'pokedex' | 'stats-judge' | 'compare';
const TAB_LABEL_KEYS: Readonly<Record<RootTabRouteName, `tabs.${'home' | 'pokedex' | 'ivCheck' | 'compare'}`>> = {
  index: 'tabs.home',
  pokedex: 'tabs.pokedex',
  'stats-judge': 'tabs.ivCheck',
  compare: 'tabs.compare',
};

// English: Strictly typed props extending React Navigation BottomTabBarProps without feature imports
// Español: Props estrictamente tipadas extendiendo BottomTabBarProps sin importar módulos de features
export interface FloatingTabBarProps extends BottomTabBarProps {
  compareCount?: number;
}

// English: Resolves the icon glyph for each of the 4 root tabs based on active focus state
// Español: Resuelve el glifo de ícono para cada una de las 4 pestañas raíz según su estado activo
const renderRootTabIcon = (routeName: string, focused: boolean, color: string): React.ReactNode => {
  if (routeName === 'index') return <PokeballTabIcon variant="home" focused={focused} color={color} size={TAB_ICON_SIZE} />;
  if (routeName === 'pokedex') return <PokeballTabIcon variant="pokedex" focused={focused} color={color} size={TAB_ICON_SIZE} />;
  if (routeName === 'stats-judge') {
    return <Ionicons name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'} size={TAB_ICON_SIZE} color={color} />;
  }
  return <Ionicons name={focused ? 'git-compare' : 'git-compare-outline'} size={TAB_ICON_SIZE} color={color} />;
};

// English: Floating 5-action capsule tab bar with UI-thread sheet coordination and global settings menu
// Español: Barra flotante de 5 acciones tipo cápsula con coordinación hilo-UI y menú global de ajustes
export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  state, navigation, compareCount = 0,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createFloatingTabBarStyles);
  const insets = useSafeAreaInsets();
  const tabBarVisibility = useOptionalTabBarVisibility();
  const fallbackProgress = useSharedValue(0);
  const [activeModal, setActiveModal] = useState<ActiveSettingsModal>('none');

  const sheetProgress = tabBarVisibility?.sheetExpandProgress ?? fallbackProgress;
  const activeRouteName = state.routes[state.index]?.name ?? 'index';
  const isHomeTab = activeRouteName === 'index';
  const isHidden = isHomeTab && Boolean(tabBarVisibility?.isSheetExpanded);
  const isMenuOpen = activeModal !== 'none';

  const bottomOffset = Math.max(insets.bottom, spacing.xs) + metrics.floatingTabBar.bottomGap;
  const hiddenOffsetY = metrics.floatingTabBar.height + bottomOffset + spacing.xl;
  const menuBottomOffset = bottomOffset + metrics.floatingTabBar.height + spacing.sm;

  // English: Slides and fades capsule out on the UI thread when Home PokemonNewsSheet expands
  // Español: Desliza y desvanece la cápsula en hilo UI al expandirse PokemonNewsSheet en Home
  const animatedWrapperStyle = useAnimatedStyle(() => {
    if (!isHomeTab) return { transform: [{ translateY: 0 }], opacity: 1 };
    const translateY = interpolate(sheetProgress.value, [0, TRANSLATE_HIDE_THRESHOLD, 1], [0, hiddenOffsetY, hiddenOffsetY], Extrapolation.CLAMP);
    const opacity = interpolate(sheetProgress.value, [0, OPACITY_HIDE_THRESHOLD, 1], [1, 0, 0], Extrapolation.CLAMP);
    return { transform: [{ translateY }], opacity };
  }, [hiddenOffsetY, isHomeTab, sheetProgress]);

  const handleOpenMenu = useCallback((): void => {
    triggerLightImpact();
    setActiveModal('menu');
  }, []);

  return (
    <>
      <Animated.View
        pointerEvents={isHidden ? 'none' : 'box-none'}
        accessibilityElementsHidden={isHidden}
        importantForAccessibility={isHidden ? 'no-hide-descendants' : 'auto'}
        style={[styles.wrapper, { bottom: bottomOffset }, animatedWrapperStyle]}
      >
        {/* English: Outer shadow capsule separated from inner overflow clipping for Android Fabric */}
        {/* Español: Cápsula externa con sombra separada del recorte interno para Android Fabric */}
        <View style={styles.capsuleShadow}>
          <View style={styles.capsuleClip} accessibilityRole="tablist">
            {state.routes.map((route, index) => {
              const isFocused = state.index === index;
              const tint = isFocused ? colors.primary : colors.textMuted;
              const label = t(TAB_LABEL_KEYS[route.name as RootTabRouteName] ?? 'tabs.home');
              const showCompareBadge = route.name === 'compare' && compareCount > 0;

              const handlePress = (): void => {
                triggerLightImpact();
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
              };

              return (
                <TouchableOpacity
                  key={route.key}
                  style={styles.tabButton}
                  activeOpacity={TAB_ACTIVE_OPACITY}
                  onPress={handlePress}
                  onLongPress={() => { navigation.emit({ type: 'tabLongPress', target: route.key }); }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isFocused }}
                  accessibilityLabel={label}
                >
                  <View style={styles.iconSlot}>
                    {renderRootTabIcon(route.name, isFocused, tint)}
                    {showCompareBadge ? (
                      <View style={styles.compareBadge}>
                        <Text style={styles.compareBadgeText}>{compareCount}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.label, isFocused && styles.labelActive]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={MIN_LABEL_FONT_SCALE}>
                    {label}
                  </Text>
                  <View style={styles.dotSlot}>
                    <View style={[styles.activeDot, isFocused ? styles.dotVisible : styles.dotHidden]} />
                  </View>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={styles.tabButton}
              activeOpacity={TAB_ACTIVE_OPACITY}
              onPress={handleOpenMenu}
              accessibilityRole="button"
              accessibilityState={{ expanded: isMenuOpen }}
              accessibilityLabel={t('menu.openA11y')}
            >
              <View style={styles.iconSlot}>
                <Ionicons name={isMenuOpen ? 'grid' : 'grid-outline'} size={TAB_ICON_SIZE} color={isMenuOpen ? colors.primary : colors.textMuted} />
              </View>
              <Text style={[styles.label, isMenuOpen && styles.labelActive]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={MIN_LABEL_FONT_SCALE}>
                {t('tabs.menu')}
              </Text>
              <View style={styles.dotSlot}>
                <View style={[styles.activeDot, isMenuOpen ? styles.dotVisible : styles.dotHidden]} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <FloatingSettingsHost activeModal={activeModal} bottomOffset={menuBottomOffset} onChangeModal={setActiveModal} />
    </>
  );
};
