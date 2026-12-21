# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-20
- **Estado actual:** 🚀 **Ciclo 14 INICIADO — Track 1 planificado** (`docs/architecture/14_BLUEPRINT.md`) | "Dónde capturarlo" (4.ª pestaña de Encuentros por Edición en `/pokemon/[id]`)
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) · ✅ **Ciclo 7** (`07`) · ✅ **Ciclo 8** (`08`) · ✅ **Ciclo 9** (`09`) · ✅ **Ciclo 10** (`10`) · ✅ **Ciclo 11** (`11`) · ✅ **Ciclo 12** (`12`) · ✅ **Ciclo 13** (`13`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 413/413 llaves × 10 idiomas | 41/41 barrels `.ts` puros | 0 dependencias npm nuevas

---

## 1. Ciclo 14 — "Dónde capturarlo" (Encuentros por Edición en `/pokemon/[id]`) (EN CURSO)

### 🚀 Track 1 — 4.ª Pestaña Diferida de Encuentros, Consolidación y Acordeones por Edición (`docs/architecture/14_BLUEPRINT.md`)
- [x] **`01-architect`:** Auditoría en solo lectura de `PokemonDetailTabs`, `PokemonDetailTabContent`, `PokemonDetailView`, `PokemonDetailContainer`, `PokemonMoves`, `pokeApiHelpers` y esquemas PokéAPI GraphQL `v1beta2`/REST; diseño de 4.ª pestaña diferida (`0` impacto en carga inicial), estrategia híbrida 1 POST GraphQL + respaldo REST, consolidación determinista de slots, filtrado de condiciones centinela y creación de **`docs/architecture/14_BLUEPRINT.md`** con prefijos únicos `B14-`.
- [ ] **`02-data` (`B14-DATA-01`):** Crear `pokemonEncounters.adapter.ts`, `pokemonEncounters.service.ts` (1 POST GraphQL `v1beta2` + respaldo automático REST `/pokemon/{id}/encounters`) y hook diferido `usePokemonEncounters` (`encounters-v1`, 24h, `0` llamadas desde `usePokemonDetail`, `0` imports RN/Expo).
- [ ] **`04-platform` (`B14-PLAT-01`):** Añadir `pokemonDetail.tabs.encounters` y `pokemonDetail.encounters.*` (UI, `16` métodos canónicos y `11` condiciones activas) con paridad estricta en los **10 diccionarios JSON** (`454/454`, `0` deps nuevas).
- [ ] **`03-ui` (`B14-UI-01`):** Añadir `encounterChance` en `colors.ts`; habilitar 4.ª pestaña `'encounters'` en `PokemonDetailTabs`/`PokemonDetailTabContent` (`0` cambios en `PokemonDetailView`/`Container`); crear `PokemonEncounters`, `PokemonEncounterVersionGroup` (acordeón + revelación `10`/`8`) y `PokemonEncounterRow` privados (todos ≤ 180 LOC).
- [ ] **`05-qa` (`B14-QA-01`):** Gate QA (`docs/audit/22_CYCLE14_ENCOUNTERS_QA.md`) verificando CLI, `0` deps nuevas, `41/41` barrels `.ts`, paridad `454/454` (`0` huérfanas), consolidación offline, smoke tests reales (`#25`, `#129` Magikarp, `#163` Hoothoot, `#6`, `#151`, `#906` + respaldo REST) y matriz manual.

---

## 2. Ciclo 13 — Enciclopedia de Objetos, MTs y Bayas (COMPLETADO Y ARCHIVADO — 2026-12-19)

### ✅ Track 1 — Acceso desde Home, Ruta `/items` y Catálogo `60fps` (COMPLETADO)
- [x] **`01-architect` (`5cd2edb`):** Auditoría en solo lectura de Home, rutas, `src/shared/{api,theme,i18n}` y esquemas PokéAPI; diseño Feature-First de `src/features/items/` en 3 Tracks y creación de `docs/architecture/13_BLUEPRINT.md` (archivado el `2026-12-19`).
- [x] **`04-platform` (`B13-PLAT-01` — `adc053c`):** Añadidas `23` llaves Track 1 (`screens.items`, `home.categories.items`, `items.*`, `items.categories.*`) en los **10 diccionarios JSON** hasta **paridad estricta 371/371** (`23/23` consumidas, `0` deps nuevas).
- [x] **`02-data` (`B13-DATA-01` — `d2d4bde`):** Creados `pokeApiHelpers.ts`, `queryKeys.items` y `src/features/items/{types,services,hooks}` con catálogo único GraphQL `items-catalog-v1` (`2,050` objetos útiles, `68` bayas, `0` ruido, orden natural `TM`/`HM`, búsqueda NFD `0.09–0.26 ms`) + respaldo REST (`isPartial: true`, `68` bayas).
- [x] **`03-ui` (`B13-UI-01` — `755080c`):** Añadidos tokens `categories.items`, `itemCategories` y `berryFlavors` en `colors.ts`; tarjeta ancha en Home; `ItemsCatalog{Container,View}` (`FlatList` `O(1)`), `ItemsCategoryBar`, `ItemCatalogRow` (`expo-image` + fallback vectorial) y barrel raíz `src/features/items/index.ts` (máximo UI `165` LOC).
- [x] **`04-platform` (`B13-PLAT-02` — `8f57021`):** Creada ruta wrapper ligera `app/items/index.tsx` (`17` LOC) conectada a `@/features/items`.
- [x] **`05-qa` (`B13-QA-01` — `4d2d807`, `docs/audit/19_CYCLE13_ITEMS_CATALOG_QA.md`):** Gate QA Track 1 **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas**, **41/41 barrels `.ts` puros**, **371/371 × 10 idiomas**, GraphQL `2,050` ítems × 5 idiomas + búsqueda `< 0.3 ms` + respaldo REST, 100% EN/ES).

### ✅ Track 2 — Detalle Bajo Demanda de Objeto, MT/MO y Portadores (COMPLETADO)
- [x] **`04-platform` (`B13-PLAT-03` — `89aa88c`):** Añadidas `18` llaves (`items.detail.*` y 8 `items.attributes.*`) en los **10 diccionarios JSON** hasta **paridad estricta 389/389** (`18/18` consumidas, `0` duplicación, `0` deps nuevas).
- [x] **`02-data` (`B13-DATA-02` — `fefcd9e`):** Implementados `apiToItemDetail` (`entry.text`, descarte de `"N/A"`, soporte dual `cost`/`prices[]`, `effectText` estricto por idioma, 8 atributos, TM/MO con movimiento localizado, `held_by_pokemon` deduplicado) y hook diferido `useItemDetail` (`item-detail-v1`, 24h, `0` HTTP hasta tocar).
- [x] **`03-ui` (`B13-UI-02` — `1b8afb1`):** Creados `ItemDetailModal` (`90` LOC, scrim hermano Android-safe), `ItemDetailCard` (`162` LOC, cabecera `0 ms`, `maxHeight: 84%`) e `ItemDetailExtras` (`146` LOC, MT/MO + portadores navegables a `/pokemon/[id]`), preservando búsqueda, categoría y scroll al cerrar.
- [x] **`05-qa` (`B13-QA-02` — `docs/audit/20_CYCLE13_ITEM_DETAIL_QA.md`):** Gate QA Track 2 **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas**, **389/389 × 10 idiomas**, **35/35** combinaciones REST PASS con `0` filtraciones EN y `0` `"N/A"`, **41/41 barrels `.ts` puros**, máximo UI `165` LOC, 100% EN/ES).

### ✅ Track 3 — Perfil Enriquecido de Bayas, Enriquecimiento de MTs/MOs y Cierre del Ciclo 13 (COMPLETADO)
- [x] **`01-architect` (`2712aaf`):** Integración del enriquecimiento de MTs/MOs dentro del Track 3 de `docs/architecture/13_BLUEPRINT.md` sin abrir un Track 4 adicional.
- [x] **`04-platform` (`B13-PLAT-04` — `f202442`):** Añadidas las `24` llaves `items.berry.*` (cultivo, 5 `firmnessLevels.*`, 5 `flavors.*`) en los **10 diccionarios JSON** reutilizando `pokedex.types.*` y preservando `items.machineTag` activa hasta **paridad estricta 413/413** (`0` huérfanas, `0` deps nuevas).
- [x] **`02-data` (`B13-DATA-03` — `cf498f5`):** Hidratación paralela `/berry/{id}` (`item-detail-v2`, `0` llamadas a `/berry/` en objetos normales, `6/6` bayas verificadas + caso `0` sabores) y enriquecimiento de las `338/338` MTs/MOs en un único POST GraphQL (`items-catalog-v2`, `código · movimiento`, coherencia `100%` lista ↔ detalle, búsqueda en `0.15–0.30 ms` y `22/22` discos coloreados CDN en `200 OK`).
- [x] **`03-ui` (`B13-UI-03` — `2baf271`):** Creada `BerryProfileSection` (`152` LOC — grilla cultivo `2×2`, Don Natural con `TypeBadge` y 5 sabores sin ruido en ceros), eliminado el badge `TM/HM` duplicado en `ItemCatalogRow` (`141` LOC) mostrando `TypeBadge` (con `items.machineTag` como respaldo) e integrado en `ItemDetailCard` (`166` LOC) con `preserveMachineHeader`.
- [x] **`05-qa` (`B13-QA-03` — `c2a433e`, `docs/audit/21_CYCLE13_BERRIES_PROFILE_QA.md`):** Gate QA Final **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas** en todo el Ciclo 13, **413/413 × 10 idiomas**, **41/41 barrels `.ts` puros**, AST `73/73` `.tsx` en `211` archivos, máximo UI `166` LOC, `6/6` bayas + `338/338` MTs + `22/22` discos CDN `200 OK`, 100% EN/ES).
- [x] **Validación manual confirmada por el usuario (2026-12-19):** Confirmados los 3 Tracks del Ciclo 13 (Home equilibrado, `/items` a `60fps`, búsqueda instantánea por objeto y por movimiento, discos coloreados de MTs/MOs sin badge duplicado, *Item Detail Card* con portadores navegables, *Berry Profile* visual y cero regresiones en Ciclos 9–12).

---

## 3. Historial Consolidado de Gates QA Aprobados

| Ciclo / Track | Resumen de Entregables | Reporte QA | Dictamen |
|---|---|---|---|
| **Ciclo 1 — Fase 0** | `DATA-01`, `DATA-02` (`5f491e2`), `UI-01`, `QA-BL-01/02`, `PLAT-01` (`src/shared/` + i18n) | `docs/audit/01_PHASE0_QA.md` | 🟢 APROBADO (`cca6b1c`) |
| **Ciclo 1 — Fase 1** | `DATA-03`, `DATA-04` (`5823ff9`), `UI-02`–`UI-04` (`92c0859`) (`pokedex` + `pokemon-detail`) | `docs/audit/02_PHASE1_QA.md` | 🟢 APROBADO (`7ce0b21`) |
| **Ciclo 1 — Fase 2** | `DATA-05`, `DATA-06` (`ad0e4eb`), `UI-05`, `UI-06` (`a32327d`, `cac05ca`) (`favorites`, `top-tier`, `news`, `home`, `legal`) | `docs/audit/03_PHASE2_QA.md` | 🟢 APROBADO (`9205e11`) |
| **Ciclo 1 — Fase 3 (Release Gate)** | `PLAT-02`–`PLAT-04` (`f3d904f`), `UI-07`, `UI-08` (`be4d3bc`), `DATA-07` (`d81d68b`) (rutas `app/`, i18n total y limpieza de 53 archivos legacy) | `docs/audit/04_PHASE3_FINAL_QA.md` | 🟢 **APROBADO — APTO PARA RELEASE** |
| **Ciclo 2 — Track 1** | `B2-DATA-01` (`9fd40bb`), `B2-PLAT-01` (`0afc95a`), `B2-UI-01/02` (`c89ca18`) (Search Overlay Modal + validación Android) | `docs/audit/05_CYCLE2_SEARCH_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 2 — Track 2** | `B2-UI-03/04` (`678e4f8`) (`EmptyState` inline + altura dinámica responsiva al teclado + confirmación visual Android) | `docs/audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 3 — Track 1** | `B3-PLAT-01` (`5ae16fb`), `B3-DATA-01` (`bc9422d`), `B3-UI-01` (`824efe8`) (Noticias RSS y fechas dinámicas + validación Android ES/PT/FR) | `docs/audit/07_CYCLE3_LOCALIZED_NEWS_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 4 — Track 1** | `B4-PLAT-01` (`4fb7afd`), `B4-DATA-01` (`f3e8eab`), `B4-UI-01` (`287276f`) (Top Tier GraphQL `v1beta2` + fallback REST + `FlatList` `O(1)` + validación Android) | `docs/audit/08_CYCLE4_TOP_TIER_PERF_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 5 — Track 1** | `B5-DATA-01` (`eda4699`), `B5-PLAT-01` (`dd3d7e6`), `B5-DATA-02` (`6e566e9`), `B5-UI-01` (`b44fe6e`), hotfix `4149ae5` (Favoritos v2 agrupados + borrado en card + validación Android) | `docs/audit/09_CYCLE5_FAVORITES_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 6 — Track 1** | `B6-ARCH-01` (`44c768e`), `B6-DATA-01` (`18310a2`), `B6-PLAT-01` (`465b4db`), `B6-UI-01/02` (`1c54fd3`, `de51e85`) (Quick Preview Long Press + sprite clásico + Cry + validación Android) | `docs/audit/10_CYCLE6_QUICK_PREVIEW_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 7 — Track 1** | `B7-DATA-01` (`654d0c1`), `B7-PLAT-01` (`2c38c31`), `B7-DATA-02` (`917e3cf`), `B7-UI-01` (`ff62253`) (i18n total EN/ES/PT + selector persistido + News sync + PokéAPI `About`/`Moves` GraphQL + validación Android) | `docs/audit/11_CYCLE7_I18N_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 8 — Track 1** | `B8-DATA-01` (`52e9cea`), `B8-DATA-02` (`8dbbb9a`), `B8-PLAT-01/02` (`5e9b37e`, `5d750ba`), `B8-UI-01` (`b360577`) (Paridad 10 idiomas PokéAPI + `species.names` + News 10 idiomas + modal scrollable 11 opciones + validación Android) | `docs/audit/12_CYCLE8_10_LANG_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 9 — Track 1** | `B9-DATA-01` (`0b7baa7`), `B9-PLAT-01` (`9d44a06`), `B9-UI-01` (`303f563`) (Galería circular de sprites `O(1)` con swipe en Quick Preview + paridad 219×10 + validación Android) | `docs/audit/13_CYCLE9_SPRITE_GALLERY_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 10 — Track 1** | `B10-DATA-01` (`140e87b`), `B10-PLAT-01` (`f8eb32e`), `B10-UI-01` (`fae2e8f`, fix Android `1ea1dfa`) (Galería circular en hero de Detalle animado + Normal/Shiny + swipe sin flechas/nombres + convivencia parallax + validación Android) | `docs/audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 11 — Track 1** | `B11-DATA-01` (`289f8c4`), `B11-PLAT-01` (`3fb2f2b`), `B11-UI-01` (`0abc6c3`, rediseño UX filtros `2f48b6c`) (Filas enriquecidas GraphQL + filtros sin conflicto + revelación `25` en `25` + validación manual) | `docs/audit/15_CYCLE11_MOVES_LIST_QA.md` | 🟢 **APROBADO Y VALIDADO** |
| **Ciclo 11 — Track 2** | `B11-DATA-02` (`b16bd29`), `B11-PLAT-02` (`7b6b5d7`), `B11-UI-02` (`9420526`) (*Move Detail Card* diferida + cabecera/4 stats 0 ms + paridad 295/295 × 10 idiomas + validación manual) | `docs/audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md` | 🟢 **APROBADO Y VALIDADO** |
| **Ciclo 12 — Track 1** | `B12-DATA-01` (`d7184c9`), `B12-PLAT-01` (`aed43ed`), `B12-UI-01` (`6eeb788`) (Matriz defensiva `18×18` validada `324/324` con `0` `/type/` + Identidad/Crianza/Entrenamiento + `detail-v7` + validación manual) | `docs/audit/17_CYCLE12_DEFENSES_BREEDING_QA.md` | 🟢 **APROBADO Y VALIDADO** |
| **Ciclo 12 — Track 2** | `B12-DATA-02` (`5bf4940`), `B12-PLAT-02` (`bdd0746`), `B12-UI-02` (`b7834e6`) (GraphQL `ability-names-v1` `375` habilidades + *Ability Detail Card* diferida + paridad `348/348` × 10 idiomas + validación manual) | `docs/audit/18_CYCLE12_ABILITIES_QA.md` | 🟢 **APROBADO Y VALIDADO** |
| **Ciclo 13 — Track 1** | `B13-DATA-01` (`d2d4bde`), `B13-PLAT-01/02` (`adc053c`, `8f57021`), `B13-UI-01` (`755080c`) (Home ancho completo + `/items` + catálogo GraphQL `2,050` ítems/`68` bayas + búsqueda `< 0.3 ms` + `FlatList` `O(1)` + validación manual) | `docs/audit/19_CYCLE13_ITEMS_CATALOG_QA.md` | 🟢 **APROBADO Y VALIDADO** (`4d2d807`) |
| **Ciclo 13 — Track 2** | `B13-DATA-02` (`fefcd9e`), `B13-PLAT-03` (`89aa88c`), `B13-UI-02` (`1b8afb1`) (*Item Detail Card* diferida + MT/MO + portadores navegables + paridad `389/389` × 10 idiomas + validación manual) | `docs/audit/20_CYCLE13_ITEM_DETAIL_QA.md` | 🟢 **APROBADO Y VALIDADO** |
| **Ciclo 13 — Track 3** | `B13-DATA-03` (`cf498f5`), `B13-PLAT-04` (`f202442`), `B13-UI-03` (`2baf271`) (Perfil de Bayas `/berry/{id}` + `338/338` MTs/MOs `items-catalog-v2` + `22/22` discos CDN + paridad `413/413` × 10 idiomas + validación manual) | `docs/audit/21_CYCLE13_BERRIES_PROFILE_QA.md` | 🟢 **APROBADO Y VALIDADO** (`c2a433e`) |

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `13_BLUEPRINT.md` (Ciclo 13).
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (8 features: `favorites`, `home`, `items`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 10 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` dependencias npm nuevas, `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` deep imports, **41/41 barrels `.ts` puros**, `expo-image` exclusivo, **413/413 llaves × 10 idiomas** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
