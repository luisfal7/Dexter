import React from 'react';
import { View } from 'react-native';
import { LoadingState } from '@/shared/components';
import { useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type {
  EvolutionStage,
  PokemonAbilitySummary,
  PokemonDetail,
  PokemonMoveSummary,
  TypeMatchupGroups,
} from '../types';
import { PokemonAbilities } from './PokemonAbilities';
import { PokemonAbout } from './PokemonAbout';
import { PokemonBreeding } from './PokemonBreeding';
import type { PokemonDetailTab } from './PokemonDetailTabs';
import { createPokemonDetailViewStyles } from './PokemonDetailView.styles';
import { PokemonEncounters } from './PokemonEncounters';
import { PokemonEvolution } from './PokemonEvolution';
import { PokemonMoves } from './PokemonMoves';
import { PokemonStats } from './PokemonStats';
import { PokemonTraining } from './PokemonTraining';
import { PokemonTypeMatchups } from './PokemonTypeMatchups';

// English: Strictly typed props for rendering the active Pokémon detail tab body
// Español: Props estrictamente tipadas para renderizar el contenido de la pestaña activa de detalle Pokémon
export interface PokemonDetailTabContentProps {
  activeTab: PokemonDetailTab;
  pokemon: PokemonDetail | null;
  enrichedMoves: readonly PokemonMoveSummary[];
  enrichedAbilities: readonly PokemonAbilitySummary[];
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
  onOpenStatsJudge?: () => void;
}

// English: Pure presentational dispatcher balancing biological info in About and combat/training info in Stats
// Español: Despachador presentacional puro que equilibra datos biológicos en About y combate/entrenamiento en Stats
const PokemonDetailTabContentComponent: React.FC<
  PokemonDetailTabContentProps
> = ({
  activeTab,
  pokemon,
  enrichedMoves,
  enrichedAbilities,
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
  onOpenStatsJudge,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createPokemonDetailViewStyles);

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
      <View style={styles.aboutSection}>
        <PokemonStats
          stats={pokemon.stats}
          totalStats={pokemon.totalStats}
          accentColor={accentColor}
          onOpenStatsJudge={onOpenStatsJudge}
        />
        <PokemonTypeMatchups
          matchups={typeMatchups}
          isLoading={isMatchupsLoading}
        />
        <PokemonTraining
          training={pokemon.training}
          accentColor={accentColor}
        />
      </View>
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

  if (activeTab === 'encounters') {
    return (
      <PokemonEncounters
        pokemonId={pokemon.id}
        accentColor={accentColor}
      />
    );
  }

  return (
    <View style={styles.aboutSection}>
      <PokemonAbout
        genus={pokemon.genus}
        specialKind={pokemon.specialKind}
        description={pokemon.description}
        heightInMeters={pokemon.heightInMeters}
        weightInKg={pokemon.weightInKg}
      />
      <PokemonAbilities
        pokemonId={pokemon.id}
        abilities={enrichedAbilities}
        accentColor={accentColor}
      />
      <PokemonBreeding breeding={pokemon.breeding} />
      <PokemonEvolution
        chains={evolutionChains}
        hasEvolutions={hasEvolutions}
        isLoading={isEvolutionLoading}
        isShiny={isShiny}
        currentPokemonId={pokemon.speciesId}
        onSelectPokemon={onSelectEvolution}
      />
    </View>
  );
};

// English: Memoized export keeping tab content switches responsive
// Español: Exportación memoizada que mantiene ágiles los cambios de contenido entre pestañas
export const PokemonDetailTabContent = React.memo(
  PokemonDetailTabContentComponent
);
