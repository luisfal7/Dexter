import React, { useCallback, useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getPokemonTypeColor, useTheme } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonDetail, usePokemonEvolution, usePokemonTypeMatchups } from '../hooks';
import type { EvolutionStage } from '../types';
import { PokemonDetailView } from './PokemonDetailView';

// English: Opt-in keepPreviousData option preventing flashes when switching between alternate forms
// Español: Opción keepPreviousData que evita parpadeos al alternar entre formas alternas
const DETAIL_FORM_SWITCH_OPTIONS = { keepPreviousData: true } as const;

// English: Strictly typed route parameters and props for PokemonDetailContainer
// Español: Parámetros de ruta y props estrictamente tipados para PokemonDetailContainer
type PokemonDetailRouteParams = { id?: string; name?: string; color?: string };

export interface PokemonDetailContainerProps {
  id?: number | string;
  name?: string;
  color?: string;
}

// English: Normalizes optional route parameters and parses numeric IDs safely
// Español: Normaliza parámetros opcionales de ruta y parsea IDs numéricos de forma segura
const resolveParamValue = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

const parseNumericId = (value: number | string | undefined): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Number.parseInt(String(value ?? '0'), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

// English: Container orchestrating in-place form switching, detail, evolution, and type matchup hooks
// Español: Contenedor que orquesta cambio in-place de formas, detalle, evolución y tabla de tipos
export const PokemonDetailContainer: React.FC<PokemonDetailContainerProps> = ({
  id: propId, name: propName, color: propColor,
}) => {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  const routeParams = useLocalSearchParams<PokemonDetailRouteParams>();

  const resolvedId = propId ?? resolveParamValue(routeParams.id);
  const resolvedName = propName ?? resolveParamValue(routeParams.name) ?? '';
  const resolvedColor = propColor ?? resolveParamValue(routeParams.color);
  const numericFallbackId = parseNumericId(resolvedId);

  const [selectedFormId, setSelectedFormId] = useState<number | null>(null);
  const [pendingFormId, setPendingFormId] = useState<number | null>(null);

  // English: Resets local form override whenever the screen receives a different route Pokémon ID
  // Español: Reinicia el override local de forma siempre que la pantalla reciba otro ID de Pokémon por ruta
  useEffect(() => {
    setSelectedFormId(null);
    setPendingFormId(null);
  }, [resolvedId]);

  const activeQueryId = selectedFormId ?? resolvedId;

  const {
    pokemon, normalHeroSprites, shinyHeroSprites, enrichedMoves, enrichedAbilities,
    isMovesCatalogLoading, isFetchingVariant, isLoading, isError, isFavorite, toggleFavorite,
  } = usePokemonDetail(activeQueryId, i18n.resolvedLanguage ?? i18n.language, DETAIL_FORM_SWITCH_OPTIONS);

  // English: Clears chip spinner once the selected form resolves or reverts cleanly on network error
  // Español: Limpia el spinner del chip al resolverse la forma o revierte limpiamente ante error de red
  useEffect(() => {
    if (pendingFormId === null) return;
    if (pokemon?.id === pendingFormId) {
      setPendingFormId(null);
      return;
    }
    if (isError) {
      setPendingFormId(null);
      setSelectedFormId(pokemon?.id ?? null);
    }
  }, [isError, pendingFormId, pokemon?.id]);

  const { chains: evolutionChains, hasEvolutions, isLoading: isEvolutionLoading } =
    usePokemonEvolution(pokemon?.evolutionChainUrl);
  const { matchups: typeMatchups, isLoading: isMatchupsLoading } =
    usePokemonTypeMatchups(pokemon?.types);

  // English: Switches active form in-place without stacking new routes in navigation history
  // Español: Cambia la forma activa en la misma pantalla sin apilar nuevas rutas en el historial
  const handleSelectForm = useCallback(
    (formId: number): void => {
      if (formId === (pokemon?.id ?? numericFallbackId)) return;
      setSelectedFormId(formId);
      setPendingFormId(formId);
    },
    [numericFallbackId, pokemon?.id]
  );

  // English: Returns to the previous screen in one tap regardless of how many forms were inspected
  // Español: Regresa a la pantalla anterior en un toque sin importar cuántas formas se consultaron
  const handleBackPressed = useCallback((): void => { router.back(); }, [router]);

  // English: Navigates to a selected evolution stage reusing the current accent color fallback
  // Español: Navega hacia una etapa evolutiva seleccionada reutilizando el color de acento actual como respaldo
  const handleSelectEvolution = useCallback(
    (stage: EvolutionStage): void => {
      const nextColor =
        pokemon && pokemon.types.length > 0
          ? getPokemonTypeColor(pokemon.types[0], colors)
          : resolvedColor ?? colors.primary;
      router.push({ pathname: '/pokemon/[id]', params: { id: String(stage.id), name: stage.name, color: nextColor } });
    },
    [colors, pokemon, resolvedColor, router]
  );

  // English: Navigates to the persistent IV Check root tab passing the active form ID and localized name
  // Español: Navega a la pestaña raíz IV Check pasando el ID y nombre localizado de la forma activa
  const handleOpenStatsJudge = useCallback((): void => {
    const targetId = pokemon?.id ?? numericFallbackId;
    const targetName = pokemon?.localizedName ?? resolvedName;
    router.navigate({ pathname: '/stats-judge', params: { pokemonId: String(targetId), pokemonName: targetName } });
  }, [numericFallbackId, pokemon?.id, pokemon?.localizedName, resolvedName, router]);

  return (
    <PokemonDetailView
      pokemon={pokemon}
      normalHeroSprites={normalHeroSprites}
      shinyHeroSprites={shinyHeroSprites}
      enrichedMoves={enrichedMoves}
      enrichedAbilities={enrichedAbilities}
      isMovesCatalogLoading={isMovesCatalogLoading}
      pendingFormId={isFetchingVariant ? pendingFormId : null}
      onSelectForm={handleSelectForm}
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
