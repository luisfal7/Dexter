import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, LoadingState } from '@/shared/components';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonEncounters } from '../hooks';
import { PokemonEncounterVersionGroup } from './PokemonEncounterVersionGroup';
import { styles } from './PokemonEncounters.styles';

// English: Progressive reveal and default accordion expansion constants keeping omnipresent Pokémon fast
// Español: Constantes de revelación progresiva y expansión por defecto para mantener ágiles Pokémon omnipresentes
const INITIAL_VISIBLE_EDITIONS = 8;
const EDITIONS_PAGE_STEP = 8;
const AUTO_EXPAND_MAX_EDITIONS = 2;
const BUTTON_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the private lazy-mounted PokemonEncounters tab panel
// Español: Props estrictamente tipadas para el panel privado de pestaña montado bajo demanda PokemonEncounters
export interface PokemonEncountersProps {
  pokemonId: number;
  accentColor: string;
}

// English: Lazy-mounted "Where to Catch" tab grouping consolidated encounters into collapsible game-edition cards
// Español: Pestaña "Dónde capturarlo" montada bajo demanda que agrupa encuentros en tarjetas acordeón por edición
const PokemonEncountersComponent: React.FC<PokemonEncountersProps> = ({ pokemonId, accentColor }) => {
  const { i18n, t } = useTranslation();
  const activeLanguage = i18n.resolvedLanguage ?? i18n.language;

  const { groups, totalEditions, totalLocations, isLoading, isError, refetch } =
    usePokemonEncounters(pokemonId, activeLanguage, true);

  const [visibleEditionsCount, setVisibleEditionsCount] = useState(INITIAL_VISIBLE_EDITIONS);
  const [userExpandedMap, setUserExpandedMap] = useState<Readonly<Record<string, boolean>> | null>(null);

  // English: Resets expanded accordions and edition pagination cleanly when navigating via Evolution Chain
  // Español: Reinicia acordeones expandidos y paginación de ediciones al navegar desde la Cadena Evolutiva
  useEffect(() => {
    setVisibleEditionsCount(INITIAL_VISIBLE_EDITIONS);
    setUserExpandedMap(null);
  }, [pokemonId]);

  // English: Expands only the newest edition by default (or both when 2 or fewer editions exist)
  // Español: Expande solo la edición más reciente por defecto (o ambas cuando existen 2 o menos ediciones)
  const defaultExpandedMap = useMemo((): Readonly<Record<string, boolean>> => {
    if (groups.length === 0) {
      return {};
    }
    if (groups.length <= AUTO_EXPAND_MAX_EDITIONS) {
      return Object.fromEntries(groups.map((group) => [group.versionSlug, true]));
    }
    return { [groups[0].versionSlug]: true };
  }, [groups]);

  const effectiveExpandedMap = userExpandedMap ?? defaultExpandedMap;

  // English: Toggles an individual game-edition accordion starting from the default expansion map
  // Español: Alterna el acordeón de una edición individual partiendo del mapa de expansión predeterminado
  const handleToggleVersion = useCallback(
    (versionSlug: string): void => {
      setUserExpandedMap((previous) => {
        const base = previous ?? defaultExpandedMap;
        return { ...base, [versionSlug]: !base[versionSlug] };
      });
    },
    [defaultExpandedMap]
  );

  // English: Reveals the next batch of 8 older game editions on demand
  // Español: Revela bajo demanda el siguiente bloque de 8 ediciones anteriores del juego
  const handleShowMoreEditions = useCallback((): void => {
    setVisibleEditionsCount((current) => current + EDITIONS_PAGE_STEP);
  }, []);

  // English: Retries loading encounter locations after a transient network error
  // Español: Reintenta cargar las ubicaciones de encuentro tras un error transitorio de red
  const handleRetry = useCallback((): void => {
    void refetch();
  }, [refetch]);

  if (isLoading && groups.length === 0) {
    return <LoadingState fullScreen={false} message={t('common.loading')} color={accentColor} />;
  }

  if (isError && groups.length === 0) {
    return (
      <EmptyState
        fullScreen={false}
        iconName="alert-circle-outline"
        iconSize={metrics.icons.xl}
        title={t('pokemonDetail.encounters.loadError')}
        action={
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: accentColor }]}
            activeOpacity={BUTTON_ACTIVE_OPACITY}
            onPress={handleRetry}
            accessibilityRole="button"
            accessibilityLabel={t('common.retry')}
          >
            <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        }
      />
    );
  }

  if (groups.length === 0) {
    return (
      <EmptyState
        fullScreen={false}
        iconName="compass-outline"
        iconSize={metrics.icons.xl}
        title={t('pokemonDetail.encounters.emptyTitle')}
        description={t('pokemonDetail.encounters.emptySubtitle')}
      />
    );
  }

  const visibleGroups = groups.slice(0, visibleEditionsCount);
  const remainingEditions = Math.max(0, groups.length - visibleGroups.length);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title} accessibilityRole="header">{t('pokemonDetail.encounters.title')}</Text>
        <Text style={styles.summaryText}>
          {t('pokemonDetail.encounters.summaryCount', { editions: totalEditions, locations: totalLocations })}
        </Text>
      </View>

      <View style={styles.groupsList}>
        {visibleGroups.map((group) => (
          <PokemonEncounterVersionGroup
            key={group.versionSlug}
            group={group}
            isExpanded={Boolean(effectiveExpandedMap[group.versionSlug])}
            accentColor={accentColor}
            onToggle={handleToggleVersion}
          />
        ))}
      </View>

      {remainingEditions > 0 ? (
        <TouchableOpacity
          style={styles.showMoreEditionsButton}
          activeOpacity={BUTTON_ACTIVE_OPACITY}
          onPress={handleShowMoreEditions}
          accessibilityRole="button"
          accessibilityLabel={t('pokemonDetail.encounters.showMoreEditions', { remaining: remainingEditions })}
        >
          <Text style={styles.showMoreEditionsText}>
            {t('pokemonDetail.encounters.showMoreEditions', { remaining: remainingEditions })}
          </Text>
          <Ionicons name="chevron-down" size={metrics.icons.sm} color={colors.textPrimary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// English: Memoized export keeping Encounters tab renders isolated from detail parallax scroll ticks
// Español: Exportación memoizada que aísla los renderizados de Captura del scroll paralaje del detalle
export const PokemonEncounters = React.memo(PokemonEncountersComponent);
