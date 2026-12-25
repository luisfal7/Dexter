import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { triggerLightImpact } from '@/shared/platform';
import { useTheme } from '@/shared/theme';
import { usePokemonSearch, usePokemonSearchActions } from '../hooks';
import type { PokemonSearchResult } from '../types';
import { PokemonSearchBar } from './PokemonSearchBar';
import { PokemonSearchOverlay } from './PokemonSearchOverlay';

// English: Auto-dismiss duration for the friendly max-5 compare limit banner inside the search overlay
// Español: Duración de auto-cierre para el aviso amable de límite máximo de 5 Pokémon en el buscador
const LIMIT_BANNER_AUTO_DISMISS_MS = 3500;

// English: Strictly typed props for the PokemonSearchContainer facade connector
// Español: Props estrictamente tipadas para el conector fachada PokemonSearchContainer
export interface PokemonSearchContainerProps {
  placeholder?: string;
  enableQuickActions?: boolean;
  onSelectPokemon?: (pokemon: PokemonSearchResult) => void;
  style?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

// English: Container connecting cached search, quick favorite/compare actions, and full-screen overlay modal
// Español: Contenedor que conecta búsqueda cacheada, acciones rápidas de favorito/comparativa y el modal de búsqueda
export const PokemonSearchContainer: React.FC<PokemonSearchContainerProps> = ({
  placeholder, enableQuickActions = true, onSelectPokemon, style, inputContainerStyle, testID,
}) => {
  const router = useRouter();
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showLimitBanner, setShowLimitBanner] = useState(false);
  const limitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { results, totalMatches, hasMore, isLoading, isError, refetch } = usePokemonSearch(query);
  const {
    favoriteIds, comparePositions, compareCount, maxCompareSlots,
    isCompareFull, toggleFavoritePokemon, toggleComparePokemon,
  } = usePokemonSearchActions(isOpen && enableQuickActions);

  // English: Clears any active auto-dismiss timer and hides the compare limit banner immediately
  // Español: Limpia cualquier temporizador activo de auto-cierre y oculta de inmediato el aviso de límite
  const clearLimitBanner = useCallback((): void => {
    if (limitTimerRef.current !== null) {
      clearTimeout(limitTimerRef.current);
      limitTimerRef.current = null;
    }
    setShowLimitBanner(false);
  }, []);

  // English: Guarantees no dangling timer survives when PokemonSearchContainer unmounts
  // Español: Garantiza que ningún temporizador quede pendiente al desmontar PokemonSearchContainer
  useEffect(() => clearLimitBanner, [clearLimitBanner]);

  // English: Closes overlay, dismisses keyboard, resets query, and clears any active limit notice
  // Español: Cierra el modal, oculta el teclado, limpia la consulta y descarta cualquier aviso de límite
  const closeAndReset = useCallback((): void => {
    clearLimitBanner();
    Keyboard.dismiss();
    setIsOpen(false);
    setQuery('');
  }, [clearLimitBanner]);

  // English: Opens the search overlay modal, clears query, or retries the search index on error
  // Español: Abre el modal de búsqueda, limpia la consulta o reintenta el índice de búsqueda tras un error
  const handleOpenSearch = useCallback((): void => { setIsOpen(true); }, []);
  const handleClear = useCallback((): void => { setQuery(''); }, []);
  const handleRetry = useCallback((): void => { void refetch(); }, [refetch]);

  // English: Closes overlay and keyboard on first tap, then delegates selection or navigates to detail
  // Español: Cierra el modal y el teclado en el primer toque y delega la selección o navega al detalle
  const handleSelectPokemon = useCallback(
    (pokemon: PokemonSearchResult): void => {
      closeAndReset();
      if (onSelectPokemon) {
        onSelectPokemon(pokemon);
        return;
      }
      router.push({ pathname: '/pokemon/[id]', params: { id: String(pokemon.id), name: pokemon.name, color: colors.primary } });
    },
    [closeAndReset, colors.primary, onSelectPokemon, router]
  );

  // English: Toggles a favorite in place with subtle haptic feedback keeping keyboard and query open
  // Español: Alterna un favorito en sitio con háptica sutil manteniendo abiertos el teclado y la búsqueda
  const handleToggleFavorite = useCallback(
    (pokemon: PokemonSearchResult): void => {
      triggerLightImpact();
      toggleFavoritePokemon(pokemon);
    },
    [toggleFavoritePokemon]
  );

  // English: Toggles compare slot (1-5) in place or displays the temporary max-5 notice without closing search
  // Español: Alterna un espacio de comparativa (1-5) en sitio o muestra el aviso temporal de límite 5 sin cerrar
  const handleToggleCompare = useCallback(
    (pokemon: PokemonSearchResult): void => {
      triggerLightImpact();
      if (toggleComparePokemon(pokemon) === 'full') {
        if (limitTimerRef.current !== null) clearTimeout(limitTimerRef.current);
        setShowLimitBanner(true);
        limitTimerRef.current = setTimeout(() => {
          limitTimerRef.current = null;
          setShowLimitBanner(false);
        }, LIMIT_BANNER_AUTO_DISMISS_MS);
        return;
      }
      clearLimitBanner();
    },
    [clearLimitBanner, toggleComparePokemon]
  );

  // English: Closes search cleanly and navigates directly to /compare tab with the numbered selection ready
  // Español: Cierra el buscador limpiamente y navega directo a la pestaña /compare con la selección lista
  const handleOpenCompare = useCallback((): void => {
    closeAndReset();
    router.navigate('/compare');
  }, [closeAndReset, router]);

  return (
    <>
      <PokemonSearchBar onOpenSearch={handleOpenSearch} placeholder={placeholder} style={style} inputContainerStyle={inputContainerStyle} testID={testID} />

      <PokemonSearchOverlay
        isOpen={isOpen}
        query={query}
        results={results}
        totalMatches={totalMatches}
        hasMore={hasMore}
        isLoading={isLoading}
        isError={isError}
        placeholder={placeholder}
        enableQuickActions={enableQuickActions}
        favoriteIds={favoriteIds}
        comparePositions={comparePositions}
        compareCount={compareCount}
        maxCompareSlots={maxCompareSlots}
        isCompareFull={isCompareFull}
        showLimitBanner={showLimitBanner}
        onDismissLimitBanner={clearLimitBanner}
        onChangeQuery={setQuery}
        onClear={handleClear}
        onRetry={handleRetry}
        onClose={closeAndReset}
        onSelectPokemon={handleSelectPokemon}
        onToggleFavorite={handleToggleFavorite}
        onToggleCompare={handleToggleCompare}
        onOpenCompare={handleOpenCompare}
      />
    </>
  );
};
