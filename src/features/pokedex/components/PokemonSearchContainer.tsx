import React, { useCallback, useState } from 'react';
import { Keyboard, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/shared/theme';
import { usePokemonSearch } from '../hooks';
import type { PokemonSearchResult } from '../types';
import { PokemonSearchBar } from './PokemonSearchBar';
import { PokemonSearchOverlay } from './PokemonSearchOverlay';

// English: Strictly typed props for the PokemonSearchContainer facade connector
// Español: Props estrictamente tipadas para el conector fachada PokemonSearchContainer
export interface PokemonSearchContainerProps {
  placeholder?: string;
  onSelectPokemon?: (pokemon: PokemonSearchResult) => void;
  style?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

// English: Container connecting usePokemonSearch with the compact search trigger and full-screen overlay modal
// Español: Contenedor que conecta usePokemonSearch con el disparador compacto y el modal superpuesto de búsqueda
export const PokemonSearchContainer: React.FC<PokemonSearchContainerProps> = ({
  placeholder,
  onSelectPokemon,
  style,
  inputContainerStyle,
  testID,
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { results, totalMatches, hasMore, isLoading, isError, refetch } =
    usePokemonSearch(query);

  // English: Opens the search overlay modal
  // Español: Abre el modal superpuesto de búsqueda
  const handleOpenSearch = useCallback((): void => {
    setIsOpen(true);
  }, []);

  // English: Dismisses the keyboard, closes the overlay, and resets the query
  // Español: Oculta el teclado, cierra el modal y restablece la consulta
  const handleCloseSearch = useCallback((): void => {
    Keyboard.dismiss();
    setIsOpen(false);
    setQuery('');
  }, []);

  // English: Resets the active search query without closing the overlay
  // Español: Restablece la consulta de búsqueda activa sin cerrar el modal
  const handleClear = useCallback((): void => {
    setQuery('');
  }, []);

  // English: Retries fetching the global Pokémon search index after an error
  // Español: Reintenta cargar el índice global de búsqueda Pokémon tras un error
  const handleRetry = useCallback((): void => {
    void refetch();
  }, [refetch]);

  // English: Closes overlay and keyboard on first tap, then delegates selection or navigates to detail
  // Español: Cierra el modal y el teclado en el primer toque y delega la selección o navega al detalle
  const handleSelectPokemon = useCallback(
    (pokemon: PokemonSearchResult): void => {
      Keyboard.dismiss();
      setIsOpen(false);
      setQuery('');

      if (onSelectPokemon) {
        onSelectPokemon(pokemon);
        return;
      }

      router.push({
        pathname: '/pokemon/[id]',
        params: {
          id: String(pokemon.id),
          name: pokemon.name,
          color: colors.primary,
        },
      });
    },
    [onSelectPokemon, router]
  );

  return (
    <>
      <PokemonSearchBar
        onOpenSearch={handleOpenSearch}
        placeholder={placeholder}
        style={style}
        inputContainerStyle={inputContainerStyle}
        testID={testID}
      />

      <PokemonSearchOverlay
        isOpen={isOpen}
        query={query}
        results={results}
        totalMatches={totalMatches}
        hasMore={hasMore}
        isLoading={isLoading}
        isError={isError}
        placeholder={placeholder}
        onChangeQuery={setQuery}
        onClear={handleClear}
        onRetry={handleRetry}
        onClose={handleCloseSearch}
        onSelectPokemon={handleSelectPokemon}
      />
    </>
  );
};
