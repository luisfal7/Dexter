import React, { useMemo, type ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type {
  CompareLeaderSummary, ComparePokemonEntry, CompareVerdict, CompareVerdictCategory,
} from '../types';
import { createCompareVerdictCardStyles } from './CompareVerdictCard.styles';

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// English: Strictly typed literal i18n keys and icons for all 6 tactical verdict categories
// Español: Llaves literales estrictamente tipadas de i18n e íconos para las 6 categorías del veredicto
const VERDICT_CATEGORY_KEYS: Readonly<Record<CompareVerdictCategory, `compare.verdict.${CompareVerdictCategory}`>> = {
  bst: 'compare.verdict.bst',
  physicalAttack: 'compare.verdict.physicalAttack',
  specialAttack: 'compare.verdict.specialAttack',
  bulk: 'compare.verdict.bulk',
  speed: 'compare.verdict.speed',
  typeDefense: 'compare.verdict.typeDefense',
};

const VERDICT_CATEGORY_ICONS: Readonly<Record<CompareVerdictCategory, MaterialIconName>> = {
  bst: 'chart-bar', physicalAttack: 'sword', specialAttack: 'orbit',
  bulk: 'shield-outline', speed: 'flash-outline', typeDefense: 'shield-check-outline',
};

// English: Strictly typed props for the private CompareVerdictCard component
// Español: Props estrictamente tipadas para el componente privado CompareVerdictCard
export interface CompareVerdictCardProps {
  verdict: CompareVerdict;
  entries: readonly ComparePokemonEntry[];
}

// English: Formats an integer solidity score with an explicit positive sign when above zero
// Español: Formatea un puntaje entero de solidez con signo positivo explícito cuando es mayor a cero
const formatSignedScore = (value: number): string => (value > 0 ? `+${value}` : String(value));

// English: Splits the 6 verdict leaders into 3 balanced pairs for a compact 2x3 mobile grid
// Español: Divide los 6 líderes del veredicto en 3 pares equilibrados para una grilla móvil compacta 2x3
const chunkLeaderPairs = (leaders: readonly CompareLeaderSummary[]): readonly (readonly CompareLeaderSummary[])[] => {
  const rows: CompareLeaderSummary[][] = [];
  for (let index = 0; index < leaders.length; index += 2) {
    rows.push(leaders.slice(index, index + 2));
  }
  return rows;
};

// English: Objective Verdict card highlighting overall BST leader and 6 category leaders with full tie visibility
// Español: Tarjeta de Veredicto objetivo destacando líder general BST y 6 liderazgos con visibilidad total de empates
const CompareVerdictCardComponent: React.FC<CompareVerdictCardProps> = ({ verdict, entries }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createCompareVerdictCardStyles);

  const entryById = useMemo(() => {
    const map = new Map<number, ComparePokemonEntry>();
    for (const entry of entries) map.set(entry.id, entry);
    return map;
  }, [entries]);

  const resolveWinners = (winnerIds: readonly number[]): ComparePokemonEntry[] =>
    winnerIds.map((id) => entryById.get(id)).filter((item): item is ComparePokemonEntry => item !== undefined);

  const overall = verdict.overallWinner;
  const overallWinners = resolveWinners(overall.winnerIds);
  const overallNames = overallWinners.map((item) => item.localizedName).join(' · ');
  const leaderRows = chunkLeaderPairs(verdict.leaders);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{t('compare.verdict.title')}</Text>

      <View style={[styles.overallCard, overall.isTie && styles.overallCardTie]}>
        <View style={styles.overallHeader}>
          <View style={styles.overallBadge}>
            <MaterialCommunityIcons
              name={overall.isTie ? 'scale-balance' : 'trophy'}
              size={metrics.icons.sm}
              color={overall.isTie ? colors.compare.tieAccent : colors.compare.winnerAccent}
            />
            <Text style={[styles.overallBadgeText, overall.isTie && styles.overallBadgeTextTie]} numberOfLines={1}>
              {overall.isTie ? t('compare.verdict.overallTie') : t('compare.verdict.overallLeader')}
            </Text>
          </View>
          <View style={[styles.overallValuePill, overall.isTie && styles.overallValuePillTie]}>
            <Text style={styles.overallValueText}>{overall.value}</Text>
          </View>
        </View>

        <View style={styles.overallWinnersRow}>
          <View style={styles.spritesCluster}>
            {overallWinners.map((winner) => (
              <Image key={winner.id} source={{ uri: winner.spriteUrl }} recyclingKey={String(winner.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.overallSprite} />
            ))}
          </View>
          <Text style={styles.overallWinnerNames} numberOfLines={2}>{overallNames}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {leaderRows.map((pair, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.gridRow}>
            {pair.map((leader) => {
              const winners = resolveWinners(leader.winnerIds);
              const winnerNames = winners.map((item) => item.localizedName).join(' · ');
              const formattedValue =
                leader.category === 'typeDefense'
                  ? t('compare.verdict.solidityValue', { value: formatSignedScore(leader.value) })
                  : String(leader.value);

              return (
                <View key={leader.category} style={styles.tile}>
                  <View style={styles.tileHeader}>
                    <View style={styles.tileCategoryGroup}>
                      <MaterialCommunityIcons name={VERDICT_CATEGORY_ICONS[leader.category]} size={metrics.icons.xs} color={colors.textMuted} />
                      <Text style={styles.tileCategoryText} numberOfLines={1}>{t(VERDICT_CATEGORY_KEYS[leader.category])}</Text>
                    </View>
                    {leader.isTie ? (
                      <View style={styles.tiePill}><Text style={styles.tiePillText}>{t('compare.verdict.tieLabel')}</Text></View>
                    ) : null}
                  </View>

                  <View style={styles.tileBody}>
                    <View style={styles.spritesCluster}>
                      {winners.map((winner) => (
                        <Image key={winner.id} source={{ uri: winner.spriteUrl }} recyclingKey={String(winner.id)} cachePolicy="memory-disk" contentFit="contain" style={styles.tileSprite} />
                      ))}
                    </View>
                    <Text style={[styles.tileValue, leader.isTie && styles.tileValueTie]} numberOfLines={1}>{formattedValue}</Text>
                  </View>

                  <Text style={styles.tileWinnerNames} numberOfLines={2}>{winnerNames}</Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

// English: Memoized export keeping Verdict rendering fast as individual slots update
// Español: Exportación memoizada que mantiene rápido el renderizado del Veredicto al actualizar slots
export const CompareVerdictCard = React.memo(CompareVerdictCardComponent);
