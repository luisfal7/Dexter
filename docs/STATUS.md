# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-05
- **Fase actual:** ✅ Fase 0 cerrada y aprobada | ⏭️ Lista para iniciar **Fase 1**
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Validación en dispositivo:** ✅ Probada y corriendo en Android (Expo Go, SDK 54)

---

## 1. Completado hasta hoy

### Auditoría y Gobierno (`01-architect` & `05-qa`)
- [x] Auditoría inicial (`docs/audit/01_INITIAL_AUDIT.md`) y Blueprint (`docs/architecture/01_BLUEPRINT.md`).
- [x] Línea base QA (`docs/audit/00_BASELINE_QA.md`).
- [x] `ARCH-01`: `tsconfig.json` actualizado a `"@/*": ["./src/*"]`.
- [x] `ARCH-02`: Reglas de Barrel Exports (`.ts`) definidas en `.agent/departments/`.

### Fase 0 — Cimientos Compartidos (✅ Gate QA APROBADO en `docs/audit/01_PHASE0_QA.md`)
- [x] **`02-data` (`DATA-01`, `DATA-02`):** `src/shared/api/` (`pokeApiClient`, `queryClient`, `spriteUrls`), `src/shared/types/`, `src/shared/store/useFavoritesStore.ts` (con fix `5f491e2` para Zustand v5) y `src/features/favorites/hooks/useFavorites.ts`.
- [x] **`03-ui` (`UI-01`):** Design System en `src/shared/theme/` y primitivos en `src/shared/components/` (`ScreenHeader`, `CategoryCard`, `TypeBadge`, `LoadingState`, `EmptyState`, `pokemonTypeIcons`).
- [x] **`04-platform` (`QA-BL-01`, `QA-BL-02`, `PLAT-01`):** Eliminado `App.tsx` legacy, actualizados parches de Expo SDK 54 e instalado `i18next` + `expo-localization` en `src/shared/i18n/` (172 llaves EN/ES).
- [x] **`05-qa`:** `npx tsc --noEmit` en **0 errores**, `npx expo-doctor` en **18/18 checks**.

---

## 2. Pendiente por hacer (Siguiente sesión)

### ⏭️ Próximo paso inmediato: Fase 1 — Core Pokédex y Detalle
1. **Lanzar `02-data` (`DATA-03` y `DATA-04`):**
   - `pokedex`: `types/`, `services/`, `hooks/` (`usePokemonList`, `usePokemonSearch`, `usePokemonTypes`).
   - `pokemon-detail`: `types/`, `services/`, `hooks/` (`usePokemonDetail`, `usePokemonEvolution`, `usePokemonTypeMatchups`).
2. **Sincronizar `dept/data` → `main` → todos los worktrees.**
3. **Lanzar `03-ui` (`UI-02`, `UI-03`, `UI-04`):**
   - Refactorizar `SearchBar`, vistas de `pokedex` y descomponer el *God Component* `PokemonDetailView` (417 LOC → ≤ 180 LOC).
4. **Sincronizar y pasar Gate de Fase 1 con `05-qa`.**

### Fases posteriores
- [ ] **Fase 2 (Features Secundarios):** `favorites`, `top-tier` (migrar de Zustand a TanStack Query paginado), `news`, `home` y `legal` (`DATA-05`, `DATA-06`, `UI-05`, `UI-06`).
- [ ] **Fase 3 (Rutas `app/`, i18n y Limpieza):** Wrappers ligeros en `app/`, `PersistQueryClientProvider` en `_layout.tsx`, conectar llaves `t(...)` en toda la UI y borrar código legacy (`PLAT-02` a `PLAT-04`, `UI-07`, `UI-08`, `DATA-07`).

---

## 3. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done