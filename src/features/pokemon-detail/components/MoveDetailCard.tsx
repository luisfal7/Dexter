import React, { useMemo, type ComponentProps } from 'react';
import { ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { EmptyState, LoadingState, TypeBadge } from '@/shared/components';
import { getPokemonTypeColor, metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonMoveDamageClass, PokemonMoveDetail, PokemonMoveSummary } from '../types';
import { formatMoveMechanics } from './formatMoveMechanics';
import { createMoveDetailCardStyles } from './MoveDetailCard.styles';

// English: Layout ratio, opacity, and icon constants for the Move Detail Card
// Español: Proporción de diseño, opacidad y constantes de íconos para Move Detail Card
const CARD_MAX_HEIGHT_RATIO = 0.82;
const BUTTON_ACTIVE_OPACITY = 0.75;
const CATEGORY_ICON_SIZE = 13;

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Strictly typed literal i18n keys for non-level learn method pills
// Español: Llaves literales estrictamente tipadas de i18n para píldoras de método de aprendizaje
const METHOD_LABEL_KEYS = {
  'level-up': 'pokemonDetail.moves.methods.levelUp',
  machine: 'pokemonDetail.moves.methods.machine',
  egg: 'pokemonDetail.moves.methods.egg',
  tutor: 'pokemonDetail.moves.methods.tutor',
  other: 'pokemonDetail.moves.methods.other',
} as const;

// English: Semantic icons identifying Physical, Special, and Status damage categories
// Español: Íconos semánticos que identifican las categorías Físico, Especial y Estado
const CATEGORY_ICONS: Readonly<Record<PokemonMoveDamageClass, MaterialIconName>> = {
  physical: 'sword', special: 'orbit', status: 'yin-yang',
};

// English: Strictly typed props for the private presentational MoveDetailCard component
// Español: Props estrictamente tipadas para el componente presentacional privado MoveDetailCard
export interface MoveDetailCardProps {
  move: PokemonMoveSummary;
  detail: PokemonMoveDetail | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onClose: () => void;
  testID?: string;
}

// English: Formats signed move priority (+1, 0, -1) consistently across all locales
// Español: Formatea la prioridad con signo (+1, 0, -1) de forma consistente en todos los idiomas
const formatPriority = (priority: number): string => (priority > 0 ? `+${priority}` : String(priority));

// English: Presentational Move Detail Card rendering thematic header and 4 stats at 0ms plus lazy mechanics
// Español: Tarjeta presentacional Move Detail Card que muestra cabecera temática y 4 stats a 0ms más mecánicas diferidas
const MoveDetailCardComponent: React.FC<MoveDetailCardProps> = ({
  move, detail, isLoading, isError, onRetry, onClose, testID,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createMoveDetailCardStyles);
  const { height: windowHeight } = useWindowDimensions();
  const maxCardHeight = Math.round(windowHeight * CARD_MAX_HEIGHT_RATIO);
  const notAvailable = t('pokemonDetail.moves.metrics.notAvailable');

  const displayName = detail?.name ?? move.name;
  const activeType = detail?.type ?? move.type;
  const activeCategory = detail?.damageClass ?? move.damageClass;
  const power = detail?.power ?? move.power;
  const accuracy = detail?.accuracy ?? move.accuracy;
  const pp = detail?.pp ?? move.pp;
  const priority = detail?.priority ?? move.priority;
  const accentColor = activeType ? getPokemonTypeColor(activeType, colors) : colors.primary;

  const learnLabel =
    move.learnMethod === 'level-up'
      ? move.levelLearnedAt !== null && move.levelLearnedAt > 0
        ? t('pokemonDetail.moves.levelBadge', { level: move.levelLearnedAt })
        : t('pokemonDetail.moves.initialLevel')
      : t(METHOD_LABEL_KEYS[move.learnMethod]);

  const mechanicRows = useMemo(() => (detail ? formatMoveMechanics(detail.mechanics, t) : []), [detail, t]);
  const stats = [
    { key: 'power', label: t('pokemonDetail.moves.metrics.power'), value: power !== null ? String(power) : notAvailable, isEmpty: power === null },
    { key: 'accuracy', label: t('pokemonDetail.moves.metrics.accuracy'), value: accuracy !== null ? String(accuracy) : notAvailable, isEmpty: accuracy === null },
    { key: 'pp', label: t('pokemonDetail.moves.metrics.pp'), value: pp !== null ? String(pp) : notAvailable, isEmpty: pp === null },
    { key: 'priority', label: t('pokemonDetail.moveDetail.priority'), value: formatPriority(priority), isEmpty: false },
  ] as const;

  const descriptionText = detail && detail.description.trim().length > 0 ? detail.description : t('pokemonDetail.moveDetail.noDescription');

  return (
    <View style={[styles.card, { maxHeight: maxCardHeight }]} testID={testID}>
      <View style={[styles.header, { backgroundColor: accentColor }]}>
        <View style={styles.pokeballDecoration} pointerEvents="none" />
        <View style={styles.headerTopRow}>
          <Text style={styles.title} numberOfLines={2} accessibilityRole="header">{displayName}</Text>
          <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onClose} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityLabel={t('common.close')} style={styles.closeButton}>
            <Ionicons name="close" size={metrics.icons.md} color={colors.textInverse} />
          </TouchableOpacity>
        </View>

        <View style={styles.badgesRow}>
          {activeType ? (
            <TypeBadge type={activeType} label={t(`pokedex.types.${activeType}`, { defaultValue: activeType })} variant="translucent" size="sm" />
          ) : null}
          {activeCategory ? (
            <View style={[styles.categoryBadge, { backgroundColor: colors.moveCategories[activeCategory] }]}>
              <MaterialCommunityIcons name={CATEGORY_ICONS[activeCategory]} size={CATEGORY_ICON_SIZE} color={colors.textInverse} />
              <Text style={styles.pillText} numberOfLines={1}>{t(`pokemonDetail.moves.categories.${activeCategory}`)}</Text>
            </View>
          ) : (
            <View style={styles.translucentPill}><Text style={styles.pillText}>{notAvailable}</Text></View>
          )}
          <View style={styles.translucentPill}><Text style={styles.pillText} numberOfLines={1}>{learnLabel}</Text></View>
        </View>
      </View>

      <View style={styles.statsBar}>
        {stats.map((stat, index) => (
          <React.Fragment key={stat.key}>
            {index > 0 ? <View style={styles.statDivider} /> : null}
            <View style={styles.statItem}>
              <Text style={styles.statLabel} numberOfLines={1}>{stat.label}</Text>
              <Text style={[styles.statValue, stat.isEmpty && styles.statValueMuted]} numberOfLines={1}>{stat.value}</Text>
            </View>
          </React.Fragment>
        ))}
      </View>

      <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
        {isLoading && !detail ? (
          <LoadingState fullScreen={false} message={t('common.loading')} color={accentColor} />
        ) : isError && !detail ? (
          <EmptyState
            fullScreen={false} iconName="alert-circle-outline" iconSize={metrics.icons.xl} title={t('pokemonDetail.moveDetail.loadError')}
            action={
              <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onRetry} accessibilityRole="button" accessibilityLabel={t('common.retry')} style={[styles.retryButton, { backgroundColor: accentColor }]}>
                <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
              </TouchableOpacity>
            }
          />
        ) : detail ? (
          <>
            <Text style={styles.description}>{descriptionText}</Text>
            {detail.effectText && detail.effectText.trim().length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>{t('pokemonDetail.moveDetail.effectTitle')}</Text>
                <View style={styles.effectBox}><Text style={styles.effectText}>{detail.effectText}</Text></View>
              </View>
            ) : null}
            {mechanicRows.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionTitle}>{t('pokemonDetail.moveDetail.mechanicsTitle')}</Text>
                <View style={styles.mechanicsBox}>
                  {mechanicRows.map((row, index) => (
                    <View key={row.key} style={[styles.mechanicRow, index < mechanicRows.length - 1 && styles.mechanicRowDivider]}>
                      <Text style={styles.mechanicLabel}>{row.label}</Text>
                      <Text style={styles.mechanicValue}>{row.value}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
};

// English: Memoized export keeping move detail modal renders lightweight
// Español: Exportación memoizada que mantiene ligeros los renderizados del modal de detalle de movimiento
export const MoveDetailCard = React.memo(MoveDetailCardComponent);
