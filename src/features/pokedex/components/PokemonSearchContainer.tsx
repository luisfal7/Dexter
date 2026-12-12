import React, { useCallback, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/shared/theme';
import { usePokemonSearch } from '../hooks';
import type { PokemonSearchResult } from '../types';
import { PokemonSearchBar } from './PokemonSearchBar';

// English: Strictly typed props for the PokemonSearchContainer facade connector
// Español: Props estrictamente tipadas para el conector fachada PokemonSearchContainer
export interface PokemonSearchContainerProps {
  placeholder?: string;
  onSelectPokemon?: (pokemon: PokemonSearchResult) => void;
  style?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

// English: Container connecting the usePokemonSearch facade hook with the pure PokemonSearchBar view
// Español: Contenedor que conecta el hook fachada usePokemonSearch con la vista pura PokemonSearchBar
export const PokemonSearchContainer: React.FC<PokemonSearchContainerProps> = ({
  placeholder,
  onSelectPokemon,
  style,
  inputContainerStyle,
  testID,
}) => {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const { results } = usePokemonSearch(query);

  // English: Resets the active search query to an empty string
  // Español: Restablece la consulta de búsqueda activa a una cadena vacía
  const handleClear = useCallback((): void => {
    setQuery('');
  }, []);

  // English: Delegates Pokémon selection to an external callback or navigates to the detail screen
  // Español: Delega la selección del Pokémon a un callback externo o navega a la pantalla de detalle
  const handleSelectPokemon = useCallback(
    (pokemon: PokemonSearchResult): void => {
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
    <PokemonSearchBar
      query={query}
      onChangeQuery={setQuery}
      onClear={handleClear}
      results={results}
      onSelectPokemon={handleSelectPokemon}
      placeholder={placeholder}
      style={style}
      inputContainerStyle={inputContainerStyle}
      testID={testID}
    />
  );
};
