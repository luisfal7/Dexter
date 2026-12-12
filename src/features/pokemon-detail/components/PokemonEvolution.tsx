import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LoadingState } from '@/shared/components';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { EvolutionStage } from '../types';
import { formatEvolutionTriggerGroup } from './formatEvolutionTriggers';
import { styles } from './PokemonEvolution.styles';

// English: Touch feedback opacity for selectable evolution stage nodes
// Español: Opacidad de respuesta táctil para nodos seleccionables de etapas evolutivas
const STAGE_ACTIVE_OPACITY = 0.7;

// English: Strictly typed props for the pure presentational PokemonEvolution component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonEvolution
export interface PokemonEvolutionProps {
  chains: readonly EvolutionStage[][];
  hasEvolutions: boolean;
  isLoading: boolean;
  isShiny: boolean;
  currentPokemonId: number;
  onSelectPokemon: (stage: EvolutionStage) => void;
}

// English: Formats an evolution species name with an uppercase initial letter
// Español: Formatea el nombre de especie de evolución con la primera letra en mayúscula
const formatStageName = (name: string): string => {
  if (name.length === 0) {
    return name;
  }
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// English: Pure presentational evolution chain viewer consuming adapted stages without network or router calls
// Español: Visor presentacional puro de cadena evolutiva que consume etapas adaptadas sin red ni llamadas al router
const PokemonEvolutionComponent: React.FC<PokemonEvolutionProps> = ({
  chains,
  hasEvolutions,
  isLoading,
  isShiny,
  currentPokemonId,
  onSelectPokemon,
}) => {
  const { t } = useTranslation();

  if (isLoading) {
    return <LoadingState fullScreen={false} size="small" />;
  }

  if (chains.length === 0 || !hasEvolutions) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        {t('pokemonDetail.evolution.title')}
      </Text>

      <View style={styles.columnContainer}>
        {chains.map((chain, chainIndex) => (
          <View key={`chain-${chainIndex}`} style={styles.evolutionRow}>
            {chain.map((stage, stageIndex) => {
              const isCurrent = stage.id === currentPokemonId;
              const imageUri = isShiny ? stage.shinyArtworkUrl : stage.artworkUrl;
              const triggerLabels = stage.triggers
                .map((group) => formatEvolutionTriggerGroup(group, t))
                .filter((label) => label.length > 0);

              return (
                <React.Fragment key={`${chainIndex}-${stage.id}`}>
                  {stageIndex > 0 ? (
                    <View style={styles.arrowContainer}>
                      <Ionicons
                        name="arrow-forward"
                        size={metrics.icons.sm}
                        color={colors.textSubtle}
                      />
                      {triggerLabels.length > 0 ? (
                        <View style={styles.triggersContainer}>
                          {triggerLabels.map((label, labelIndex) => (
                            <Text
                              key={`${stage.id}-trigger-${labelIndex}`}
                              style={styles.triggerText}
                              numberOfLines={2}
                            >
                              {label}
                            </Text>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  <TouchableOpacity
                    style={styles.stageButton}
                    onPress={() => onSelectPokemon(stage)}
                    activeOpacity={STAGE_ACTIVE_OPACITY}
                    disabled={isCurrent}
                    accessibilityRole="button"
                    accessibilityLabel={formatStageName(stage.name)}
                  >
                    <View
                      style={[
                        styles.imageCircle,
                        isCurrent && styles.activeImageCircle,
                      ]}
                    >
                      <Image
                        source={{ uri: imageUri }}
                        style={styles.stageImage}
                        contentFit="contain"
                      />
                    </View>
                    <Text
                      style={[
                        styles.stageName,
                        isCurrent && styles.activeStageName,
                      ]}
                      numberOfLines={1}
                    >
                      {formatStageName(stage.name)}
                    </Text>
                  </TouchableOpacity>
                </React.Fragment>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

// English: Memoized export keeping evolution tree rendering stable across tab switches
// Español: Exportación memoizada que mantiene estable el renderizado del árbol evolutivo al cambiar de pestaña
export const PokemonEvolution = React.memo(PokemonEvolutionComponent);
