import React from 'react';
import { ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, LoadingState } from '@/shared/components';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonAbilityDetail, PokemonAbilitySummary } from '../types';
import { styles } from './AbilityDetailCard.styles';

// English: Layout ratio, touch opacity, and badge icon size constants for AbilityDetailCard
// Español: Proporción de diseño, opacidad táctil y tamaño de ícono para AbilityDetailCard
const CARD_MAX_HEIGHT_RATIO = 0.78;
const BUTTON_ACTIVE_OPACITY = 0.75;
const BADGE_ICON_SIZE = 12;

// English: Strictly typed props for the private presentational AbilityDetailCard component
// Español: Props estrictamente tipadas para el componente presentacional privado AbilityDetailCard
export interface AbilityDetailCardProps {
  ability: PokemonAbilitySummary;
  detail: PokemonAbilityDetail | null;
  isLoading: boolean;
  isError: boolean;
  accentColor: string;
  onRetry: () => void;
  onClose: () => void;
  testID?: string;
}

// English: Pure presentational Ability Detail Card rendering 0ms header and lazy localized description/effect
// Español: Tarjeta presentacional pura Ability Detail Card con cabecera a 0ms y descripción/efecto diferidos
const AbilityDetailCardComponent: React.FC<AbilityDetailCardProps> = ({
  ability, detail, isLoading, isError, accentColor, onRetry, onClose, testID,
}) => {
  const { t } = useTranslation();
  const { height: windowHeight } = useWindowDimensions();
  const maxCardHeight = Math.round(windowHeight * CARD_MAX_HEIGHT_RATIO);

  const displayName = detail?.name ?? ability.name;
  const headerColor = ability.isHidden ? colors.abilityHidden : accentColor;
  const slotLabel = ability.isHidden
    ? t('pokemonDetail.abilities.hiddenBadge')
    : t('pokemonDetail.abilities.normalBadge');

  const descriptionText =
    detail && detail.description.trim().length > 0
      ? detail.description
      : t('pokemonDetail.abilities.noDescription');

  const debutGenerationLabel =
    detail && detail.generationNumber !== null && detail.generationNumber > 0
      ? t(`pokedex.generations.${detail.generationNumber}.name`, {
          defaultValue: String(detail.generationNumber),
        })
      : null;

  return (
    <View style={[styles.card, { maxHeight: maxCardHeight }]} testID={testID}>
      <View style={[styles.header, { backgroundColor: headerColor }]}>
        <View style={styles.pokeballDecoration} pointerEvents="none" />
        <View style={styles.headerTopRow}>
          <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
            {displayName}
          </Text>
          <TouchableOpacity
            activeOpacity={BUTTON_ACTIVE_OPACITY}
            onPress={onClose}
            hitSlop={metrics.hitSlop}
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={metrics.icons.md} color={colors.textInverse} />
          </TouchableOpacity>
        </View>

        <View style={styles.badgeRow}>
          <View style={styles.slotBadge}>
            <Ionicons
              name={ability.isHidden ? 'sparkles' : 'flash'}
              size={BADGE_ICON_SIZE}
              color={colors.textInverse}
            />
            <Text style={styles.slotBadgeText} numberOfLines={1}>
              {slotLabel}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.bodyScroll}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading && !detail ? (
          <LoadingState fullScreen={false} message={t('common.loading')} color={headerColor} />
        ) : isError && !detail ? (
          <EmptyState
            fullScreen={false}
            iconName="alert-circle-outline"
            iconSize={metrics.icons.xl}
            title={t('pokemonDetail.abilities.loadError')}
            action={
              <TouchableOpacity
                activeOpacity={BUTTON_ACTIVE_OPACITY}
                onPress={onRetry}
                accessibilityRole="button"
                accessibilityLabel={t('common.retry')}
                style={[styles.retryButton, { backgroundColor: headerColor }]}
              >
                <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
              </TouchableOpacity>
            }
          />
        ) : detail ? (
          <>
            <Text style={styles.description}>{descriptionText}</Text>

            {debutGenerationLabel ? (
              <View style={styles.debutRow}>
                <Text style={styles.debutLabel}>
                  {t('pokemonDetail.abilities.debutGeneration')}
                </Text>
                <Text style={styles.debutValue} numberOfLines={1}>
                  {debutGenerationLabel}
                </Text>
              </View>
            ) : null}

            {detail.effectText && detail.effectText.trim().length > 0 ? (
              <View style={styles.effectBlock}>
                <Text style={styles.sectionTitle}>
                  {t('pokemonDetail.abilities.effectTitle')}
                </Text>
                <View style={styles.effectBox}>
                  <Text style={styles.effectText}>{detail.effectText}</Text>
                </View>
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
};

// English: Memoized export keeping ability detail modal renders lightweight
// Español: Exportación memoizada que mantiene ligeros los renderizados del modal de detalle de habilidad
export const AbilityDetailCard = React.memo(AbilityDetailCardComponent);
