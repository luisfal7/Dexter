import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, LoadingState, TypeBadge } from '@/shared/components';
import { colors, getPokemonTypeColor, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { CryPlaybackStatus } from '@/shared/platform';
import type { PokemonSummary } from '@/shared/types';
import type { PokemonDetail } from '../types';
import { styles } from './PokemonQuickPreviewCard.styles';

// English: Formatting and interaction constants for the quick preview card
// Español: Constantes de formato e interacción para la tarjeta de vista rápida
const POKEDEX_ID_PAD_LENGTH = 3;
const DESCRIPTION_MAX_LINES = 4;
const BUTTON_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the private presentational PokemonQuickPreviewCard component
// Español: Props estrictamente tipadas para el componente presentacional privado PokemonQuickPreviewCard
export interface PokemonQuickPreviewCardProps {
  pokemon: PokemonSummary;
  detail: PokemonDetail | null;
  isLoading: boolean;
  isError: boolean;
  cryStatus: CryPlaybackStatus;
  onReplayCry: () => void;
  onRetry: () => void;
  onClose: () => void;
  onOpenDetail?: () => void;
  testID?: string;
}

// English: Matches a leading lowercase ASCII letter used by raw fallback slugs
// Español: Coincide con una letra inicial ASCII minúscula usada por slugs de respaldo crudos
const LEADING_LOWERCASE_ASCII_PATTERN = /^[a-z]/;

// English: Capitalizes only a leading lowercase ASCII letter while preserving official localized and CJK casing
// Español: Capitaliza solo una letra inicial ASCII minúscula preservando la capitalización oficial localizada y CJK
const formatDisplayName = (value: string): string =>
  value.length > 0 && LEADING_LOWERCASE_ASCII_PATTERN.test(value)
    ? value.charAt(0).toUpperCase() + value.slice(1)
    : value;

// English: Pure presentational classic Pokédex quick preview card with debut sprite and cry controls
// Español: Tarjeta presentacional pura de vista rápida Pokédex con sprite clásico y controles de sonido
const PokemonQuickPreviewCardComponent: React.FC<PokemonQuickPreviewCardProps> = ({
  pokemon, detail, isLoading, isError, cryStatus, onReplayCry, onRetry, onClose, onOpenDetail, testID,
}) => {
  const { t } = useTranslation();
  const displayId = detail?.id ?? pokemon.id;
  const displayName = detail?.localizedName ?? formatDisplayName(pokemon.name);
  const formattedId = `#${String(displayId).padStart(POKEDEX_ID_PAD_LENGTH, '0')}`;
  const accentColor =
    detail && detail.types.length > 0 ? getPokemonTypeColor(detail.types[0]) : colors.primary;
  const isCryDisabled = cryStatus === 'unavailable' || !detail?.cryUrl;
  const cryIconColor = cryStatus === 'playing' ? colors.shinyGold : colors.textInverse;
  const descriptionText =
    detail && detail.description.trim().length > 0
      ? detail.description
      : t('pokemonDetail.about.noDescription');

  const retryAction = (
    <TouchableOpacity style={styles.retryButton} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onRetry} accessibilityRole="button" accessibilityLabel={t('common.retry')}>
      <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.card} testID={testID}>
      <View style={[styles.header, { backgroundColor: accentColor }]}>
        <View style={styles.pokeballDecoration} pointerEvents="none" />
        <View style={styles.headerTopRow}>
          <Text style={styles.idText}>{formattedId}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              activeOpacity={BUTTON_ACTIVE_OPACITY}
              onPress={onReplayCry}
              disabled={isCryDisabled}
              hitSlop={metrics.hitSlop}
              accessibilityRole="button"
              accessibilityLabel={
                isCryDisabled ? t('quickPreview.cryUnavailable') : t('quickPreview.replayCry')
              }
              style={[styles.headerIconButton, isCryDisabled && styles.headerIconButtonDisabled]}
            >
              <Ionicons
                name={isCryDisabled ? 'volume-mute' : 'volume-high'}
                size={metrics.icons.md}
                color={cryIconColor}
              />
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onClose} hitSlop={metrics.hitSlop} accessibilityRole="button" accessibilityLabel={t('common.close')} style={styles.headerIconButton}>
              <Ionicons name="close" size={metrics.icons.md} color={colors.textInverse} />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.name} numberOfLines={1} accessibilityRole="header" accessibilityLabel={displayName}>
          {displayName}
        </Text>
      </View>

      <View style={styles.spriteSection}>
        <View style={styles.spriteMedallion}>
          <Image
            source={{ uri: detail?.classicSpriteUrl ?? pokemon.imageUrl }}
            recyclingKey={String(displayId)}
            cachePolicy="memory-disk"
            style={styles.classicSprite}
            contentFit="contain"
            accessibilityLabel={`${displayName} — ${t('quickPreview.classicSpriteLabel')}`}
          />
        </View>
        <Text style={styles.spriteCaption}>{t('quickPreview.classicSpriteLabel')}</Text>
      </View>

      <View style={styles.body}>
        {isLoading && !detail ? (
          <LoadingState fullScreen={false} message={t('common.loading')} />
        ) : isError && !detail ? (
          <EmptyState
            fullScreen={false}
            iconName="alert-circle-outline"
            iconSize={metrics.icons.xl}
            title={t('quickPreview.loadError')}
            action={retryAction}
          />
        ) : detail ? (
          <>
            <View style={styles.typesRow}>
              {detail.types.map((typeName) => (
                <TypeBadge
                  key={typeName}
                  type={typeName}
                  label={t(`pokedex.types.${typeName}`, { defaultValue: formatDisplayName(typeName) })}
                  variant="pill"
                  size="sm"
                />
              ))}
            </View>
            <Text style={styles.description} numberOfLines={DESCRIPTION_MAX_LINES}>
              {descriptionText}
            </Text>
            <View style={styles.metricsCard}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('pokemonDetail.about.height')}</Text>
                <Text style={styles.metricValue}>
                  {t('common.units.meters', { value: detail.heightInMeters })}
                </Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>{t('pokemonDetail.about.weight')}</Text>
                <Text style={styles.metricValue}>
                  {t('common.units.kilograms', { value: detail.weightInKg })}
                </Text>
              </View>
            </View>
          </>
        ) : null}

        {onOpenDetail ? (
          <TouchableOpacity style={[styles.detailButton, { backgroundColor: accentColor }]} activeOpacity={BUTTON_ACTIVE_OPACITY} onPress={onOpenDetail} accessibilityRole="button" accessibilityLabel={t('quickPreview.viewDetails')}>
            <Text style={styles.detailButtonText}>{t('quickPreview.viewDetails')}</Text>
            <Ionicons name="arrow-forward" size={metrics.icons.sm} color={colors.textInverse} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

// English: Memoized export keeping quick preview modal renders lightweight
// Español: Exportación memoizada que mantiene ligeros los renderizados del modal de vista rápida
export const PokemonQuickPreviewCard = React.memo(PokemonQuickPreviewCardComponent);
