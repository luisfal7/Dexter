import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { PokemonListContainer } from '@/features/pokedex';
import { useTranslation } from '@/shared/i18n';

// English: Strictly typed route parameters for the filtered Pokémon list screen
// Español: Parámetros de ruta estrictamente tipados para la pantalla de lista filtrada de Pokémon
type PokemonListParams = {
  type?: string;
  generation?: string;
  title?: string;
};

// English: Lightweight route wrapper passing typed filter params to PokemonListContainer
// Español: Envoltorio ligero de ruta que pasa parámetros de filtro tipados a PokemonListContainer
export default function PokemonListRoute(): React.JSX.Element {
  const { t } = useTranslation();
  const { type, generation, title } = useLocalSearchParams<PokemonListParams>();

  return (
    <>
      <Stack.Screen options={{ title: title ?? t('screens.pokemonList'), headerShown: false }} />
      <PokemonListContainer type={type} generation={generation} title={title} />
    </>
  );
}
