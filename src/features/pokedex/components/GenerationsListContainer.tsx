import React, { useCallback } from 'react';
import { StyleSheet, FlatList, type ListRenderItemInfo } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader, useTabBarScroll } from '@/shared/components';
import { metrics, spacing, useThemedStyles, type ColorPalette } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { GENERATIONS } from '../services';
import type { GenerationInfo } from '../types';
import { GenerationCard } from './GenerationCard';

// English: Safe-area edge list letting list content scroll behind the floating tab bar
// Español: Lista de bordes seguros permitiendo que el listado se desplace detrás de la barra flotante
const TAB_SAFE_AREA_EDGES = ['top', 'left', 'right'] as const;

// English: Strictly typed props allowing custom generation lists for testing or extensibility
// Español: Props estrictamente tipadas que permiten listas de generaciones personalizadas para pruebas o extensibilidad
export interface GenerationsListContainerProps {
  generations?: readonly GenerationInfo[];
}

// English: Builds reactive styles for GenerationsListContainer from the active theme palette
// Español: Construye estilos reactivos para GenerationsListContainer desde la paleta de tema activa
const createGenerationsListStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.surfaceAlt },
    listContent: {
      paddingHorizontal: metrics.screenHorizontalPadding,
      paddingVertical: spacing.base,
    },
  });

// English: Container rendering the localized Pokémon generations list without route header coupling
// Español: Contenedor que renderiza la lista localizada de generaciones Pokémon sin acoplamiento al header de ruta
export const GenerationsListContainer: React.FC<
  GenerationsListContainerProps
> = ({ generations = GENERATIONS }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const styles = useThemedStyles(createGenerationsListStyles);
  const { onScroll, scrollEventThrottle, bottomClearance } = useTabBarScroll();

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  // English: Renders each generation card with translated name and region labels
  // Español: Renderiza cada tarjeta de generación con etiquetas traducidas de nombre y región
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<GenerationInfo>) => {
      const localizedName = t(`pokedex.generations.${item.id}.name`, {
        defaultValue: item.name,
      });
      const localizedRegion = t(`pokedex.generations.${item.id}.region`, {
        defaultValue: item.region,
      });

      return (
        <GenerationCard
          name={localizedName}
          region={localizedRegion}
          starters={item.starters}
          onPress={() =>
            router.push({
              pathname: '/pokemon/list',
              params: {
                generation: String(item.id),
                title: localizedName,
              },
            })
          }
        />
      );
    },
    [router, t]
  );

  // English: Extracts stable unique keys from numeric generation identifiers
  // Español: Extrae claves únicas estables a partir de los identificadores numéricos de generación
  const keyExtractor = useCallback(
    (item: GenerationInfo): string => String(item.id),
    []
  );

  return (
    <SafeAreaView style={styles.container} edges={TAB_SAFE_AREA_EDGES}>
      <ScreenHeader
        title={t('pokedex.generationsTitle')}
        onBack={handleBack}
        backAccessibilityLabel={t('common.back')}
      />

      <FlatList
        data={generations}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomClearance }]}
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};
