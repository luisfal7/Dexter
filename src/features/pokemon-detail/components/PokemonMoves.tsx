import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '@/shared/components';
import { metrics, radii, spacing, typography, useTheme, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonMoveSummary } from '../types';
import {
  filterPokemonMoves,
  getAvailableLearnMethods,
  type MoveCategoryFilter,
  type MoveMethodFilter,
} from './moveFilters';
import { MoveDetailModal } from './MoveDetailModal';
import { PokemonMoveRow } from './PokemonMoveRow';
import { PokemonMovesFilterBar } from './PokemonMovesFilterBar';

// English: Progressive reveal batch size keeping Moves tab rendering fast on 100+ move Pokémon
// Español: Tamaño de bloque de revelación progresiva que mantiene rápido el renderizado en Pokémon con 100+ ataques
const MOVES_PAGE_SIZE = 25;
const BUTTON_ACTIVE_OPACITY = 0.75;
const SHOW_MORE_BORDER_WIDTH = 1;

// English: Strictly typed props for the enriched PokemonMoves tab panel
// Español: Props estrictamente tipadas para el panel enriquecido de la pestaña PokemonMoves
export interface PokemonMovesProps {
  pokemonId: number;
  moves: readonly PokemonMoveSummary[];
  isCatalogLoading?: boolean;
  accentColor: string;
  onSelectMove?: (move: PokemonMoveSummary) => void;
}

// English: Builds reactive styles for PokemonMoves from the active theme palette
// Español: Construye estilos reactivos para PokemonMoves desde la paleta de tema activa
const createPokemonMovesStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { paddingVertical: spacing.xs },
    showMoreButton: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
      marginTop: spacing.base, paddingVertical: spacing.md, paddingHorizontal: spacing.lg,
      borderRadius: radii.pill, backgroundColor: colors.surfaceSubtle,
      borderWidth: SHOW_MORE_BORDER_WIDTH, borderColor: colors.border,
    },
    showMoreText: { ...typography.bodyBold, color: colors.textPrimary },
    emptyResetButton: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radii.pill },
    emptyResetButtonText: { ...typography.bodyBold, color: colors.textInverse },
  });

// English: Enriched Moves tab displaying wrapping filters, flat move rows, and progressive reveal without fixed truncation
// Español: Pestaña Moves enriquecida con filtros envolventes, filas planas y revelación progresiva sin truncamiento fijo
const PokemonMovesComponent: React.FC<PokemonMovesProps> = ({
  pokemonId, moves, isCatalogLoading = false, accentColor, onSelectMove,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonMovesStyles);
  const [selectedMethod, setSelectedMethod] = useState<MoveMethodFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<MoveCategoryFilter>('all');
  const [visibleCount, setVisibleCount] = useState(MOVES_PAGE_SIZE);
  const [selectedMove, setSelectedMove] = useState<PokemonMoveSummary | null>(null);

  // English: Resets active filters, pagination window, and any open move modal when navigating to another Pokémon
  // Español: Reinicia filtros activos, ventana de paginación y cualquier modal abierto al navegar hacia otro Pokémon
  useEffect(() => {
    setSelectedMethod('all');
    setSelectedCategory('all');
    setVisibleCount(MOVES_PAGE_SIZE);
    setSelectedMove(null);
  }, [pokemonId]);

  const availableMethods = useMemo(() => getAvailableLearnMethods(moves), [moves]);
  const filteredMoves = useMemo(
    () => filterPokemonMoves(moves, selectedMethod, selectedCategory),
    [moves, selectedCategory, selectedMethod]
  );
  const visibleMoves = useMemo(() => filteredMoves.slice(0, visibleCount), [filteredMoves, visibleCount]);
  const remainingCount = Math.max(0, filteredMoves.length - visibleMoves.length);
  const hasActiveFilters = selectedMethod !== 'all' || selectedCategory !== 'all';

  // English: Updates method/category filters, resets pagination, or reveals next batch of 25 moves
  // Español: Actualiza filtros de método/categoría, reinicia paginación o revela el siguiente bloque de 25 ataques
  const handleSelectMethod = useCallback((method: MoveMethodFilter): void => {
    setSelectedMethod(method); setVisibleCount(MOVES_PAGE_SIZE);
  }, []);
  const handleSelectCategory = useCallback((category: MoveCategoryFilter): void => {
    setSelectedCategory(category); setVisibleCount(MOVES_PAGE_SIZE);
  }, []);
  const handleResetFilters = useCallback((): void => {
    setSelectedMethod('all'); setSelectedCategory('all'); setVisibleCount(MOVES_PAGE_SIZE);
  }, []);
  const handleShowMore = useCallback((): void => { setVisibleCount((current) => current + MOVES_PAGE_SIZE); }, []);

  // English: Opens or closes the Move Detail Card modal while preserving list filters and scroll
  // Español: Abre o cierra el modal Move Detail Card preservando los filtros y el desplazamiento
  const handleSelectMove = useCallback((move: PokemonMoveSummary): void => {
    setSelectedMove(move); onSelectMove?.(move);
  }, [onSelectMove]);
  const handleCloseMoveModal = useCallback((): void => { setSelectedMove(null); }, []);

  if (moves.length === 0) {
    return (
      <EmptyState fullScreen={false} iconName="flash-off-outline" iconSize={metrics.icons.xl} title={t('pokemonDetail.moves.empty')} />
    );
  }

  return (
    <View style={styles.container}>
      <PokemonMovesFilterBar
        availableMethods={availableMethods}
        selectedMethod={selectedMethod}
        selectedCategory={selectedCategory}
        filteredCount={filteredMoves.length}
        hasActiveFilters={hasActiveFilters}
        isCatalogLoading={isCatalogLoading}
        accentColor={accentColor}
        onSelectMethod={handleSelectMethod}
        onSelectCategory={handleSelectCategory}
        onResetFilters={handleResetFilters}
      />

      {filteredMoves.length === 0 ? (
        <EmptyState
          fullScreen={false}
          iconName="filter-outline"
          iconSize={metrics.icons.xl}
          title={t('pokemonDetail.moves.filters.emptyFiltered')}
          action={
            <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={handleResetFilters} accessibilityRole="button" accessibilityLabel={t('pokemonDetail.moves.filters.reset')} style={[styles.emptyResetButton, { backgroundColor: accentColor }]}>
              <Text style={styles.emptyResetButtonText}>{t('pokemonDetail.moves.filters.reset')}</Text>
            </TouchableOpacity>
          }
        />
      ) : (
        <View>
          {visibleMoves.map((move) => (
            <PokemonMoveRow key={move.slug} move={move} onPress={handleSelectMove} />
          ))}

          {remainingCount > 0 ? (
            <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={handleShowMore} accessibilityRole="button" accessibilityLabel={t('pokemonDetail.moves.filters.showMore', { remaining: remainingCount })} style={styles.showMoreButton}>
              <Text style={styles.showMoreText}>{t('pokemonDetail.moves.filters.showMore', { remaining: remainingCount })}</Text>
              <Ionicons name="chevron-down" size={metrics.icons.sm} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      <MoveDetailModal move={selectedMove} onClose={handleCloseMoveModal} />
    </View>
  );
};

// English: Memoized export preventing redundant Moves tab re-renders during detail parallax
// Español: Exportación memoizada que evita re-renderizados redundantes de la pestaña Moves durante el paralaje
export const PokemonMoves = React.memo(PokemonMovesComponent);
