import React, { useCallback } from 'react';
import { View, StyleSheet, FlatList, type ListRenderItemInfo } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  CategoryCard,
  ScreenHeader,
  getPokemonTypeIcon,
  useTabBarScroll,
  type CategoryCardIconProps,
} from '@/shared/components';
import {
  getPokemonTypeColor,
  metrics,
  spacing,
  useTheme,
  useThemedStyles,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonTypes } from '../hooks';
import type { PokemonTypeCatalogItem } from '../types';
import { PokemonSearchContainer } from './PokemonSearchContainer';

// English: Layout constants and safe-area edges for the two-column elemental types grid
// Español: Constantes de diseño y bordes seguros para la cuadrícula de dos columnas de tipos elementales
const TYPE_GRID_COLUMNS = 2;
const TYPE_CARD_FLEX = 0.48;
const TYPE_CARD_HEIGHT = 60;
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Builds reactive styles for TypeListContainer using active theme colors and shadows
// Español: Construye estilos reactivos para TypeListContainer usando colores y sombras activos
const createTypeListContainerStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    searchContainer: { paddingHorizontal: metrics.screenHorizontalPadding, marginBottom: spacing.sm },
    searchInput: { backgroundColor: colors.surfaceMuted, ...shadows.none },
    listContent: { paddingHorizontal: metrics.screenHorizontalPadding, paddingBottom: spacing.lg },
    columnWrapper: { justifyContent: 'space-between' },
    card: { flex: TYPE_CARD_FLEX, height: TYPE_CARD_HEIGHT, marginBottom: spacing.base },
  });

// English: Container connecting usePokemonTypes facade hook with shared CategoryCard and ScreenHeader primitives
// Español: Contenedor que conecta el hook fachada usePokemonTypes con los primitivos compartidos CategoryCard y ScreenHeader
export const TypeListContainer: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createTypeListContainerStyles);
  const { onScroll, scrollEventThrottle, bottomClearance } = useTabBarScroll();
  const { types } = usePokemonTypes();

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  // English: Renders a strictly typed elemental type CategoryCard without using any
  // Español: Renderiza una tarjeta CategoryCard de tipo elemental estrictamente tipada sin usar any
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PokemonTypeCatalogItem>) => {
      const typeColor = getPokemonTypeColor(item.name, colors);
      const typeIconName = getPokemonTypeIcon(item.name);
      const localizedTitle = t(`pokedex.types.${item.name}`, {
        defaultValue: item.name.charAt(0).toUpperCase() + item.name.slice(1),
      });

      const renderTypeIcon = ({ size, color }: CategoryCardIconProps) => (
        <MaterialCommunityIcons name={typeIconName} size={size} color={color} />
      );

      return (
        <CategoryCard
          title={localizedTitle}
          color={typeColor}
          renderIcon={renderTypeIcon}
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: '/pokemon/list',
              params: { type: item.name },
            })
          }
        />
      );
    },
    [colors, router, styles.card, t]
  );

  // English: Extracts stable unique keys from canonical Pokémon type names
  // Español: Extrae claves únicas estables a partir de los nombres canónicos de tipos Pokémon
  const keyExtractor = useCallback(
    (item: PokemonTypeCatalogItem): string => item.name,
    []
  );

  return (
    <SafeAreaView style={styles.container} edges={TAB_SAFE_AREA_EDGES}>
      <ScreenHeader
        title={t('pokedex.typesTitle')}
        onBack={handleBack}
        backAccessibilityLabel={t('common.back')}
      />

      <View style={styles.searchContainer}>
        <PokemonSearchContainer
          placeholder={t('pokedex.searchTypePlaceholder')}
          inputContainerStyle={styles.searchInput}
        />
      </View>

      <FlatList
        data={types}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={TYPE_GRID_COLUMNS}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomClearance }]}
        columnWrapperStyle={styles.columnWrapper}
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};
