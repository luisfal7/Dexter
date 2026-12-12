import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LoadingState, TypeBadge } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonTypeName } from '@/shared/types';
import type { TypeMatchupGroups } from '../types';

// English: Strictly typed props for the pure presentational PokemonTypeMatchups component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonTypeMatchups
export interface PokemonTypeMatchupsProps {
  matchups: TypeMatchupGroups;
  isLoading: boolean;
}

// English: Ordered configuration mapping each matchup group key to its i18n title key
// Español: Configuración ordenada que mapea cada clave de grupo de enfrentamientos a su llave de título i18n
interface MatchupSectionConfig {
  key: keyof TypeMatchupGroups;
  titleKey:
    | 'pokemonDetail.matchups.superWeak'
    | 'pokemonDetail.matchups.weak'
    | 'pokemonDetail.matchups.normal'
    | 'pokemonDetail.matchups.resistant'
    | 'pokemonDetail.matchups.superResistant'
    | 'pokemonDetail.matchups.immune';
}

const MATCHUP_SECTIONS: readonly MatchupSectionConfig[] = [
  { key: 'superWeak', titleKey: 'pokemonDetail.matchups.superWeak' },
  { key: 'weak', titleKey: 'pokemonDetail.matchups.weak' },
  { key: 'normal', titleKey: 'pokemonDetail.matchups.normal' },
  { key: 'resistant', titleKey: 'pokemonDetail.matchups.resistant' },
  { key: 'superResistant', titleKey: 'pokemonDetail.matchups.superResistant' },
  { key: 'immune', titleKey: 'pokemonDetail.matchups.immune' },
] as const;

// English: Pure presentational defensive type effectiveness grid using shared TypeBadge icons
// Español: Cuadrícula presentacional pura de efectividad defensiva de tipos usando iconos TypeBadge compartidos
const PokemonTypeMatchupsComponent: React.FC<PokemonTypeMatchupsProps> = ({
  matchups,
  isLoading,
}) => {
  const { t } = useTranslation();

  if (isLoading) {
    return <LoadingState fullScreen={false} size="small" />;
  }

  return (
    <View style={styles.container}>
      {MATCHUP_SECTIONS.map(({ key, titleKey }) => {
        const typeList: readonly PokemonTypeName[] = matchups[key];
        if (typeList.length === 0) {
          return null;
        }

        return (
          <View key={key} style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>{t(titleKey)}</Text>
            <View style={styles.typeRow}>
              {typeList.map((typeName) => (
                <TypeBadge
                  key={typeName}
                  type={typeName}
                  variant="icon"
                  size="md"
                  accessibilityLabel={t(`pokedex.types.${typeName}`, {
                    defaultValue: typeName,
                  })}
                  style={styles.typeBadge}
                />
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
};

// English: Memoized export keeping matchup badge groups lightweight
// Español: Exportación memoizada que mantiene ligeros los grupos de insignias de enfrentamientos
export const PokemonTypeMatchups = React.memo(PokemonTypeMatchupsComponent);

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  sectionContainer: {
    marginBottom: spacing.base,
  },
  sectionTitle: {
    ...typography.cardTitle,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeBadge: {
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
});
