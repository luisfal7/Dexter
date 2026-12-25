import React, { useCallback } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { spacing, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { useAbilityDetail } from '../hooks';
import type { PokemonAbilitySummary } from '../types';
import { AbilityDetailCard } from './AbilityDetailCard';

// English: Strictly typed props for the private AbilityDetailModal container
// Español: Props estrictamente tipadas para el contenedor privado AbilityDetailModal
export interface AbilityDetailModalProps {
  ability: PokemonAbilitySummary | null;
  accentColor: string;
  onClose: () => void;
  testID?: string;
}

// English: Builds reactive overlay styles for AbilityDetailModal from the active theme palette
// Español: Construye estilos reactivos del overlay para AbilityDetailModal desde la paleta activa
const createAbilityDetailModalStyles = (colors: ColorPalette) =>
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

// English: Private Android-safe modal loading on-demand ability details via useAbilityDetail
// Español: Modal privado seguro en Android que carga detalles bajo demanda vía useAbilityDetail
const AbilityDetailModalComponent: React.FC<AbilityDetailModalProps> = ({
  ability,
  accentColor,
  onClose,
  testID,
}) => {
  const { i18n, t } = useTranslation();
  const styles = useThemedStyles(createAbilityDetailModalStyles);
  const isOpen = ability !== null;

  const { abilityDetail, isLoading, isError, refetch } = useAbilityDetail(
    ability?.slug,
    i18n.resolvedLanguage ?? i18n.language
  );

  // English: Retries fetching on-demand ability details after a transient network error
  // Español: Reintenta descargar el detalle bajo demanda de la habilidad tras un error transitorio
  const handleRetry = useCallback((): void => { void refetch(); }, [refetch]);

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
      testID={testID}
    >
      <View style={styles.modalRoot}>
        {/* English: External backdrop scrim dismissing the modal without intercepting inner ScrollView gestures */}
        {/* Español: Fondo oscurecido externo que cierra el modal sin interceptar los gestos del ScrollView interior */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />

        {ability ? (
          <AbilityDetailCard
            ability={ability}
            detail={abilityDetail}
            isLoading={isLoading}
            isError={isError}
            accentColor={accentColor}
            onRetry={handleRetry}
            onClose={onClose}
          />
        ) : null}
      </View>
    </Modal>
  );
};

// English: Memoized export preventing redundant modal renders while browsing the About tab
// Español: Exportación memoizada que evita renderizados redundantes del modal al navegar en About
export const AbilityDetailModal = React.memo(AbilityDetailModalComponent);
