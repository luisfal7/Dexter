import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

// English: Maximum number of pre-formatted moves displayed in the summary tab
// Español: Cantidad máxima de movimientos pre-formateados mostrados en la pestaña de resumen
const MAX_VISIBLE_MOVES = 10;
const MOVE_DIVIDER_HEIGHT = 1;

// English: Strictly typed props for the pure presentational PokemonMoves component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonMoves
export interface PokemonMovesProps {
  moves: readonly string[];
}

// English: Pure presentational list of pre-formatted Pokémon move names
// Español: Lista presentacional pura de nombres de movimientos Pokémon ya formateados
const PokemonMovesComponent: React.FC<PokemonMovesProps> = ({ moves }) => {
  const { t } = useTranslation();
  const visibleMoves = moves.slice(0, MAX_VISIBLE_MOVES);

  if (visibleMoves.length === 0) {
    return (
      <Text style={styles.emptyText}>{t('pokemonDetail.moves.empty')}</Text>
    );
  }

  return (
    <View style={styles.container}>
      {visibleMoves.map((moveName) => (
        <View key={moveName} style={styles.moveRow}>
          <Text style={styles.moveText}>{moveName}</Text>
        </View>
      ))}
    </View>
  );
};

// English: Memoized export preventing redundant move list re-renders
// Español: Exportación memoizada que evita re-renderizados redundantes de la lista de movimientos
export const PokemonMoves = React.memo(PokemonMovesComponent);

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xs,
  },
  moveRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: MOVE_DIVIDER_HEIGHT,
    borderBottomColor: colors.border,
  },
  moveText: {
    ...typography.body,
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});
