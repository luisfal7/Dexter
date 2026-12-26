import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n';
import { triggerLightImpact } from '@/shared/platform';
import { metrics, spacing, useTheme, useThemedStyles } from '@/shared/theme';
import { FloatingSettingsHost, type ActiveSettingsModal } from './FloatingSettingsHost';
import { createFloatingTabBarStyles } from './FloatingTabBar.styles';
import { PokeballTabIcon } from './PokeballTabIcon';
import { useOptionalTabBarVisibility } from './TabBarVisibilityContext';

// English: Touch feedback, typography scale, icon sizing, and Reanimated sheet-hide threshold
// Español: Respuesta táctil, escala tipográfica, tamaño de ícono y umbral Reanimated de ocultado del sheet
const TAB_ACTIVE_OPACITY = 0.72;
const TAB_ICON_SIZE = 22;
const MIN_LABEL_FONT_SCALE = 0.82;
const SHEET_HIDE_THRESHOLD = 0.35;

// English: Canonical root hub identifiers and static route/label configuration for the 4 primary tabs
// Español: Identificadores canónicos de los 4 hubs raíz y su configuración estática de ruta y etiqueta
export type RootTabRouteName = 'index' | 'pokedex' | 'stats-judge' | 'compare';
type RootTabPath = '/' | '/pokedex' | '/stats-judge' | '/compare';

const ROOT_TABS: readonly {
  readonly key: RootTabRouteName;
  readonly path: RootTabPath;
  readonly labelKey: `tabs.${'home' | 'pokedex' | 'ivCheck' | 'compare'}`;
}[] = [
  { key: 'index', path: '/', labelKey: 'tabs.home' },
  { key: 'pokedex', path: '/pokedex', labelKey: 'tabs.pokedex' },
  { key: 'stats-judge', path: '/stats-judge', labelKey: 'tabs.ivCheck' },
  { key: 'compare', path: '/compare', labelKey: 'tabs.compare' },
] as const;

// English: Pure pathname matcher returning the active root tab or null on secondary/detail routes
// Español: Evaluador puro de pathname que devuelve la pestaña raíz activa o null en rutas secundarias/detalle
export const resolveActiveRootTab = (pathname: string): RootTabRouteName | null => {
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (normalized === '' || normalized === '/' || normalized === '/index') return 'index';
  if (normalized === '/pokedex') return 'pokedex';
  if (normalized === '/stats-judge') return 'stats-judge';
  if (normalized === '/compare') return 'compare';
  return null;
};

// English: Decoupled public props contract keeping shared/ completely independent of feature modules
// Español: Contrato público desacoplado que mantiene a shared/ completamente independiente de features
export interface FloatingTabBarProps {
  compareCount?: number;
}

// English: Resolves the icon glyph for each of the 4 root tabs based on active focus state
// Español: Resuelve el glifo de ícono para cada una de las 4 pestañas raíz según su estado activo
const renderRootTabIcon = (routeName: RootTabRouteName, focused: boolean, color: string): React.ReactNode => {
  if (routeName === 'index') return <PokeballTabIcon variant="home" focused={focused} color={color} size={TAB_ICON_SIZE} />;
  if (routeName === 'pokedex') return <PokeballTabIcon variant="pokedex" focused={focused} color={color} size={TAB_ICON_SIZE} />;
  if (routeName === 'stats-judge') {
    return <Ionicons name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'} size={TAB_ICON_SIZE} color={color} />;
  }
  return <Ionicons name={focused ? 'git-compare' : 'git-compare-outline'} size={TAB_ICON_SIZE} color={color} />;
};

// English: Globally persistent 5-action floating capsule tab bar coordinated with sheet and scroll hide
// Español: Barra flotante global persistente de 5 acciones coordinada con sheet y ocultado por scroll
export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({ compareCount = 0 }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createFloatingTabBarStyles);
  const insets = useSafeAreaInsets();
  const tabBarVisibility = useOptionalTabBarVisibility();
  const fallbackSheetProgress = useSharedValue(0);
  const fallbackScrollProgress = useSharedValue(0);
  const [activeModal, setActiveModal] = useState<ActiveSettingsModal>('none');

  const sheetProgress = tabBarVisibility?.sheetExpandProgress ?? fallbackSheetProgress;
  const scrollProgress = tabBarVisibility?.scrollHideProgress ?? fallbackScrollProgress;
  const resetScrollHide = tabBarVisibility?.resetScrollHide;

  const activeTab = resolveActiveRootTab(pathname);
  const isHomeTab = activeTab === 'index';
  const isHidden = isHomeTab
    ? Boolean(tabBarVisibility?.isSheetExpanded || tabBarVisibility?.isScrollHidden)
    : Boolean(tabBarVisibility?.isScrollHidden);
  const isMenuOpen = activeModal !== 'none';

  const bottomOffset = Math.max(insets.bottom, spacing.xs) + metrics.floatingTabBar.bottomGap;
  const hiddenOffsetY = metrics.floatingTabBar.height + bottomOffset + spacing.xl;
  const menuBottomOffset = bottomOffset + metrics.floatingTabBar.height + spacing.sm;

  // English: Restores tab bar visibility automatically on every route transition so it never gets stuck hidden
  // Español: Restaura la visibilidad del Tab Bar automáticamente en cada cambio de ruta para nunca quedar oculto
  useEffect(() => { resetScrollHide?.(); }, [pathname, resetScrollHide]);

  // English: Combines Home sheet expansion and global directional scroll hide on the Reanimated UI thread
  // Español: Combina la expansión del sheet en Home y el ocultado direccional global en el hilo UI de Reanimated
  const animatedWrapperStyle = useAnimatedStyle(() => {
    const sheetHide = isHomeTab
      ? interpolate(sheetProgress.value, [0, SHEET_HIDE_THRESHOLD, 1], [0, 1, 1], Extrapolation.CLAMP)
      : 0;
    const effectiveHide = Math.max(sheetHide, scrollProgress.value);
    const translateY = interpolate(effectiveHide, [0, 1], [0, hiddenOffsetY], Extrapolation.CLAMP);
    const opacity = interpolate(effectiveHide, [0, 1], [1, 0], Extrapolation.CLAMP);
    return { transform: [{ translateY }], opacity };
  }, [hiddenOffsetY, isHomeTab, scrollProgress, sheetProgress]);

  // English: Jumps cleanly to any root hub from both root tabs and stacked secondary/detail routes
  // Español: Salta limpiamente a cualquier hub raíz tanto desde pestañas raíz como desde rutas apiladas
  const handleSelectRootTab = useCallback(
    (tabKey: RootTabRouteName, targetPath: RootTabPath): void => {
      triggerLightImpact();
      if (activeTab === tabKey) return;
      resetScrollHide?.();
      if (router.canDismiss()) router.dismissAll();
      router.navigate(targetPath);
    },
    [activeTab, resetScrollHide, router]
  );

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
            {ROOT_TABS.map((tab) => {
              const isFocused = activeTab === tab.key;
              const tint = isFocused ? colors.primary : colors.textMuted;
              const label = t(tab.labelKey);
              const showCompareBadge = tab.key === 'compare' && compareCount > 0;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={styles.tabButton}
                  activeOpacity={TAB_ACTIVE_OPACITY}
                  onPress={() => handleSelectRootTab(tab.key, tab.path)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isFocused }}
                  accessibilityLabel={label}
                >
                  <View style={styles.iconSlot}>
                    {renderRootTabIcon(tab.key, isFocused, tint)}
                    {showCompareBadge ? <View style={styles.compareBadge}><Text style={styles.compareBadgeText}>{compareCount}</Text></View> : null}
                  </View>
                  <Text style={[styles.label, isFocused && styles.labelActive]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={MIN_LABEL_FONT_SCALE}>{label}</Text>
                  <View style={styles.dotSlot}><View style={[styles.activeDot, isFocused ? styles.dotVisible : styles.dotHidden]} /></View>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity style={styles.tabButton} activeOpacity={TAB_ACTIVE_OPACITY} onPress={handleOpenMenu} accessibilityRole="button" accessibilityState={{ expanded: isMenuOpen }} accessibilityLabel={t('menu.openA11y')}>
              <View style={styles.iconSlot}>
                <Ionicons name={isMenuOpen ? 'grid' : 'grid-outline'} size={TAB_ICON_SIZE} color={isMenuOpen ? colors.primary : colors.textMuted} />
              </View>
              <Text style={[styles.label, isMenuOpen && styles.labelActive]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={MIN_LABEL_FONT_SCALE}>{t('tabs.menu')}</Text>
              <View style={styles.dotSlot}><View style={[styles.activeDot, isMenuOpen ? styles.dotVisible : styles.dotHidden]} /></View>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <FloatingSettingsHost activeModal={activeModal} bottomOffset={menuBottomOffset} onChangeModal={setActiveModal} />
    </>
  );
};
