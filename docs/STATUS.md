# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-11
- **Ciclo actual:** 🚀 **Ciclo 2 EN CURSO** (`docs/architecture/02_BLUEPRINT.md` — Track 1: Fix de scroll del buscador Pokémon en Android)
- **Ciclo anterior:** ✅ **Ciclo 1 (Refactorización Feature-First) COMPLETADO Y APROBADO PARA RELEASE** (`docs/audit/04_PHASE3_FINAL_QA.md`)
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks

---

## 1. Ciclo 2 — En Curso (`docs/architecture/02_BLUEPRINT.md`)

### Planificación y Gobierno (`01-architect`)
- [x] Diagnóstico de causa raíz (5 factores compuestos en Android) y creación del Blueprint del Ciclo 2 (`docs/architecture/02_BLUEPRINT.md`) con prefijos únicos `B2-`.

### ⏭️ Track 1 — Fix de Scroll y UX del Buscador Pokémon en Android (Pendiente de Ejecución)
1. **Lanzar en paralelo `02-data` (`B2-DATA-01`) y `04-platform` (`B2-PLAT-01`):**
   - [ ] **`02-data` (`B2-DATA-01`):** Elevar `MAX_SEARCH_RESULTS` a `50` y exponer `totalMatches` / `hasMore` en `pokedex.adapter.ts` y `usePokemonSearch.ts`.
   - [ ] **`04-platform` (`B2-PLAT-01`):** Declarar `"softwareKeyboardLayoutMode": "resize"` en `app.json` y añadir llaves `pokedex.searchHint`, `pokedex.searchResultsCount` y `pokedex.searchError` en `en.json` / `es.json`.
2. **Sincronizar `dept/data` y `dept/platform` → `main` → todos los worktrees.**
3. **Lanzar `03-ui` (`B2-UI-01`, `B2-UI-02`):**
   - [ ] **`03-ui` (`B2-UI-01`):** Migrar `PokemonSearchBar` al patrón *Search Overlay Modal* privado (`PokemonSearchOverlay.tsx`) con `KeyboardAvoidingView` + `FlatList` virtualizado y `expo-image` (elimina el clipping táctil de Android, el `ScrollView` anidado y la colisión con `PokemonNewsSheet`).
   - [ ] **`03-ui` (`B2-UI-02`):** Limpiar el workaround `SEARCH_BAR_Z_INDEX` en `HomeView.styles.ts` y verificar slots en `HomeView`, `TypeListContainer` y `PokemonListView`.
4. **Sincronizar y ejecutar Gate QA de cierre:**
   - [ ] **`05-qa` (`B2-QA-01`):** Ejecutar `npx tsc --noEmit`, `npx expo-doctor`, auditoría de estándares y matriz funcional en Android (`docs/audit/05_CYCLE2_SEARCH_QA.md`).

---

## 2. Ciclo 1 — Refactorización Feature-First (COMPLETADO Y ARCHIVADO)

### Auditoría y Gobierno (`01-architect` & `05-qa`)
- [x] Auditoría inicial (`docs/audit/01_INITIAL_AUDIT.md`) y Blueprint del Ciclo 1 (`docs/architecture/01_BLUEPRINT.md` — **COMPLETADO Y ARCHIVADO**).
- [x] Línea base QA (`docs/audit/00_BASELINE_QA.md`).
- [x] `ARCH-01`: `tsconfig.json` actualizado a `"@/*": ["./src/*"]`.
- [x] `ARCH-02`: Reglas de Barrel Exports (`.ts`) definidas en `.agent/departments/`.

### Fases Cerradas y Reportes QA Aprobados
| Fase | Resumen de Entregables | Reporte QA | Dictamen |
|---|---|---|---|
| **Fase 0** | `DATA-01`, `DATA-02` (`5f491e2`), `UI-01`, `QA-BL-01/02`, `PLAT-01` (`src/shared/` + i18n) | `docs/audit/01_PHASE0_QA.md` | 🟢 APROBADO (`cca6b1c`) |
| **Fase 1** | `DATA-03`, `DATA-04` (`5823ff9`), `UI-02`–`UI-04` (`92c0859`) (`pokedex` + `pokemon-detail`) | `docs/audit/02_PHASE1_QA.md` | 🟢 APROBADO (`7ce0b21`) |
| **Fase 2** | `DATA-05`, `DATA-06` (`ad0e4eb`), `UI-05`, `UI-06` (`a32327d`, `cac05ca`) (`favorites`, `top-tier`, `news`, `home`, `legal`) | `docs/audit/03_PHASE2_QA.md` | 🟢 APROBADO (`9205e11`) |
| **Fase 3 (Release Gate)** | `PLAT-02`–`PLAT-04` (`f3d904f`), `UI-07`, `UI-08` (`be4d3bc`), `DATA-07` (`d81d68b`) (rutas `app/`, i18n total y limpieza de 53 archivos legacy) | `docs/audit/04_PHASE3_FINAL_QA.md` | 🟢 **APROBADO — APTO PARA RELEASE** |

### Estado Limpio de la Arquitectura Base
- **Volumen de producción:** **129 archivos** (`10` en `app/`, `117` `.ts`/`.tsx` + `2` JSON en `src/` con 172 llaves EN/ES).
- **`src/shared/` (6 módulos):** `api`, `components`, `i18n`, `store`, `theme`, `types`.
- **`src/features/` (7 features):** `favorites`, `home`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`.
- **`app/` (Layout raíz + 9 rutas wrapper ligeras):** `app/_layout.tsx` (45 LOC con `PersistQueryClientProvider` + `initI18n()`) y 9 wrappers de 17–26 LOC.
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` deep imports, **33/33 barrels `.ts` puros**, `expo-image` exclusivo y **100% comentarios EN/ES**.

---

## 3. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
