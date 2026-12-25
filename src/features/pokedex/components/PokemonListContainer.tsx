import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  getPokemonTypeColor,
  useTheme,
  useThemedStyles,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { triggerMediumImpact } from '@/shared/platform';
import type { PokemonSummary } from '@/shared/types';
import { PokemonQuickPreviewModal } from '@/features/pokemon-detail';
import { usePokemonList } from '../hooks';
import { PokemonListView } from './PokemonListView';
import { PokemonSearchContainer } from './PokemonSearchContainer';

// English: Strictly typed route search parameters supported by PokemonListContainer
// Español: Parámetros de ruta estrictamente tipados soportados por PokemonListContainer
type PokemonListRouteParams = {
  type?: string;
  generation?: string;
  title?: string;
};

// English: Strictly typed props supporting filtered routes and root National Pokédex tab
// Español: Props estrictamente tipadas que soportan rutas filtradas y la pestaña raíz National Pokédex
export interface PokemonListContainerProps {
  mode?: 'filtered' | 'national';
  type?: string;
  generation?: number | string;
  title?: string;
  showBackButton?: boolean;
  bottomTabClearance?: boolean;
}

// English: Builds reactive search trigger override styles for PokemonListContainer
// Español: Construye estilos reactivos del disparador de búsqueda para PokemonListContainer
const createPokemonListContainerStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    searchInput: {
      backgroundColor: colors.surface,
      ...shadows.none,
    },
  });

// English: Normalizes a route parameter that may arrive as a string array
// Español: Normaliza un parámetro de ruta que puede llegar como un arreglo de cadenas
const resolveParamValue = (value: string | string[] | undefined): string | undefined => {
  return Array.isArray(value) ? value[0] : value;
};

// English: Container connecting usePokemonList (filtered or National Dex), quick preview, and navigation
// Español: Contenedor que conecta usePokemonList (filtrado o National Dex), vista rápida y navegación
export const PokemonListContainer: React.FC<PokemonListContainerProps> = ({
  mode = 'filtered',
  type: propType,
  generation: propGeneration,
  title: propTitle,
  showBackButton = true,
  bottomTabClearance = false,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonListContainerStyles);
  const routeParams = useLocalSearchParams<PokemonListRouteParams>();
  const [previewPokemon, setPreviewPokemon] = useState<PokemonSummary | null>(null);

  const isNationalMode = mode === 'national';
  const resolvedType = propType ?? resolveParamValue(routeParams.type);
  const resolvedGeneration = propGeneration ?? resolveParamValue(routeParams.generation);
  const resolvedTitleParam = propTitle ?? resolveParamValue(routeParams.title);

  const { pokemons, isLoading } = usePokemonList({
    mode,
    type: resolvedType,
    generation: resolvedGeneration,
  });

  // English: Computes localized header title reactively for National Dex, generation, route title, or type
  // Español: Calcula el título localizado de la cabecera para National Dex, generación, título o tipo
  const screenTitle = useMemo<string>(() => {
    if (isNationalMode) return t('screens.pokedex');
    if (resolvedGeneration !== undefined && String(resolvedGeneration).trim().length > 0) {
      const normalizedGeneration = String(resolvedGeneration).trim();
      const fallbackTitle =
        resolvedTitleParam && resolvedTitleParam.trim().length > 0
          ? resolvedTitleParam
          : t('pokedex.title');
      return t(`pokedex.generations.${normalizedGeneration}.name`, { defaultValue: fallbackTitle });
    }
    if (resolvedTitleParam && resolvedTitleParam.trim().length > 0) return resolvedTitleParam;
    if (resolvedType && resolvedType.trim().length > 0) {
      const normalizedType = resolvedType.trim().toLowerCase();
      const translatedType = t(`pokedex.types.${normalizedType}`, {
        defaultValue: normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1),
      });
      return t('pokedex.typeHeaderTitle', { type: translatedType });
    }
    return t('pokedex.title');
  }, [isNationalMode, resolvedGeneration, resolvedTitleParam, resolvedType, t]);

  const nationalSubtitle = useMemo<string | undefined>(() => {
    if (!isNationalMode || pokemons.length === 0) return undefined;
    const maxSpeciesNumber = pokemons[pokemons.length - 1]?.id ?? pokemons.length;
    return t('pokedex.nationalSubtitle', { count: maxSpeciesNumber });
  }, [isNationalMode, pokemons, t]);

  // English: Navigates to the detail route passing the resolved type accent color
  // Español: Navega a la ruta de detalle pasando el color de acento resuelto del tipo
  const handleSelectPokemon = useCallback(
    (pokemon: PokemonSummary): void => {
      const accentColor = !isNationalMode && resolvedType
        ? getPokemonTypeColor(resolvedType, colors)
        : colors.primary;
      router.push({
        pathname: '/pokemon/[id]',
        params: { id: String(pokemon.id), name: pokemon.name, color: accentColor },
      });
    },
    [colors, isNationalMode, resolvedType, router]
  );

  // English: Triggers haptic feedback and opens or closes the quick preview modal
  // Español: Dispara respuesta háptica y abre o cierra el modal de vista rápida
  const handleLongPressPokemon = useCallback((pokemon: PokemonSummary): void => {
    triggerMediumImpact();
    setPreviewPokemon(pokemon);
  }, []);
  const handleClosePreview = useCallback((): void => { setPreviewPokemon(null); }, []);
  const handleOpenPreviewDetail = useCallback(
    (pokemon: PokemonSummary): void => {
      setPreviewPokemon(null);
      handleSelectPokemon(pokemon);
    },
    [handleSelectPokemon]
  );
  const handleBack = useCallback((): void => { router.back(); }, [router]);

  return (
    <>
      <PokemonListView
        pokemons={pokemons}
        isLoading={isLoading}
        title={screenTitle}
        subtitle={nationalSubtitle}
        enableProgressivePagination={isNationalMode}
        bottomTabClearance={bottomTabClearance}
        onSelectPokemon={handleSelectPokemon}
        onLongPressPokemon={handleLongPressPokemon}
        onBack={showBackButton ? handleBack : undefined}
        searchBar={
          <PokemonSearchContainer
            placeholder={t('common.search')}
            inputContainerStyle={styles.searchInput}
          />
        }
      />
      <PokemonQuickPreviewModal
        pokemon={previewPokemon}
        onClose={handleClosePreview}
        onOpenDetail={handleOpenPreviewDetail}
      />
    </>
  );
};
