import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  radii,
  spacing,
  typography,
  useTheme,
  useThemedStyles,
  type ColorPalette,
  type ShadowPalette,
} from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSpeciesSpecialKind } from '../types';

// English: Micro icon size for subtle Legendary, Mythical, and Baby species badges
// Español: Tamaño de micro-ícono para las insignias sutiles de especies Legendarias, Singulares y Bebé
const SPECIAL_BADGE_ICON_SIZE = 12;

// English: Strictly typed literal i18n keys for special species classifications
// Español: Llaves literales estrictamente tipadas de i18n para clasificaciones especiales de especie
const SPECIAL_KIND_KEYS = {
  legendary: 'pokemonDetail.about.special.legendary',
  mythical: 'pokemonDetail.about.special.mythical',
  baby: 'pokemonDetail.about.special.baby',
} as const;

// English: Strictly typed props for the pure presentational PokemonAbout component
// Español: Props estrictamente tipadas para el componente presentacional puro PokemonAbout
export interface PokemonAboutProps {
  genus?: string;
  specialKind?: PokemonSpeciesSpecialKind | null;
  description: string;
  heightInMeters: number;
  weightInKg: number;
}

// English: Builds reactive styles for PokemonAbout using active theme colors and shadows
// Español: Construye estilos reactivos para PokemonAbout usando colores y sombras activos
const createPokemonAboutStyles = (
  colors: ColorPalette,
  _isDark: boolean,
  shadows: ShadowPalette
) =>
  StyleSheet.create({
    identityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    genusText: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
    specialBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs,
      borderRadius: radii.pill,
    },
    specialBadgeText: { ...typography.micro, color: colors.textInverse },
    description: { ...typography.body, color: colors.textPrimary, marginBottom: spacing.lg },
    metricsCard: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      justifyContent: 'space-around',
      ...shadows.md,
    },
    metricItem: { alignItems: 'center' },
    metricLabel: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.xs },
    metricValue: { ...typography.cardTitle, color: colors.textPrimary },
  });

// English: Pure presentational section rendering species identity, localized description, and physical metrics
// Español: Sección presentacional pura que renderiza identidad de especie, descripción localizada y medidas físicas
const PokemonAboutComponent: React.FC<PokemonAboutProps> = ({
  genus, specialKind = null, description, heightInMeters, weightInKg,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createPokemonAboutStyles);
  const trimmedGenus = genus?.trim() ?? '';
  const hasIdentityHeader = trimmedGenus.length > 0 || specialKind !== null;
  const displayDescription =
    description.trim().length > 0 ? description : t('pokemonDetail.about.noDescription');

  return (
    <View>
      {hasIdentityHeader ? (
        <View style={styles.identityRow}>
          {trimmedGenus.length > 0 ? (
            <Text style={styles.genusText} numberOfLines={1}>{trimmedGenus}</Text>
          ) : null}

          {specialKind !== null ? (
            <View style={[styles.specialBadge, { backgroundColor: colors.specialBadges[specialKind] }]}>
              <Ionicons
                name={specialKind === 'baby' ? 'heart' : 'sparkles'}
                size={SPECIAL_BADGE_ICON_SIZE}
                color={colors.textInverse}
              />
              <Text style={styles.specialBadgeText} numberOfLines={1}>
                {t(SPECIAL_KIND_KEYS[specialKind])}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.description}>{displayDescription}</Text>

      <View style={styles.metricsCard}>
        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>{t('pokemonDetail.about.height')}</Text>
          <Text style={styles.metricValue}>{t('common.units.meters', { value: heightInMeters })}</Text>
        </View>

        <View style={styles.metricItem}>
          <Text style={styles.metricLabel}>{t('pokemonDetail.about.weight')}</Text>
          <Text style={styles.metricValue}>{t('common.units.kilograms', { value: weightInKg })}</Text>
        </View>
      </View>
    </View>
  );
};

// English: Memoized export preventing unnecessary re-renders when switching tabs
// Español: Exportación memoizada que evita re-renderizados innecesarios al cambiar de pestaña
export const PokemonAbout = React.memo(PokemonAboutComponent);
