import React, { useCallback } from 'react';
import { Modal, Pressable, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { spacing, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { usePokemonCryPlayer } from '@/shared/platform';
import type { PokemonSummary } from '@/shared/types';
import { usePokemonDetail } from '../hooks';
import { PokemonQuickPreviewCard } from './PokemonQuickPreviewCard';

// English: Stable query options disabling GraphQL move/ability catalogs inside Quick Preview to save network and RAM
// Español: Opciones de consulta estables que desactivan catálogos GraphQL de movimientos/habilidades en Quick Preview
const QUICK_PREVIEW_DETAIL_OPTIONS = {
  includeMoveCatalog: false,
  includeAbilityNames: false,
} as const;

// English: Strictly typed public props for the shared PokemonQuickPreviewModal container
// Español: Props públicas estrictamente tipadas para el contenedor compartido PokemonQuickPreviewModal
export interface PokemonQuickPreviewModalProps {
  pokemon: PokemonSummary | null;
  onClose: () => void;
  onOpenDetail?: (pokemon: PokemonSummary) => void;
  testID?: string;
}

// English: Builds reactive overlay styles for PokemonQuickPreviewModal from the active theme palette
// Español: Construye estilos reactivos del overlay para PokemonQuickPreviewModal desde la paleta activa
const createQuickPreviewModalStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    modalRoot: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.overlay,
    },
  });

// English: Public modal container connecting cached Pokémon detail and platform cry playback with the quick preview card
// Español: Contenedor modal público que conecta el detalle cacheado del Pokémon y el audio de plataforma con la vista rápida
export const PokemonQuickPreviewModal: React.FC<
  PokemonQuickPreviewModalProps
> = ({ pokemon, onClose, onOpenDetail, testID }) => {
  const { i18n, t } = useTranslation();
  const styles = useThemedStyles(createQuickPreviewModalStyles);
  const isOpen = pokemon !== null;

  const {
    pokemon: detail,
    isLoading,
    isError,
    refetch,
  } = usePokemonDetail(
    pokemon?.id,
    i18n.resolvedLanguage ?? i18n.language,
    QUICK_PREVIEW_DETAIL_OPTIONS
  );

  const { status: cryStatus, replay: replayCry } = usePokemonCryPlayer(
    detail?.cryUrl ?? null,
    isOpen
  );

  // English: Retries loading Pokémon detail metadata after a transient error
  // Español: Reintenta cargar los metadatos de detalle del Pokémon tras un error transitorio
  const handleRetry = useCallback((): void => { void refetch(); }, [refetch]);

  // English: Delegates navigation to full Pokémon details when the footer CTA is pressed
  // Español: Delega la navegación al detalle completo del Pokémon cuando se pulsa el botón inferior
  const handleOpenDetail = useCallback((): void => {
    if (pokemon && onOpenDetail) onOpenDetail(pokemon);
  }, [onOpenDetail, pokemon]);

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
      testID={testID}
    >
      {/* English: Dedicated GestureHandlerRootView required so Android Modal dialogs process pan gestures */}
      {/* Español: GestureHandlerRootView dedicado requerido para que los diálogos Modal de Android procesen gestos pan */}
      <GestureHandlerRootView style={styles.modalRoot}>
        {/* English: Outer backdrop scrim dismissing the preview without intercepting card touches */}
        {/* Español: Fondo oscurecido exterior que cierra la vista rápida sin interceptar toques de la tarjeta */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />

        {pokemon ? (
          <PokemonQuickPreviewCard
            pokemon={pokemon}
            detail={detail}
            isLoading={isLoading}
            isError={isError}
            cryStatus={cryStatus}
            onReplayCry={replayCry}
            onRetry={handleRetry}
            onClose={onClose}
            onOpenDetail={onOpenDetail ? handleOpenDetail : undefined}
          />
        ) : null}
      </GestureHandlerRootView>
    </Modal>
  );
};
