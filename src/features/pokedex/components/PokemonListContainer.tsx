import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, getPokemonTypeColor, shadows } from '@/shared/theme';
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

// English: Strictly typed props allowing direct injection from lightweight Expo Router wrappers
// Español: Props estrictamente tipadas que permiten inyección directa desde envoltorios ligeros de Expo Router
export interface PokemonListContainerProps {
  type?: string;
  generation?: number | string;
  title?: string;
}

// English: Normalizes a route parameter that may arrive as a string array
// Español: Normaliza un parámetro de ruta que puede llegar como un arreglo de cadenas
const resolveParamValue = (
  value: string | string[] | undefined
): string | undefined => {
  return Array.isArray(value) ? value[0] : value;
};

// English: Container connecting usePokemonList, quick preview modal, and navigation with PokemonListView
// Español: Contenedor que conecta usePokemonList, el modal de vista rápida y navegación con PokemonListView
export const PokemonListContainer: React.FC<PokemonListContainerProps> = ({
  type: propType,
  generation: propGeneration,
  title: propTitle,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const routeParams = useLocalSearchParams<PokemonListRouteParams>();
  const [previewPokemon, setPreviewPokemon] = useState<PokemonSummary | null>(
    null
  );

  const resolvedType = propType ?? resolveParamValue(routeParams.type);
  const resolvedGeneration =
    propGeneration ?? resolveParamValue(routeParams.generation);
  const resolvedTitleParam = propTitle ?? resolveParamValue(routeParams.title);

  const { pokemons, isLoading } = usePokemonList({
    type: resolvedType,
    generation: resolvedGeneration,
  });

  // English: Computes the localized screen header title reactively from generation, route title, or type
  // Español: Calcula el título localizado de la cabecera reactivamente desde generación, título o tipo
  const screenTitle = useMemo<string>(() => {
    if (
      resolvedGeneration !== undefined &&
      String(resolvedGeneration).trim().length > 0
    ) {
      const normalizedGeneration = String(resolvedGeneration).trim();
      const fallbackTitle =
        resolvedTitleParam && resolvedTitleParam.trim().length > 0
          ? resolvedTitleParam
          : t('pokedex.title');
      return t(`pokedex.generations.${normalizedGeneration}.name`, {
        defaultValue: fallbackTitle,
      });
    }

    if (resolvedTitleParam && resolvedTitleParam.trim().length > 0) {
      return resolvedTitleParam;
    }

    if (resolvedType && resolvedType.trim().length > 0) {
      const normalizedType = resolvedType.trim().toLowerCase();
      const translatedType = t(`pokedex.types.${normalizedType}`, {
        defaultValue:
          normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1),
      });
      return t('pokedex.typeHeaderTitle', { type: translatedType });
    }

    return t('pokedex.title');
  }, [resolvedGeneration, resolvedTitleParam, resolvedType, t]);

  // English: Navigates to the detail route passing the resolved type accent color
  // Español: Navega a la ruta de detalle pasando el color de acento resuelto del tipo
  const handleSelectPokemon = useCallback(
    (pokemon: PokemonSummary): void => {
      const accentColor = resolvedType
        ? getPokemonTypeColor(resolvedType)
        : colors.primary;

      router.push({
        pathname: '/pokemon/[id]',
        params: {
          id: String(pokemon.id),
          name: pokemon.name,
          color: accentColor,
        },
      });
    },
    [resolvedType, router]
  );

  // English: Triggers haptic feedback and opens the quick preview modal on card long press
  // Español: Dispara respuesta háptica y abre el modal de vista rápida al mantener presionada una tarjeta
  const handleLongPressPokemon = useCallback((pokemon: PokemonSummary): void => {
    triggerMediumImpact();
    setPreviewPokemon(pokemon);
  }, []);

  // English: Closes the active quick preview modal
  // Español: Cierra el modal de vista rápida activo
  const handleClosePreview = useCallback((): void => {
    setPreviewPokemon(null);
  }, []);

  // English: Closes the quick preview modal and opens the full detail screen
  // Español: Cierra el modal de vista rápida y abre la pantalla de detalle completo
  const handleOpenPreviewDetail = useCallback(
    (pokemon: PokemonSummary): void => {
      setPreviewPokemon(null);
      handleSelectPokemon(pokemon);
    },
    [handleSelectPokemon]
  );

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  return (
    <>
      <PokemonListView
        pokemons={pokemons}
        isLoading={isLoading}
        title={screenTitle}
        onSelectPokemon={handleSelectPokemon}
        onLongPressPokemon={handleLongPressPokemon}
        onBack={handleBack}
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

const styles = StyleSheet.create({
  searchInput: {
    backgroundColor: colors.surface,
    ...shadows.none,
  },
});
