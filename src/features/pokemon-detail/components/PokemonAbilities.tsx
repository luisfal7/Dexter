import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonAbilitySummary } from '../types';
import { AbilityDetailModal } from './AbilityDetailModal';
import { styles } from './PokemonAbilities.styles';

// English: Touch feedback opacity and micro badge icon size for interactive ability chips
// Español: Opacidad táctil y tamaño de micro-ícono para los chips interactivos de habilidades
const CHIP_ACTIVE_OPACITY = 0.72;
const HIDDEN_ICON_SIZE = 10;

// English: Strictly typed props for the private interactive PokemonAbilities section
// Español: Props estrictamente tipadas para la sección interactiva privada PokemonAbilities
export interface PokemonAbilitiesProps {
  pokemonId: number;
  abilities: readonly PokemonAbilitySummary[];
  accentColor: string;
}

// English: Interactive Abilities section distinguishing Normal vs Hidden abilities and opening AbilityDetailModal on tap
// Español: Sección interactiva de Habilidades diferenciando Normal vs Oculta y abriendo AbilityDetailModal al tocar
const PokemonAbilitiesComponent: React.FC<PokemonAbilitiesProps> = ({
  pokemonId,
  abilities,
  accentColor,
}) => {
  const { t } = useTranslation();
  const [selectedAbility, setSelectedAbility] =
    useState<PokemonAbilitySummary | null>(null);

  // English: Automatically closes any open ability modal when navigating to another Pokémon
  // Español: Cierra automáticamente cualquier modal de habilidad abierto al navegar a otro Pokémon
  useEffect(() => {
    setSelectedAbility(null);
  }, [pokemonId]);

  // English: Closes the Ability Detail Card modal preserving About tab scroll position
  // Español: Cierra el modal Ability Detail Card preservando la posición de scroll de la pestaña About
  const handleCloseModal = useCallback((): void => {
    setSelectedAbility(null);
  }, []);

  if (abilities.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('pokemonDetail.abilities.title')}</Text>

      <View style={styles.chipGrid}>
        {abilities.map((ability) => {
          const badgeLabel = ability.isHidden
            ? t('pokemonDetail.abilities.hiddenBadge')
            : t('pokemonDetail.abilities.normalBadge');

          return (
            <TouchableOpacity
              key={`${ability.slug}-${ability.slot}`}
              activeOpacity={CHIP_ACTIVE_OPACITY}
              onPress={() => setSelectedAbility(ability)}
              accessibilityRole="button"
              accessibilityLabel={`${ability.name}, ${badgeLabel}`}
              accessibilityHint={t('pokemonDetail.abilities.tapHint')}
              style={[
                styles.abilityChip,
                ability.isHidden && styles.abilityChipHidden,
              ]}
            >
              <View style={styles.chipContent}>
                <Text style={styles.abilityName} numberOfLines={1}>
                  {ability.name}
                </Text>

                {ability.isHidden ? (
                  <View style={styles.hiddenBadge}>
                    <Ionicons
                      name="sparkles"
                      size={HIDDEN_ICON_SIZE}
                      color={colors.textInverse}
                    />
                    <Text style={styles.hiddenBadgeText} numberOfLines={1}>
                      {badgeLabel}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.normalBadge}>
                    <Text style={styles.normalBadgeText} numberOfLines={1}>
                      {badgeLabel}
                    </Text>
                  </View>
                )}
              </View>

              <Ionicons
                name="chevron-forward"
                size={metrics.icons.sm}
                color={ability.isHidden ? colors.abilityHidden : colors.textSubtle}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      <AbilityDetailModal
        ability={selectedAbility}
        accentColor={accentColor}
        onClose={handleCloseModal}
      />
    </View>
  );
};

// English: Memoized export keeping About tab rendering lightweight
// Español: Exportación memoizada que mantiene ligero el renderizado de la pestaña About
export const PokemonAbilities = React.memo(PokemonAbilitiesComponent);
