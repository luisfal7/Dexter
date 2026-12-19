import React from 'react';
import { View } from 'react-native';
import { LoadingState } from '@/shared/components';
import { useTranslation } from '@/shared/i18n';
import type {
  EvolutionStage,
  PokemonDetail,
  PokemonMoveSummary,
  TypeMatchupGroups,
} from '../types';
import { PokemonAbout } from './PokemonAbout';
import type { PokemonDetailTab } from './PokemonDetailTabs';
import { styles } from './PokemonDetailView.styles';
import { PokemonEvolution } from './PokemonEvolution';
import { PokemonMoves } from './PokemonMoves';
import { PokemonStats } from './PokemonStats';
import { PokemonTypeMatchups } from './PokemonTypeMatchups';

// English: Strictly typed props for rendering the active Pokémon detail tab body
// Español: Props estrictamente tipadas para renderizar el contenido de la pestaña activa de detalle Pokémon
export interface PokemonDetailTabContentProps {
  activeTab: PokemonDetailTab;
  pokemon: PokemonDetail | null;
  enrichedMoves: readonly PokemonMoveSummary[];
  isMovesCatalogLoading: boolean;
  isLoading: boolean;
  isShiny: boolean;
  accentColor: string;
  evolutionChains: readonly EvolutionStage[][];
  hasEvolutions: boolean;
  isEvolutionLoading: boolean;
  onSelectEvolution: (stage: EvolutionStage) => void;
  typeMatchups: TypeMatchupGroups;
  isMatchupsLoading: boolean;
}

// English: Pure presentational dispatcher rendering the active tab panel inside PokemonDetailView
// Español: Despachador presentacional puro que renderiza el panel de la pestaña activa dentro de PokemonDetailView
const PokemonDetailTabContentComponent: React.FC<
  PokemonDetailTabContentProps
> = ({
  activeTab,
  pokemon,
  enrichedMoves,
  isMovesCatalogLoading,
  isLoading,
  isShiny,
  accentColor,
  evolutionChains,
  hasEvolutions,
  isEvolutionLoading,
  onSelectEvolution,
  typeMatchups,
  isMatchupsLoading,
}) => {
  const { t } = useTranslation();

  if (isLoading && !pokemon) {
    return (
      <LoadingState
        fullScreen={false}
        message={t('common.loading')}
        color={accentColor}
      />
    );
  }

  if (!pokemon) {
    return null;
  }

  if (activeTab === 'stats') {
    return (
      <PokemonStats
        stats={pokemon.stats}
        totalStats={pokemon.totalStats}
        accentColor={accentColor}
      />
    );
  }

  if (activeTab === 'moves') {
    return (
      <PokemonMoves
        pokemonId={pokemon.id}
        moves={enrichedMoves}
        isCatalogLoading={isMovesCatalogLoading}
        accentColor={accentColor}
      />
    );
  }

  return (
    <View style={styles.aboutSection}>
      <PokemonAbout
        description={pokemon.description}
        heightInMeters={pokemon.heightInMeters}
        weightInKg={pokemon.weightInKg}
      />
      <PokemonEvolution
        chains={evolutionChains}
        hasEvolutions={hasEvolutions}
        isLoading={isEvolutionLoading}
        isShiny={isShiny}
        currentPokemonId={pokemon.id}
        onSelectPokemon={onSelectEvolution}
      />
      <PokemonTypeMatchups
        matchups={typeMatchups}
        isLoading={isMatchupsLoading}
      />
    </View>
  );
};

// English: Memoized export keeping tab content switches responsive
// Español: Exportación memoizada que mantiene ágiles los cambios de contenido entre pestañas
export const PokemonDetailTabContent = React.memo(
  PokemonDetailTabContentComponent
);
