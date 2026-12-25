import React from 'react';
import { PokemonListContainer } from '@/features/pokedex';

// English: Lightweight tab route wrapper rendering the full National Pokédex list
// Español: Envoltorio ligero de pestaña que renderiza la lista completa de la Pokédex Nacional
export default function PokedexTabRoute(): React.JSX.Element {
  return (
    <PokemonListContainer
      mode="national"
      showBackButton={false}
      bottomTabClearance
    />
  );
}
