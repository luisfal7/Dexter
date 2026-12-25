import React, { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { getPokemonTypeColor, useTheme } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { MAX_COMPARE_SLOTS, useComparePokemon, useCompareStore } from '../hooks';
import type { ComparePokemonEntry, CompareSelectionSummary } from '../types';
import { ComparePickerModal } from './ComparePickerModal';
import { CompareView } from './CompareView';

// English: Internal picker modal mode tracking add vs targeted slot replacement
// Español: Modo interno del modal selector diferenciando añadir frente a reemplazar un slot específico
type PickerState =
  | { readonly mode: 'add' }
  | { readonly mode: 'replace'; readonly slotIndex: number; readonly replacingName: string }
  | null;

// English: Public props contract supporting both stack routes and the persistent root tab
// Español: Contrato público de props soportando rutas del stack y la pestaña raíz persistente
export interface CompareContainerProps {
  showBackButton?: boolean;
  bottomTabClearance?: boolean;
  testID?: string;
}

// English: Container connecting the compare session store, per-slot facade hook, picker modal, and CompareView
// Español: Contenedor que conecta el store de sesión, el hook fachada por slot, el selector modal y CompareView
export const CompareContainer: React.FC<CompareContainerProps> = ({
  showBackButton = true,
  bottomTabClearance = false,
}) => {
  const router = useRouter();
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  const activeLanguage = i18n.resolvedLanguage ?? i18n.language;

  const selectedPokemon = useCompareStore((state) => state.selectedPokemon);
  const addPokemon = useCompareStore((state) => state.addPokemon);
  const removePokemon = useCompareStore((state) => state.removePokemon);
  const replacePokemon = useCompareStore((state) => state.replacePokemon);
  const clearAll = useCompareStore((state) => state.clearAll);

  const {
    slots, readyEntries, canCompare, hasLoadingSlots, hasErrorSlots,
    verdict, statComparisons, defensiveProfiles, headToHeadSummary,
  } = useComparePokemon(activeLanguage);

  const [pickerState, setPickerState] = useState<PickerState>(null);
  const [showDuplicateNotice, setShowDuplicateNotice] = useState(false);

  const selectedIds = useMemo(() => selectedPokemon.map((pokemon) => pokemon.id), [selectedPokemon]);

  // English: Navigates back to the previous screen preserving the in-memory compare selection
  // Español: Regresa a la pantalla anterior preservando la selección de comparativa en memoria
  const handleBack = useCallback((): void => { router.back(); }, [router]);

  // English: Navigates to a compared Pokémon detail screen while keeping the session selection intact
  // Español: Navega a la ficha de un Pokémon comparado conservando intacta la selección en sesión
  const handleOpenPokemonDetail = useCallback(
    (entry: ComparePokemonEntry): void => {
      const accentColor = entry.types.length > 0 ? getPokemonTypeColor(entry.types[0], colors) : colors.primary;
      router.push({
        pathname: '/pokemon/[id]',
        params: { id: String(entry.id), name: entry.localizedName, color: accentColor },
      });
    },
    [colors, router]
  );

  // English: Opens the Pokémon picker modal in add mode for the next available slot
  // Español: Abre el selector modal de Pokémon en modo añadir para el siguiente espacio libre
  const handleOpenAddPicker = useCallback((): void => {
    setShowDuplicateNotice(false);
    setPickerState({ mode: 'add' });
  }, []);

  // English: Opens the Pokémon picker modal in replace mode for a tapped occupied slot
  // Español: Abre el selector modal de Pokémon en modo reemplazo para un espacio ocupado
  const handleOpenReplacePicker = useCallback(
    (slotIndex: number): void => {
      const targetSlot = slots[slotIndex];
      const replacingName = targetSlot?.entry?.localizedName ?? targetSlot?.summary.name ?? '';
      setShowDuplicateNotice(false);
      setPickerState({ mode: 'replace', slotIndex, replacingName });
    },
    [slots]
  );

  // English: Closes the Pokémon picker modal and clears any duplicate feedback notice
  // Español: Cierra el selector modal de Pokémon y limpia cualquier aviso de duplicado
  const handleClosePicker = useCallback((): void => {
    setShowDuplicateNotice(false);
    setPickerState(null);
  }, []);

  // English: Applies an add or replace selection while rejecting duplicates cleanly
  // Español: Aplica una selección de añadir o reemplazar rechazando duplicados de forma limpia
  const handleSelectPokemon = useCallback(
    (pokemon: CompareSelectionSummary): void => {
      if (!pickerState) return;
      const outcome =
        pickerState.mode === 'add'
          ? addPokemon(pokemon)
          : replacePokemon(pickerState.slotIndex, pokemon);
      if (outcome === 'duplicate') {
        setShowDuplicateNotice(true);
        return;
      }
      setShowDuplicateNotice(false);
      setPickerState(null);
    },
    [addPokemon, pickerState, replacePokemon]
  );

  return (
    <>
      <CompareView
        slots={slots}
        maxSlots={MAX_COMPARE_SLOTS}
        readyEntries={readyEntries}
        canCompare={canCompare}
        hasLoadingSlots={hasLoadingSlots}
        hasErrorSlots={hasErrorSlots}
        verdict={verdict}
        statComparisons={statComparisons}
        defensiveProfiles={defensiveProfiles}
        headToHeadSummary={headToHeadSummary}
        onBack={showBackButton ? handleBack : undefined}
        bottomTabClearance={bottomTabClearance}
        onClearAll={clearAll}
        onAddPress={handleOpenAddPicker}
        onReplaceSlot={handleOpenReplacePicker}
        onRemoveSlot={removePokemon}
        onOpenPokemonDetail={handleOpenPokemonDetail}
      />

      <ComparePickerModal
        visible={pickerState !== null}
        mode={pickerState?.mode ?? 'add'}
        replacingName={pickerState?.mode === 'replace' ? pickerState.replacingName : null}
        selectedIds={selectedIds}
        showDuplicateNotice={showDuplicateNotice}
        onSelectPokemon={handleSelectPokemon}
        onClose={handleClosePicker}
      />
    </>
  );
};
