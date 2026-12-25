import { StyleSheet } from 'react-native';
import { colors, radii, shadows, spacing, typography } from '@/shared/theme';

// English: Named geometry constants for the Android-safe Judge Pokémon search picker modal
// Español: Constantes nombradas de geometría para el modal selector de Pokémon del Juez
const MODAL_MAX_WIDTH = 380;
const CLOSE_BUTTON_SIZE = 34;
const ROW_SPRITE_SIZE = 40;
const CARD_BORDER_WIDTH = 1;

// English: Extracted styles for the private JudgePokemonPickerModal component using shared theme tokens
// Español: Estilos extraídos para el componente privado JudgePokemonPickerModal usando tokens del tema
export const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  card: {
    width: '100%',
    maxWidth: MODAL_MAX_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    overflow: 'hidden',
    ...shadows.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: CARD_BORDER_WIDTH,
    borderBottomColor: colors.border,
  },
  title: { ...typography.sectionTitle, color: colors.textPrimary, flex: 1 },
  closeButton: {
    width: CLOSE_BUTTON_SIZE,
    height: CLOSE_BUTTON_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
  },
  searchInput: { ...typography.body, color: colors.textPrimary, flex: 1, paddingVertical: spacing.none },
  list: { flexGrow: 0 },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: colors.border,
  },
  rowSelected: { borderColor: colors.categories.statsJudge, backgroundColor: colors.statsJudge.verdictSurface },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minWidth: 0 },
  rowSprite: { width: ROW_SPRITE_SIZE, height: ROW_SPRITE_SIZE, flexShrink: 0 },
  rowTextGroup: { flex: 1, minWidth: 0 },
  rowId: { ...typography.micro, color: colors.textSubtle },
  rowName: { ...typography.bodyBold, color: colors.textPrimary },
  retryButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.categories.statsJudge,
  },
  retryButtonText: { ...typography.bodyBold, color: colors.textInverse },
});
