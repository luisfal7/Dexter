import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonVersionEncounterGroup } from '../types';
import { PokemonEncounterRow } from './PokemonEncounterRow';
import { createPokemonEncounterVersionGroupStyles } from './PokemonEncounterVersionGroup.styles';

// English: Progressive reveal batch size and touch opacity for game-edition accordions
// Español: Tamaño de bloque de revelación progresiva y opacidad táctil para acordeones por edición
const INITIAL_VISIBLE_LOCATIONS = 10;
const LOCATIONS_PAGE_STEP = 10;
const BUTTON_ACTIVE_OPACITY = 0.75;

// English: Strictly typed generation label keys reusing pokedex.generations without duplicating strings
// Español: Llaves estrictamente tipadas de generación reutilizando pokedex.generations sin duplicar cadenas
const GENERATION_NAME_KEYS = {
  1: 'pokedex.generations.1.name', 2: 'pokedex.generations.2.name', 3: 'pokedex.generations.3.name',
  4: 'pokedex.generations.4.name', 5: 'pokedex.generations.5.name', 6: 'pokedex.generations.6.name',
  7: 'pokedex.generations.7.name', 8: 'pokedex.generations.8.name', 9: 'pokedex.generations.9.name',
} as const;

type SupportedGenerationNumber = keyof typeof GENERATION_NAME_KEYS;

// English: Type guard verifying whether a numeric generation maps to a supported localized key
// Español: Guardia de tipo que verifica si una generación numérica corresponde a una llave localizada soportada
const isSupportedGeneration = (value: number): value is SupportedGenerationNumber =>
  value >= 1 && value <= 9 && Number.isInteger(value);

// English: Strictly typed props for the private collapsible PokemonEncounterVersionGroup card
// Español: Props estrictamente tipadas para la tarjeta acordeón privada PokemonEncounterVersionGroup
export interface PokemonEncounterVersionGroupProps {
  group: PokemonVersionEncounterGroup;
  isExpanded: boolean;
  accentColor: string;
  onToggle: (versionSlug: string) => void;
}

// English: Collapsible game-edition accordion card revealing consolidated wild locations in 10-row batches
// Español: Tarjeta acordeón colapsable por edición del juego que revela ubicaciones consolidadas de 10 en 10
const PokemonEncounterVersionGroupComponent: React.FC<PokemonEncounterVersionGroupProps> = ({
  group, isExpanded, accentColor, onToggle,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonEncounterVersionGroupStyles);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_LOCATIONS);

  // English: Resets local pagination cleanly when switching editions or Pokémon
  // Español: Reinicia la paginación local limpiamente al cambiar de edición o Pokémon
  useEffect(() => { setVisibleCount(INITIAL_VISIBLE_LOCATIONS); }, [group.versionSlug, group.entries]);

  // English: Notifies the parent encounters list to expand or collapse this game edition
  // Español: Notifica a la lista padre de encuentros para expandir o contraer esta edición del juego
  const handleToggle = useCallback((): void => { onToggle(group.versionSlug); }, [group.versionSlug, onToggle]);

  // English: Reveals the next batch of 10 locations inside this expanded edition
  // Español: Revela el siguiente bloque de 10 ubicaciones dentro de esta edición expandida
  const handleShowMoreLocations = useCallback((): void => {
    setVisibleCount((current) => current + LOCATIONS_PAGE_STEP);
  }, []);

  const locationsCountLabel = t('pokemonDetail.encounters.locationsCount', { count: group.entries.length });
  const generationLabel =
    group.generationNumber !== null && isSupportedGeneration(group.generationNumber)
      ? t(GENERATION_NAME_KEYS[group.generationNumber])
      : null;
  const visibleEntries = isExpanded ? group.entries.slice(0, visibleCount) : [];
  const remainingLocations = Math.max(0, group.entries.length - visibleEntries.length);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.header}
        activeOpacity={BUTTON_ACTIVE_OPACITY}
        onPress={handleToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        accessibilityLabel={`${group.versionName}, ${locationsCountLabel}`}
        accessibilityHint={t(isExpanded ? 'pokemonDetail.encounters.collapseHint' : 'pokemonDetail.encounters.expandHint')}
      >
        <View style={styles.headerTextGroup}>
          <Text style={styles.versionName} numberOfLines={1}>{group.versionName}</Text>
          <View style={styles.metaBadges}>
            {generationLabel ? (
              <View style={styles.generationPill}>
                <Text style={styles.generationText} numberOfLines={1}>{generationLabel}</Text>
              </View>
            ) : null}
            <Text style={styles.countText} numberOfLines={1}>{locationsCountLabel}</Text>
          </View>
        </View>

        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={metrics.icons.md}
          color={isExpanded ? accentColor : colors.textMuted}
        />
      </TouchableOpacity>

      {isExpanded ? (
        <View style={styles.body}>
          {visibleEntries.map((entry) => (
            <PokemonEncounterRow key={entry.id} entry={entry} />
          ))}

          {remainingLocations > 0 ? (
            <TouchableOpacity
              style={styles.showMoreButton}
              activeOpacity={BUTTON_ACTIVE_OPACITY}
              onPress={handleShowMoreLocations}
              accessibilityRole="button"
              accessibilityLabel={t('pokemonDetail.encounters.showMoreLocations', { remaining: remainingLocations })}
            >
              <Text style={styles.showMoreText}>
                {t('pokemonDetail.encounters.showMoreLocations', { remaining: remainingLocations })}
              </Text>
              <Ionicons name="chevron-down" size={metrics.icons.sm} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

// English: Memoized export preventing unrelated accordion cards from re-rendering when toggling one edition
// Español: Exportación memoizada que evita re-renderizados en otras tarjetas acordeón al alternar una edición
export const PokemonEncounterVersionGroup = React.memo(PokemonEncounterVersionGroupComponent);
