import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { EmptyState, LoadingState } from '@/shared/components';
import { useTheme, useThemedStyles } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { createItemsCatalogViewStyles } from './ItemsCatalogView.styles';

// English: Touch feedback opacity for retry and reset empty-state buttons
// Español: Opacidad táctil para los botones de reintento y reinicio de estado vacío
const BUTTON_ACTIVE_OPACITY = 0.75;

// English: Strictly typed props for the private ItemsCatalogStateView status fallback component
// Español: Props estrictamente tipadas para el subcomponente privado de estados ItemsCatalogStateView
export interface ItemsCatalogStateViewProps {
  isLoading: boolean;
  isError: boolean;
  loadedCatalogCount: number;
  hasActiveFilters: boolean;
  onRefresh: () => void;
  onResetFilters: () => void;
}

// English: Private status subcomponent rendering loading, error, filtered-empty, or empty-catalog states
// Español: Subcomponente privado que renderiza los estados de carga, error, vacío filtrado o catálogo vacío
const ItemsCatalogStateViewComponent: React.FC<ItemsCatalogStateViewProps> = ({
  isLoading,
  isError,
  loadedCatalogCount,
  hasActiveFilters,
  onRefresh,
  onResetFilters,
}) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useThemedStyles(createItemsCatalogViewStyles);

  if (isLoading && loadedCatalogCount === 0) {
    return <LoadingState color={colors.categories.items} message={t('common.loading')} />;
  }

  if (isError && loadedCatalogCount === 0) {
    return (
      <EmptyState
        iconName="alert-circle-outline"
        title={t('items.loadError')}
        action={
          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={BUTTON_ACTIVE_OPACITY}
            onPress={onRefresh}
            accessibilityRole="button"
            accessibilityLabel={t('common.retry')}
          >
            <Text style={styles.actionButtonText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        }
      />
    );
  }

  if (hasActiveFilters) {
    return (
      <EmptyState
        iconName="search-outline"
        title={t('items.emptyFiltered')}
        action={
          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={BUTTON_ACTIVE_OPACITY}
            onPress={onResetFilters}
            accessibilityRole="button"
            accessibilityLabel={t('items.resetFilters')}
          >
            <Text style={styles.actionButtonText}>{t('items.resetFilters')}</Text>
          </TouchableOpacity>
        }
      />
    );
  }

  return <EmptyState iconName="bag-handle-outline" title={t('items.emptyCatalog')} />;
};

// English: Memoized export avoiding unnecessary state view re-renders while typing
// Español: Exportación memoizada que evita re-renders innecesarios de estados al escribir
export const ItemsCatalogStateView = React.memo(ItemsCatalogStateViewComponent);
