import React, { useCallback } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { spacing, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { useMoveDetail } from '../hooks';
import type { PokemonMoveSummary } from '../types';
import { MoveDetailCard } from './MoveDetailCard';

// English: Strictly typed props for the private MoveDetailModal container
// Español: Props estrictamente tipadas para el contenedor privado MoveDetailModal
export interface MoveDetailModalProps {
  move: PokemonMoveSummary | null;
  onClose: () => void;
  testID?: string;
}

// English: Builds reactive overlay styles for MoveDetailModal from the active theme palette
// Español: Construye estilos reactivos del overlay para MoveDetailModal desde la paleta activa
const createMoveDetailModalStyles = (colors: ColorPalette) =>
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

// English: Private modal container loading on-demand move details via useMoveDetail without altering Moves list state
// Español: Contenedor modal privado que carga detalles bajo demanda vía useMoveDetail sin alterar el estado de Moves
const MoveDetailModalComponent: React.FC<MoveDetailModalProps> = ({
  move,
  onClose,
  testID,
}) => {
  const { i18n, t } = useTranslation();
  const styles = useThemedStyles(createMoveDetailModalStyles);
  const isOpen = move !== null;

  const { moveDetail, isLoading, isError, refetch } = useMoveDetail(
    move?.slug,
    i18n.resolvedLanguage ?? i18n.language
  );

  // English: Retries fetching on-demand move details after a transient network error
  // Español: Reintenta descargar el detalle bajo demanda del movimiento tras un error transitorio de red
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
        {/* English: External backdrop scrim closing the modal without intercepting inner ScrollView gestures */}
        {/* Español: Fondo oscurecido externo que cierra el modal sin interceptar los gestos del ScrollView interior */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />

        {move ? (
          <MoveDetailCard
            move={move}
            detail={moveDetail}
            isLoading={isLoading}
            isError={isError}
            onRetry={handleRetry}
            onClose={onClose}
          />
        ) : null}
      </View>
    </Modal>
  );
};

// English: Memoized export preventing unnecessary modal renders while scrolling the Moves list
// Español: Exportación memoizada que evita renderizados innecesarios del modal al desplazar la lista de Moves
export const MoveDetailModal = React.memo(MoveDetailModalComponent);
