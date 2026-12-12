import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { PokemonDetailContainer } from '@/features/pokemon-detail';
import { useTranslation } from '@/shared/i18n';

// English: Strictly typed dynamic route parameters for the Pokémon detail screen
// Español: Parámetros dinámicos de ruta estrictamente tipados para la pantalla de detalle de Pokémon
type PokemonDetailParams = {
  id: string;
  name?: string;
  color?: string;
};

// English: Lightweight route wrapper passing typed dynamic params to PokemonDetailContainer
// Español: Envoltorio ligero de ruta que pasa parámetros dinámicos tipados a PokemonDetailContainer
export default function PokemonDetailRoute(): React.JSX.Element {
  const { t } = useTranslation();
  const { id, name, color } = useLocalSearchParams<PokemonDetailParams>();

  return (
    <>
      <Stack.Screen options={{ title: name ?? t('screens.pokemonDetail'), headerShown: false }} />
      <PokemonDetailContainer id={id} name={name} color={color} />
    </>
  );
}
