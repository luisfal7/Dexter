import React, { useCallback, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, metrics } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import type { PokemonSearchResult } from '../types';
import { styles } from './PokemonSearchOverlay.styles';
import { PokemonSearchOverlayBody } from './PokemonSearchOverlayBody';
import { useSearchOverlayHeight } from './useSearchOverlayHeight';

// English: Strictly typed props for the private presentational PokemonSearchOverlay modal
// Español: Props estrictamente tipadas para el modal presentacional privado PokemonSearchOverlay
export interface PokemonSearchOverlayProps {
  isOpen: boolean;
  query: string;
  results: readonly PokemonSearchResult[];
  totalMatches: number;
  hasMore: boolean;
  isLoading: boolean;
  isError: boolean;
  placeholder?: string;
  onChangeQuery: (text: string) => void;
  onClear: () => void;
  onRetry: () => void;
  onClose: () => void;
  onSelectPokemon: (pokemon: PokemonSearchResult) => void;
}

// English: Private content-hugging search overlay modal with keyboard-responsive max heights
// Español: Modal privado de búsqueda ajustado al contenido con alturas máximas responsivas al teclado
const PokemonSearchOverlayComponent: React.FC<PokemonSearchOverlayProps> = ({
  isOpen,
  query,
  results,
  totalMatches,
  hasMore,
  isLoading,
  isError,
  placeholder,
  onChangeQuery,
  onClear,
  onRetry,
  onClose,
  onSelectPokemon,
}) => {
  const { t } = useTranslation();
  const inputRef = useRef<TextInput>(null);
  const resolvedPlaceholder = placeholder ?? t('pokedex.searchPlaceholder');
  const shouldShowMetaBar =
    hasMore && !isLoading && !isError && results.length > 0;

  const { maxPanelHeight, maxListHeight, onHeaderLayout, onMetaBarLayout } =
    useSearchOverlayHeight(isOpen, shouldShowMetaBar);

  // English: Ensures TextInput regains focus reliably whenever the modal opens on Android
  // Español: Garantiza que el TextInput recupere el foco de forma confiable cada vez que se abre el modal en Android
  const handleModalShow = useCallback((): void => {
    inputRef.current?.focus();
  }, []);

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
      onShow={handleModalShow}
    >
      <View style={styles.modalRoot}>
        {/* English: Tapping the outer scrim closes the search overlay without intercepting list gestures */}
        {/* Español: Tocar el fondo oscurecido exterior cierra el modal sin interceptar gestos de la lista */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />

        <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
          <KeyboardAvoidingView
            style={styles.keyboardAvoider}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            pointerEvents="box-none"
          >
            <View style={[styles.panel, { maxHeight: maxPanelHeight }]}>
              <View style={styles.header} onLayout={onHeaderLayout}>
                <View style={styles.inputContainer}>
                  <Ionicons
                    name="search"
                    size={metrics.icons.md}
                    color={colors.textPrimary}
                    style={styles.searchIcon}
                  />
                  <TextInput
                    ref={inputRef}
                    style={styles.input}
                    placeholder={resolvedPlaceholder}
                    placeholderTextColor={colors.textSubtle}
                    value={query}
                    onChangeText={onChangeQuery}
                    autoFocus
                    autoCorrect={false}
                    returnKeyType="search"
                    accessibilityLabel={resolvedPlaceholder}
                  />
                  {query.length > 0 ? (
                    <TouchableOpacity
                      onPress={onClear}
                      hitSlop={metrics.hitSlop}
                      accessibilityRole="button"
                      accessibilityLabel={t('common.close')}
                      style={styles.clearButton}
                    >
                      <Ionicons
                        name="close-circle"
                        size={metrics.icons.md}
                        color={colors.textSubtle}
                      />
                    </TouchableOpacity>
                  ) : null}
                </View>

                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={metrics.hitSlop}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.cancel')}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelText}>{t('common.cancel')}</Text>
                </TouchableOpacity>
              </View>

              {shouldShowMetaBar ? (
                <View style={styles.metaBar} onLayout={onMetaBarLayout}>
                  <Text style={styles.metaText}>
                    {t('pokedex.searchResultsCount', {
                      shown: results.length,
                      total: totalMatches,
                    })}
                  </Text>
                </View>
              ) : null}

              <PokemonSearchOverlayBody
                query={query}
                results={results}
                isLoading={isLoading}
                isError={isError}
                maxListHeight={maxListHeight}
                onRetry={onRetry}
                onSelectPokemon={onSelectPokemon}
              />
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

// English: Memoized export keeping overlay transitions responsive while typing
// Español: Exportación memoizada que mantiene ágiles las transiciones del modal al escribir
export const PokemonSearchOverlay = React.memo(PokemonSearchOverlayComponent);
