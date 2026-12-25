import React from 'react';
import { Text, View } from 'react-native';
import { TypeBadge } from '@/shared/components';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { BerryFirmnessKey, BerryFlavorKey, BerryProfile } from '../types';
import { createBerryProfileSectionStyles } from './BerryProfileSection.styles';

// English: Maximum official PokeAPI berry flavor potency scale (0..40) used for bar proportions
// Español: Escala máxima oficial de potencia de sabor de bayas en PokéAPI (0..40) usada en las barras
const MAX_FLAVOR_POTENCY = 40;
const FULL_PERCENT = 100;

// English: Strictly typed i18n keys mapping all 5 canonical berry firmness levels and 5 berry flavors
// Español: Llaves de i18n estrictamente tipadas que mapean los 5 niveles de firmeza y los 5 sabores de bayas
const FIRMNESS_LABEL_KEYS: Readonly<Record<BerryFirmnessKey, `items.berry.firmnessLevels.${BerryFirmnessKey}`>> = {
  verySoft: 'items.berry.firmnessLevels.verySoft',
  soft: 'items.berry.firmnessLevels.soft',
  hard: 'items.berry.firmnessLevels.hard',
  veryHard: 'items.berry.firmnessLevels.veryHard',
  superHard: 'items.berry.firmnessLevels.superHard',
};

const FLAVOR_LABEL_KEYS: Readonly<Record<BerryFlavorKey, `items.berry.flavors.${BerryFlavorKey}`>> = {
  spicy: 'items.berry.flavors.spicy',
  dry: 'items.berry.flavors.dry',
  sweet: 'items.berry.flavors.sweet',
  bitter: 'items.berry.flavors.bitter',
  sour: 'items.berry.flavors.sour',
};

// English: Strictly typed props for the private BerryProfileSection component
// Español: Props estrictamente tipadas para el componente privado BerryProfileSection
export interface BerryProfileSectionProps {
  profile: BerryProfile;
}

// English: Computes a clamped 0..100 fill percentage for a berry flavor potency on the 0..40 scale
// Español: Calcula un porcentaje de relleno acotado entre 0 y 100 para una potencia de sabor sobre escala 0..40
const getFlavorBarWidthPercent = (potency: number): `${number}%` => {
  const ratio = Math.min(1, Math.max(0, potency / MAX_FLAVOR_POTENCY));
  return `${Math.round(ratio * FULL_PERCENT)}%`;
};

// English: Presentational Berry Profile block showing 2x2 cultivation metrics, Natural Gift, and active flavor bars
// Español: Bloque presentacional de Perfil de Baya con grilla 2x2 de cultivo, Don Natural y barras de sabores activos
const BerryProfileSectionComponent: React.FC<BerryProfileSectionProps> = ({ profile }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createBerryProfileSectionStyles);

  const firmnessLabel = profile.firmness
    ? t(FIRMNESS_LABEL_KEYS[profile.firmness])
    : t('pokemonDetail.moves.metrics.notAvailable');
  const activeFlavors = profile.flavors.filter((entry) => entry.potency > 0);
  const inactiveFlavors = profile.flavors.filter((entry) => entry.potency <= 0);
  const inactiveFlavorNames = inactiveFlavors
    .map((entry) => t(FLAVOR_LABEL_KEYS[entry.flavor]))
    .join(' · ');

  return (
    <View style={styles.sectionBlock}>
      <Text style={styles.sectionTitle}>{t('items.berry.sectionTitle')}</Text>

      <View style={styles.card}>
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <View style={styles.statTile}>
              <Text style={styles.statLabel} numberOfLines={1}>{t('items.berry.growthTime')}</Text>
              <Text style={styles.statValue} numberOfLines={1}>
                {t('items.berry.growthTimeValue', { hours: profile.totalGrowthHours })}
              </Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statLabel} numberOfLines={1}>{t('items.berry.maxHarvest')}</Text>
              <Text style={styles.statValue} numberOfLines={1}>
                {t('items.berry.maxHarvestValue', { count: profile.maxHarvest })}
              </Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statTile}>
              <Text style={styles.statLabel} numberOfLines={1}>{t('items.berry.firmness')}</Text>
              <Text style={styles.statValue} numberOfLines={2}>{firmnessLabel}</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statLabel} numberOfLines={1}>{t('items.berry.size')}</Text>
              <Text style={styles.statValue} numberOfLines={1}>
                {t('items.berry.sizeValue', { value: profile.sizeMm })}
              </Text>
              <Text style={styles.statSubValue} numberOfLines={1}>
                {`${t('items.berry.smoothness')}: ${profile.smoothness}`}
              </Text>
            </View>
          </View>
        </View>

        {profile.naturalGiftType !== null || profile.naturalGiftPower > 0 ? (
          <View style={styles.naturalGiftRow}>
            <Text style={styles.naturalGiftLabel}>{t('items.berry.naturalGift')}</Text>
            <View style={styles.naturalGiftValues}>
              {profile.naturalGiftType ? (
                <TypeBadge
                  type={profile.naturalGiftType}
                  label={t(`pokedex.types.${profile.naturalGiftType}`, { defaultValue: profile.naturalGiftType })}
                  variant="pill"
                  size="sm"
                />
              ) : null}
              <View style={styles.powerPill}>
                <Text style={styles.powerText} numberOfLines={1}>
                  {t('items.berry.naturalGiftPower', { power: profile.naturalGiftPower })}
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.flavorsBlock}>
          <Text style={styles.flavorsTitle}>{t('items.berry.flavorsTitle')}</Text>
          {activeFlavors.length === 0 ? (
            <Text style={styles.noFlavorsText}>{t('items.berry.noActiveFlavors')}</Text>
          ) : (
            <View style={styles.flavorsList}>
              {activeFlavors.map((entry) => {
                const flavorLabel = t(FLAVOR_LABEL_KEYS[entry.flavor]);
                const barWidth = getFlavorBarWidthPercent(entry.potency);
                return (
                  <View key={entry.flavor} style={styles.flavorRow} accessible accessibilityLabel={`${flavorLabel}: ${entry.potency}`}>
                    <Text style={styles.flavorLabel} numberOfLines={1}>{flavorLabel}</Text>
                    <View style={styles.flavorTrack}>
                      <View style={[styles.flavorFill, { width: barWidth, backgroundColor: colors.berryFlavors[entry.flavor] }]} />
                    </View>
                    <Text style={styles.flavorValue} numberOfLines={1}>{entry.potency}</Text>
                  </View>
                );
              })}
              {inactiveFlavors.length > 0 ? (
                <Text style={styles.inactiveFlavorsText}>
                  {`${t('items.berry.inactiveFlavorsLabel')}: ${inactiveFlavorNames}`}
                </Text>
              ) : null}
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

// English: Memoized export keeping berry profile renders lightweight inside ItemDetailCard
// Español: Exportación memoizada que mantiene ligeros los renderizados del perfil de baya en ItemDetailCard
export const BerryProfileSection = React.memo(BerryProfileSectionComponent);
