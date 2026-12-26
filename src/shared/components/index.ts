// English: Public barrel export for shared pure UI primitives and navigation shell components
// Español: Barrel público de exportación para primitivos visuales puros y componentes del shell de navegación
export { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';

export {
  CategoryCard,
  type CategoryCardProps,
  type CategoryCardIconProps,
  type CategoryCardIoniconsName,
} from './CategoryCard';

export {
  TypeBadge,
  type TypeBadgeProps,
  type TypeBadgeVariant,
  type TypeBadgeSize,
} from './TypeBadge';

export { LoadingState, type LoadingStateProps } from './LoadingState';

export {
  EmptyState,
  type EmptyStateProps,
  type EmptyStateIconName,
} from './EmptyState';

export {
  POKEMON_TYPE_ICONS,
  DEFAULT_TYPE_ICON,
  getPokemonTypeIcon,
  type PokemonTypeIconName,
} from './pokemonTypeIcons';

export {
  TabBarVisibilityProvider,
  useTabBarVisibility,
  useOptionalTabBarVisibility,
  type TabBarVisibilityContextValue,
} from './TabBarVisibilityContext';

export {
  useTabBarScroll,
  evaluateTabBarScrollStep,
  HIDE_SCROLL_DELTA,
  SHOW_SCROLL_DELTA,
  TOP_ALWAYS_VISIBLE_OFFSET,
  BOTTOM_BOUNCE_TOLERANCE,
  MIN_SCROLLABLE_OVERFLOW,
  HIDE_DURATION_MS,
  SHOW_DURATION_MS,
  SCROLL_EVENT_THROTTLE_MS,
  type TabBarScrollTrackerState,
  type TabBarScrollStepInput,
  type TabBarScrollStepResult,
  type UseTabBarScrollOptions,
  type UseTabBarScrollReturn,
} from './useTabBarScroll';

export {
  PokeballTabIcon,
  type PokeballTabIconProps,
  type PokeballTabIconVariant,
} from './PokeballTabIcon';

export {
  ThemeSelectorModal,
  THEME_OPTION_LABEL_KEYS,
  type ThemeSelectorModalProps,
} from './ThemeSelectorModal';

export {
  LanguageSelectorModal,
  type LanguageSelectorModalProps,
} from './LanguageSelectorModal';

export {
  FloatingMenuModal,
  type FloatingMenuModalProps,
} from './FloatingMenuModal';

export {
  FloatingTabBar,
  resolveActiveRootTab,
  type FloatingTabBarProps,
  type RootTabRouteName,
} from './FloatingTabBar';
