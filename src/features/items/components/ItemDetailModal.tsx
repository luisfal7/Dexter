import React, { useCallback } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { spacing, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { useItemDetail } from '../hooks';
import type { ItemCatalogEntry, ItemHeldByPokemon } from '../types';
import { ItemDetailCard } from './ItemDetailCard';

// English: Strictly typed props for the private Android-safe ItemDetailModal container
// Español: Props estrictamente tipadas para el contenedor modal privado seguro en Android ItemDetailModal
export interface ItemDetailModalProps {
  item: ItemCatalogEntry | null;
  onClose: () => void;
  onSelectPokemon: (pokemon: ItemHeldByPokemon) => void;
  testID?: string;
}

// English: Builds reactive overlay styles for ItemDetailModal from the active theme palette
// Español: Construye estilos reactivos del overlay para ItemDetailModal desde la paleta activa
const createItemDetailModalStyles = (colors: ColorPalette) =>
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

// English: Private modal container lazily loading item, berry, TM/HM, and wild holder details via useItemDetail
// Español: Contenedor modal privado que carga bajo demanda detalles de objeto, baya, MT/MO y portadores vía useItemDetail
const ItemDetailModalComponent: React.FC<ItemDetailModalProps> = ({
  item,
  onClose,
  onSelectPokemon,
  testID,
}) => {
  const { i18n, t } = useTranslation();
  const styles = useThemedStyles(createItemDetailModalStyles);
  const isOpen = item !== null;

  const { itemDetail, isLoading, isError, refetch } = useItemDetail(
    item?.slug,
    i18n.resolvedLanguage ?? i18n.language,
    item?.berryId
  );

  // English: Retries fetching on-demand item details after a transient network failure
  // Español: Reintenta descargar el detalle bajo demanda del objeto tras un fallo transitorio de red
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

        {item ? (
          <ItemDetailCard
            item={item}
            detail={itemDetail}
            isLoading={isLoading}
            isError={isError}
            onRetry={handleRetry}
            onSelectPokemon={onSelectPokemon}
            onClose={onClose}
          />
        ) : null}
      </View>
    </Modal>
  );
};

// English: Memoized export preventing redundant modal renders while scrolling the Items catalog
// Español: Exportación memoizada que evita renderizados innecesarios del modal al desplazar el catálogo
export const ItemDetailModal = React.memo(ItemDetailModalComponent);
