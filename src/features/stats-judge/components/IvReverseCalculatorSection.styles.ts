import { StyleSheet } from 'react-native';
import { radii, spacing, typography, type ColorPalette } from '@/shared/theme';

// English: Named geometry constants for the From Stats reverse calculator header, level, and notices
// Español: Constantes nombradas de geometría para cabecera, nivel y avisos de la calculadora Desde Stats
const CARD_BORDER_WIDTH = 1;
const POKEMON_SPRITE_SIZE = 42;
const LEVEL_STEP_SIZE = 30;
const LEVEL_INPUT_WIDTH = 44;
const DISABLED_OPACITY = 0.42;

// English: Builds reactive styles for IvReverseCalculatorSection using active theme colors and spriteBackdrop
// Español: Construye estilos reactivos para IvReverseCalculatorSection con colores activos y spriteBackdrop
export const createIvReverseCalculatorSectionStyles = (colors: ColorPalette) =>
  StyleSheet.create({
    wrapper: { gap: spacing.sm },
    pokemonCard: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm,
      backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: CARD_BORDER_WIDTH, borderColor: colors.border, padding: spacing.md,
    },
    pokemonLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minWidth: 0 },
    pokemonSprite: { width: POKEMON_SPRITE_SIZE, height: POKEMON_SPRITE_SIZE, borderRadius: radii.pill, backgroundColor: colors.spriteBackdrop, flexShrink: 0 },
    pokemonTextGroup: { flex: 1, minWidth: 0 },
    pokemonId: { ...typography.micro, color: colors.textSubtle },
    pokemonName: { ...typography.cardTitle, color: colors.textPrimary },
    changeButton: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.statsJudge.verdictSurface, flexShrink: 0 },
    changeButtonText: { ...typography.micro, color: colors.categories.statsJudge },
    selectPromptButton: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
      paddingVertical: spacing.md, borderRadius: radii.lg, backgroundColor: colors.categories.statsJudge,
    },
    selectPromptText: { ...typography.bodyBold, color: colors.textInverse },
    controlsRow: { flexDirection: 'row', gap: spacing.sm },
    controlTile: {
      flex: 1, minWidth: 0, backgroundColor: colors.surface, borderRadius: radii.lg,
      borderWidth: CARD_BORDER_WIDTH, borderColor: colors.border, padding: spacing.sm, gap: spacing.xs,
    },
    controlLabel: { ...typography.micro, color: colors.textMuted },
    levelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    stepButton: {
      width: LEVEL_STEP_SIZE, height: LEVEL_STEP_SIZE, borderRadius: radii.pill,
      backgroundColor: colors.surfaceSubtle, borderWidth: CARD_BORDER_WIDTH, borderColor: colors.border,
      justifyContent: 'center', alignItems: 'center',
    },
    stepButtonDisabled: { opacity: DISABLED_OPACITY },
    levelInput: {
      ...typography.bodyBold, color: colors.textPrimary, width: LEVEL_INPUT_WIDTH, height: LEVEL_STEP_SIZE,
      borderRadius: radii.sm, backgroundColor: colors.surfaceSubtle, borderWidth: CARD_BORDER_WIDTH,
      borderColor: colors.border, textAlign: 'center', paddingVertical: spacing.none,
    },
    natureValue: { ...typography.bodyBold, color: colors.textPrimary },
    natureEffect: { ...typography.micro, color: colors.textMuted },
    evsHeader: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm,
      paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radii.lg,
      backgroundColor: colors.surface, borderWidth: CARD_BORDER_WIDTH, borderColor: colors.border,
    },
    evsToggleLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1, minWidth: 0 },
    evsToggleText: { ...typography.caption, color: colors.textPrimary },
    evsHint: { ...typography.micro, color: colors.textMuted, paddingHorizontal: spacing.xs },
    bannerInfo: {
      flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.sm, borderRadius: radii.md,
      backgroundColor: colors.statsJudge.verdictSurface, borderWidth: CARD_BORDER_WIDTH, borderColor: colors.categories.statsJudge,
    },
    bannerError: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm,
      padding: spacing.sm, borderRadius: radii.md, backgroundColor: colors.primarySoft,
      borderWidth: CARD_BORDER_WIDTH, borderColor: colors.danger,
    },
    bannerText: { ...typography.caption, color: colors.textPrimary, flex: 1 },
    bannerErrorText: { ...typography.caption, color: colors.danger, flex: 1 },
  });
