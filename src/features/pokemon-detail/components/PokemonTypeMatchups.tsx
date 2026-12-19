import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { LoadingState, TypeBadge } from '@/shared/components';
import { colors } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonTypeName } from '@/shared/types';
import type { TypeMatchupGroups } from '../types';
import { styles } from './PokemonTypeMatchups.styles';

// English: Strictly typed props for the redesigned 0ms PokemonTypeMatchups component
// Español: Props estrictamente tipadas para el componente rediseñado PokemonTypeMatchups a 0ms
export interface PokemonTypeMatchupsProps {
  matchups: TypeMatchupGroups;
  isLoading?: boolean;
}

type MultiplierKey =
  | 'pokemonDetail.matchups.multipliers.x4'
  | 'pokemonDetail.matchups.multipliers.x2'
  | 'pokemonDetail.matchups.multipliers.xHalf'
  | 'pokemonDetail.matchups.multipliers.xQuarter'
  | 'pokemonDetail.matchups.multipliers.x0';

type MatchupGroupTitleKey =
  | 'pokemonDetail.matchups.weaknesses'
  | 'pokemonDetail.matchups.resistances'
  | 'pokemonDetail.matchups.immunities';

interface MatchupChipEntry {
  readonly type: PokemonTypeName;
  readonly multiplierKey: MultiplierKey;
  readonly badgeColor: string;
  readonly isExtreme: boolean;
}

interface MatchupGroupBlock {
  readonly key: string;
  readonly titleKey: MatchupGroupTitleKey;
  readonly items: readonly MatchupChipEntry[];
}

// English: Maps a list of types to styled chip metadata for a given multiplier tier
// Español: Mapea una lista de tipos a metadatos de ficha estilizada para un nivel de multiplicador
const mapTierEntries = (
  types: readonly PokemonTypeName[],
  multiplierKey: MultiplierKey,
  badgeColor: string,
  isExtreme: boolean
): MatchupChipEntry[] =>
  types.map((type) => ({ type, multiplierKey, badgeColor, isExtreme }));

// English: Pure presentational defensive matchup chart showing Weaknesses, Resistances, and Immunities without 1x noise
// Español: Tabla defensiva presentacional pura que muestra Debilidades, Resistencias e Inmunidades sin ruido 1x
const PokemonTypeMatchupsComponent: React.FC<PokemonTypeMatchupsProps> = ({
  matchups,
  isLoading = false,
}) => {
  const { t } = useTranslation();

  const groups = useMemo<readonly MatchupGroupBlock[]>(() => {
    const weaknesses: MatchupChipEntry[] = [
      ...mapTierEntries(matchups.superWeak, 'pokemonDetail.matchups.multipliers.x4', colors.matchupBadges.superWeak, true),
      ...mapTierEntries(matchups.weak, 'pokemonDetail.matchups.multipliers.x2', colors.matchupBadges.weak, false),
    ];
    const resistances: MatchupChipEntry[] = [
      ...mapTierEntries(matchups.superResistant, 'pokemonDetail.matchups.multipliers.xQuarter', colors.matchupBadges.superResistant, true),
      ...mapTierEntries(matchups.resistant, 'pokemonDetail.matchups.multipliers.xHalf', colors.matchupBadges.resistant, false),
    ];
    const immunities: MatchupChipEntry[] = mapTierEntries(
      matchups.immune,
      'pokemonDetail.matchups.multipliers.x0',
      colors.matchupBadges.immune,
      true
    );

    const candidates: readonly MatchupGroupBlock[] = [
      { key: 'weaknesses', titleKey: 'pokemonDetail.matchups.weaknesses', items: weaknesses },
      { key: 'resistances', titleKey: 'pokemonDetail.matchups.resistances', items: resistances },
      { key: 'immunities', titleKey: 'pokemonDetail.matchups.immunities', items: immunities },
    ];

    return candidates.filter((group) => group.items.length > 0);
  }, [matchups]);

  if (isLoading) {
    return <LoadingState fullScreen={false} size="small" />;
  }

  if (groups.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('pokemonDetail.matchups.title')}</Text>

      <View style={styles.groupCard}>
        {groups.map((group) => (
          <View key={group.key} style={styles.groupBlock}>
            <Text style={styles.groupHeader}>{t(group.titleKey)}</Text>
            <View style={styles.chipGrid}>
              {group.items.map((item) => {
                const typeLabel = t(`pokedex.types.${item.type}`, { defaultValue: item.type });
                const multiplierLabel = t(item.multiplierKey);

                return (
                  <View
                    key={item.type}
                    accessible
                    accessibilityLabel={`${typeLabel} ${multiplierLabel}`}
                    style={[
                      styles.typeChip,
                      item.isExtreme && styles.typeChipExtreme,
                      item.isExtreme && { borderColor: item.badgeColor },
                    ]}
                  >
                    <TypeBadge type={item.type} variant="icon" size="sm" label={typeLabel} />
                    <Text style={styles.typeLabel} numberOfLines={1}>
                      {typeLabel}
                    </Text>
                    <View
                      style={[
                        styles.multiplierPill,
                        item.isExtreme && { backgroundColor: item.badgeColor },
                      ]}
                    >
                      <Text
                        style={
                          item.isExtreme
                            ? styles.multiplierTextExtreme
                            : [styles.multiplierTextStandard, { color: item.badgeColor }]
                        }
                        numberOfLines={1}
                      >
                        {multiplierLabel}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

// English: Memoized export keeping Stats tab defensive matchups instant and lightweight
// Español: Exportación memoizada que mantiene instantáneas y ligeras las defensas de tipo en Stats
export const PokemonTypeMatchups = React.memo(PokemonTypeMatchupsComponent);
