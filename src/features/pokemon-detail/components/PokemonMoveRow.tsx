import React, { useCallback, type ComponentProps } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TypeBadge } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonMoveDamageClass, PokemonMoveSummary } from '../types';
import { createPokemonMoveRowStyles } from './PokemonMoveRow.styles';

// English: Interaction opacity and micro icon size constants for flat move rows
// Español: Constantes de opacidad de interacción y tamaño de micro-ícono para filas planas de movimientos
const ROW_ACTIVE_OPACITY = 0.72;
const CATEGORY_BADGE_ICON_SIZE = 11;

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Strictly typed literal i18n keys for non-level learn method badges
// Español: Llaves literales estrictamente tipadas de i18n para insignias de métodos de aprendizaje sin nivel
const METHOD_BADGE_KEYS = {
  'level-up': 'pokemonDetail.moves.methods.levelUp',
  machine: 'pokemonDetail.moves.methods.machine',
  egg: 'pokemonDetail.moves.methods.egg',
  tutor: 'pokemonDetail.moves.methods.tutor',
  other: 'pokemonDetail.moves.methods.other',
} as const;

// English: Semantic vector glyphs representing Physical, Special, and Status damage classes
// Español: Glifos vectoriales semánticos para las clases de daño Físico, Especial y Estado
const CATEGORY_ICONS: Readonly<Record<PokemonMoveDamageClass, MaterialIconName>> = {
  physical: 'sword',
  special: 'orbit',
  status: 'yin-yang',
};

// English: Strictly typed props for the private memoized PokemonMoveRow component
// Español: Props estrictamente tipadas para el componente privado memoizado PokemonMoveRow
export interface PokemonMoveRowProps {
  move: PokemonMoveSummary;
  onPress?: (move: PokemonMoveSummary) => void;
}

// English: Formats an optional numeric battle metric cleanly with localized em-dash fallback
// Español: Formatea una métrica numérica opcional de combate limpiamente con respaldo localizado
const formatMetric = (value: number | null, notAvailable: string): string =>
  value !== null ? String(value) : notAvailable;

// English: Flat shadow-free presentational row displaying move type, category, learn context, and battle metrics
// Español: Fila presentacional plana sin sombras que muestra tipo, categoría, aprendizaje y métricas del movimiento
const PokemonMoveRowComponent: React.FC<PokemonMoveRowProps> = ({ move, onPress }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonMoveRowStyles);
  const notAvailable = t('pokemonDetail.moves.metrics.notAvailable');

  // English: Emits the selected move summary opening the move detail modal
  // Español: Emite el resumen del movimiento seleccionado abriendo el modal de detalle
  const handlePress = useCallback((): void => { onPress?.(move); }, [move, onPress]);

  const learnLabel =
    move.learnMethod === 'level-up'
      ? move.levelLearnedAt !== null && move.levelLearnedAt > 0
        ? t('pokemonDetail.moves.levelBadge', { level: move.levelLearnedAt })
        : t('pokemonDetail.moves.initialLevel')
      : t(METHOD_BADGE_KEYS[move.learnMethod]);

  const categoryLabel =
    move.damageClass !== null
      ? t(`pokemonDetail.moves.categories.${move.damageClass}`)
      : notAvailable;

  const metricsData = [
    { key: 'power', label: t('pokemonDetail.moves.metrics.power'), value: move.power },
    { key: 'accuracy', label: t('pokemonDetail.moves.metrics.accuracy'), value: move.accuracy },
    { key: 'pp', label: t('pokemonDetail.moves.metrics.pp'), value: move.pp },
  ] as const;

  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={ROW_ACTIVE_OPACITY}
      onPress={handlePress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${move.name}, ${learnLabel}, ${categoryLabel}`}
    >
      <View style={styles.leftContent}>
        {move.type !== null ? (
          <TypeBadge
            type={move.type}
            label={t(`pokedex.types.${move.type}`, { defaultValue: move.type })}
            variant="icon"
            size="md"
          />
        ) : (
          <View style={styles.unknownTypeBadge}>
            <MaterialCommunityIcons name="help-circle-outline" size={metrics.icons.sm} color={colors.textSubtle} />
          </View>
        )}

        <View style={styles.infoColumn}>
          <Text style={styles.moveName} numberOfLines={1} ellipsizeMode="tail">{move.name}</Text>

          <View style={styles.metaRow}>
            <View style={styles.learnBadge}>
              <Text style={styles.learnBadgeText} numberOfLines={1}>{learnLabel}</Text>
            </View>

            {move.damageClass !== null ? (
              <View style={[styles.categoryBadge, { backgroundColor: colors.moveCategories[move.damageClass] }]}>
                <MaterialCommunityIcons name={CATEGORY_ICONS[move.damageClass]} size={CATEGORY_BADGE_ICON_SIZE} color={colors.textInverse} />
                <Text style={styles.categoryText} numberOfLines={1}>{categoryLabel}</Text>
              </View>
            ) : (
              <View style={styles.categoryFallbackBadge}>
                <Text style={styles.categoryFallbackText} numberOfLines={1}>{notAvailable}</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={styles.metricsRow}>
        {metricsData.map(({ key, label, value }) => (
          <View key={key} style={styles.metricColumn}>
            <Text style={styles.metricLabel} numberOfLines={1}>{label}</Text>
            <Text style={[styles.metricValue, value === null && styles.metricValueEmpty]} numberOfLines={1}>
              {formatMetric(value, notAvailable)}
            </Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
};

// English: Memoized export keeping large Pokémon move lists responsive during progressive reveal
// Español: Exportación memoizada que mantiene ágiles las listas largas de movimientos durante la revelación progresiva
export const PokemonMoveRow = React.memo(PokemonMoveRowComponent);
