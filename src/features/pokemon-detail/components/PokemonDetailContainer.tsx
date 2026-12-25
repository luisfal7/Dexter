import React, { useCallback } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getPokemonTypeColor, useTheme } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import {
  usePokemonDetail,
  usePokemonEvolution,
  usePokemonTypeMatchups,
} from '../hooks';
import type { EvolutionStage } from '../types';
import { PokemonDetailView } from './PokemonDetailView';

// English: Strictly typed route search parameters accepted by PokemonDetailContainer
// Español: Parámetros de ruta estrictamente tipados aceptados por PokemonDetailContainer
type PokemonDetailRouteParams = {
  id?: string;
  name?: string;
  color?: string;
};

// English: Strictly typed props allowing direct injection from lightweight Expo Router wrappers
// Español: Props estrictamente tipadas que permiten inyección directa desde envoltorios ligeros de Expo Router
export interface PokemonDetailContainerProps {
  id?: number | string;
  name?: string;
  color?: string;
}

// English: Normalizes a route parameter that may arrive as a string array
// Español: Normaliza un parámetro de ruta que puede llegar como un arreglo de cadenas
const resolveParamValue = (value: string | string[] | undefined): string | undefined => {
  return Array.isArray(value) ? value[0] : value;
};

// English: Parses a numeric Pokémon identifier safely with zero fallback
// Español: Parsea un identificador numérico de Pokémon de forma segura con respaldo cero
const parseNumericId = (value: number | string | undefined): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Number.parseInt(String(value ?? '0'), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

// English: Container connecting detail, evolution, and type matchup facade hooks with PokemonDetailView
// Español: Contenedor que conecta los hooks fachada de detalle, evolución y tabla de tipos con PokemonDetailView
export const PokemonDetailContainer: React.FC<PokemonDetailContainerProps> = ({
  id: propId,
  name: propName,
  color: propColor,
}) => {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  const routeParams = useLocalSearchParams<PokemonDetailRouteParams>();

  const resolvedId = propId ?? resolveParamValue(routeParams.id);
  const resolvedName = propName ?? resolveParamValue(routeParams.name) ?? '';
  const resolvedColor = propColor ?? resolveParamValue(routeParams.color);
  const numericFallbackId = parseNumericId(resolvedId);

  const {
    pokemon,
    normalHeroSprites,
    shinyHeroSprites,
    enrichedMoves,
    enrichedAbilities,
    isMovesCatalogLoading,
    isLoading,
    isFavorite,
    toggleFavorite,
  } = usePokemonDetail(resolvedId, i18n.resolvedLanguage ?? i18n.language);

  const {
    chains: evolutionChains,
    hasEvolutions,
    isLoading: isEvolutionLoading,
  } = usePokemonEvolution(pokemon?.evolutionChainUrl);

  const { matchups: typeMatchups, isLoading: isMatchupsLoading } =
    usePokemonTypeMatchups(pokemon?.types);

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBackPressed = useCallback((): void => { router.back(); }, [router]);

  // English: Navigates to a selected evolution stage reusing the current accent color fallback
  // Español: Navega hacia una etapa evolutiva seleccionada reutilizando el color de acento actual como respaldo
  const handleSelectEvolution = useCallback(
    (stage: EvolutionStage): void => {
      const nextColor =
        pokemon && pokemon.types.length > 0
          ? getPokemonTypeColor(pokemon.types[0], colors)
          : resolvedColor ?? colors.primary;

      router.push({
        pathname: '/pokemon/[id]',
        params: { id: String(stage.id), name: stage.name, color: nextColor },
      });
    },
    [colors, pokemon, resolvedColor, router]
  );

  // English: Navigates to the persistent IV Check root tab passing the current Pokémon via route params
  // Español: Navega a la pestaña raíz persistente IV Check pasando el Pokémon actual por parámetros de ruta
  const handleOpenStatsJudge = useCallback((): void => {
    const targetId = pokemon?.id ?? numericFallbackId;
    const targetName = pokemon?.localizedName ?? resolvedName;
    router.navigate({
      pathname: '/stats-judge',
      params: { pokemonId: String(targetId), pokemonName: targetName },
    });
  }, [numericFallbackId, pokemon?.id, pokemon?.localizedName, resolvedName, router]);

  return (
    <PokemonDetailView
      pokemon={pokemon}
      normalHeroSprites={normalHeroSprites}
      shinyHeroSprites={shinyHeroSprites}
      enrichedMoves={enrichedMoves}
      enrichedAbilities={enrichedAbilities}
      isMovesCatalogLoading={isMovesCatalogLoading}
      fallbackId={numericFallbackId}
      fallbackName={resolvedName}
      fallbackColor={resolvedColor}
      isLoading={isLoading}
      isFavorite={isFavorite}
      onToggleFavorite={toggleFavorite}
      onBackPressed={handleBackPressed}
      evolutionChains={evolutionChains}
      hasEvolutions={hasEvolutions}
      isEvolutionLoading={isEvolutionLoading}
      onSelectEvolution={handleSelectEvolution}
      typeMatchups={typeMatchups}
      isMatchupsLoading={isMatchupsLoading}
      onOpenStatsJudge={handleOpenStatsJudge}
    />
  );
};
