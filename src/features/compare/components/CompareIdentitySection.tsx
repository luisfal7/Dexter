import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { TypeBadge } from '@/shared/components';
import { metrics, useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { ComparePokemonEntry, CompareSpecialKind } from '../types';
import { createCompareIdentitySectionStyles } from './CompareIdentitySection.styles';

// English: Touch feedback opacity and decimal formatting precision for height and weight metrics
// Español: Opacidad táctil y precisión decimal para las métricas de altura y peso
const BUTTON_ACTIVE_OPACITY = 0.72;
const MEASUREMENT_DECIMALS = 1;

// English: Strictly typed i18n keys reusing pokemonDetail.about.special badges without duplication
// Español: Llaves estrictamente tipadas de i18n reutilizando insignias pokemonDetail.about.special sin duplicar
const SPECIAL_KIND_LABEL_KEYS: Readonly<
  Record<CompareSpecialKind, `pokemonDetail.about.special.${CompareSpecialKind}`>
> = {
  legendary: 'pokemonDetail.about.special.legendary',
  mythical: 'pokemonDetail.about.special.mythical',
  baby: 'pokemonDetail.about.special.baby',
};

// English: Strictly typed props for the private CompareIdentitySection component
// Español: Props estrictamente tipadas para el componente privado CompareIdentitySection
export interface CompareIdentitySectionProps {
  entries: readonly ComparePokemonEntry[];
  onOpenPokemonDetail: (entry: ComparePokemonEntry) => void;
}

// English: Combat identity and localized abilities cards with direct navigation to each Pokémon profile
// Español: Tarjetas de identidad de combate y habilidades localizadas con acceso directo a cada ficha Pokémon
const CompareIdentitySectionComponent: React.FC<CompareIdentitySectionProps> = ({
  entries,
  onOpenPokemonDetail,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createCompareIdentitySectionStyles);

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{t('compare.identity.title')}</Text>

      <View style={styles.list}>
        {entries.map((entry) => {
          const formattedHeight = t('common.units.meters', {
            value: entry.heightInMeters.toFixed(MEASUREMENT_DECIMALS),
          });
          const formattedWeight = t('common.units.kilograms', {
            value: entry.weightInKg.toFixed(MEASUREMENT_DECIMALS),
          });

          return (
            <View key={entry.id} style={styles.card}>
              <View style={styles.headerRow}>
                <View style={styles.identityGroup}>
                  <Image
                    source={{ uri: entry.spriteUrl }}
                    recyclingKey={String(entry.id)}
                    cachePolicy="memory-disk"
                    contentFit="contain"
                    style={styles.sprite}
                  />
                  <View style={styles.titleBlock}>
                    <View style={styles.nameRow}>
                      <Text style={styles.pokemonName} numberOfLines={1}>{entry.localizedName}</Text>
                      {entry.specialKind ? (
                        <View style={[styles.specialBadge, { backgroundColor: colors.specialBadges[entry.specialKind] }]}>
                          <Text style={styles.specialBadgeText} numberOfLines={1}>
                            {t(SPECIAL_KIND_LABEL_KEYS[entry.specialKind])}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    {entry.genus.length > 0 ? (
                      <Text style={styles.genusText} numberOfLines={1}>{entry.genus}</Text>
                    ) : null}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.detailButton}
                  activeOpacity={BUTTON_ACTIVE_OPACITY}
                  onPress={() => onOpenPokemonDetail(entry)}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('compare.identity.viewDetail')}: ${entry.localizedName}`}
                >
                  <Text style={styles.detailButtonText} numberOfLines={1}>{t('compare.identity.viewDetail')}</Text>
                  <Ionicons name="chevron-forward" size={metrics.icons.xs} color={colors.compare.winnerAccent} />
                </TouchableOpacity>
              </View>

              <View style={styles.typesRow}>
                {entry.types.map((typeName) => (
                  <TypeBadge
                    key={typeName}
                    type={typeName}
                    label={t(`pokedex.types.${typeName}`, { defaultValue: typeName })}
                    variant="pill"
                    size="sm"
                  />
                ))}
              </View>

              <View style={styles.metricsRow}>
                <View style={styles.metricTile}>
                  <Text style={styles.metricLabel} numberOfLines={1}>{t('pokemonDetail.about.height')}</Text>
                  <Text style={styles.metricValue} numberOfLines={1}>{formattedHeight}</Text>
                </View>
                <View style={styles.metricTile}>
                  <Text style={styles.metricLabel} numberOfLines={1}>{t('pokemonDetail.about.weight')}</Text>
                  <Text style={styles.metricValue} numberOfLines={1}>{formattedWeight}</Text>
                </View>
              </View>

              <View style={styles.abilitiesBlock}>
                <Text style={styles.abilitiesTitle}>{t('pokemonDetail.abilities.title')}</Text>
                {entry.abilities.length === 0 ? (
                  <Text style={styles.noAbilitiesText}>{t('compare.identity.noAbilities')}</Text>
                ) : (
                  <View style={styles.abilitiesGrid}>
                    {entry.abilities.map((ability) => (
                      <View
                        key={`${ability.slug}-${ability.slot}`}
                        style={[styles.abilityChip, ability.isHidden && styles.abilityChipHidden]}
                      >
                        <Text style={styles.abilityName} numberOfLines={1}>{ability.name}</Text>
                        {ability.isHidden ? (
                          <View style={styles.hiddenTag}>
                            <Text style={styles.hiddenTagText} numberOfLines={1}>
                              {t('pokemonDetail.abilities.hiddenBadge')}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

// English: Memoized export keeping identity cards lightweight inside the Compare scroll container
// Español: Exportación memoizada que mantiene ligeras las tarjetas de identidad dentro del scroll de Comparativa
export const CompareIdentitySection = React.memo(CompareIdentitySectionComponent);
