# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-22
- **Estado actual:** 🚀 **Ciclo 15 INICIADO — Tracks 1 y 2 planificados** (`docs/architecture/15_BLUEPRINT.md`) | Comparativa de Pokémon (2 a 5 Pokémon · `src/features/compare/`)
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) · ✅ **Ciclo 7** (`07`) · ✅ **Ciclo 8** (`08`) · ✅ **Ciclo 9** (`09`) · ✅ **Ciclo 10** (`10`) · ✅ **Ciclo 11** (`11`) · ✅ **Ciclo 12** (`12`) · ✅ **Ciclo 13** (`13`) · ✅ **Ciclo 14** (`14`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 454/454 llaves × 10 idiomas | 41/41 barrels `.ts` puros | 0 dependencias npm nuevas

---

## 1. Ciclo 15 — Comparativa de Pokémon (2 a 5 Pokémon) (EN CURSO)

### 🚀 Track 1 — Home `3×2`, Ruta `/compare`, Selección (2–5), Veredicto y Stats (`docs/architecture/15_BLUEPRINT.md`)
- [x] **`01-architect`:** Auditoría en solo lectura de Home (`3×2` simétrico sin altura extra), `usePokemonSearch`, `STATIC_TYPE_DEFENSE_CHART`, `detail-v7` y `colors.ts`; diseño Feature-First de `src/features/compare/` (meta 9 features y 46 barrels `.ts` puros) en 2 Tracks con `useQueries` aislado por slot y creación de **`docs/architecture/15_BLUEPRINT.md`** con prefijos únicos `B15-`.
- [ ] **`02-data` (`B15-DATA-01`):** Promover la matriz `18×18` a `src/shared/api/pokemonTypeChart.ts`, añadir `queryKeys.compare`, crear `useCompareStore` (2–5 slots antiduplicados), `useComparePokemon` (`useQueries` aislado con 1 POST GraphQL mínimo + hidratación `detail-v7` + respaldo REST) y motor de Veredicto/Stats con empates (`0` imports RN/Expo).
- [ ] **`04-platform` (`B15-PLAT-01`):** Añadir llaves Track 1 (`screens.compare`, `home.categories.compare`, `compare.{slots,empty,picker,states,verdict,stats}.*`) con paridad estricta en los **10 diccionarios JSON** (`0` deps nuevas).
- [ ] **`03-ui` (`B15-UI-01`):** Añadir tokens `categories.compare` (`#5B6BE1`) y `compare.*` en `colors.ts`; reorganizar Home en `3×2`; construir `CompareContainer`, `CompareView`, `CompareSlotBar` fijo, `ComparePickerModal` (reutilizando `usePokemonSearch`), `CompareVerdictCard`, `CompareStatsSection` y ensamblar `src/features/compare/index.ts` (todos ≤ 180 LOC).
- [ ] **`04-platform` (`B15-PLAT-02`):** Crear ruta wrapper ligera `app/compare/index.tsx` (≤ 20 LOC) conectada a `CompareContainer` desde `@/features/compare`.
- [ ] **`05-qa` (`B15-QA-01`):** Gate QA Track 1 (`docs/audit/23_CYCLE15_COMPARE_CORE_QA.md`) verificando CLI, `0` deps nuevas, `46/46` barrels `.ts`, paridad 10 idiomas, no-regresión de `pokemonTypeChart`, smoke tests reales y matriz manual.

### ⏳ Track 2 — Perfil Defensivo, Ventaja Directa STAB, Identidad/Habilidades y Ficha (`docs/architecture/15_BLUEPRINT.md`)
- [ ] **`02-data` (`B15-DATA-02`):** Implementar `buildCompareDefensiveProfiles` y `buildCompareHeadToHeadSummary` (STAB directo 1v1 y 3–5 Pokémon a `0 ms`) en `compare.engine.ts` y exponerlos en `useComparePokemon`.
- [ ] **`04-platform` (`B15-PLAT-03`):** Añadir `compare.{defenses,matchups,identity}.*` en los **10 diccionarios JSON** reutilizando tipos, multiplicadores y unidades sin duplicación.
- [ ] **`03-ui` (`B15-UI-02`):** Crear `CompareDefensesSection` (contadores `4×`/`2×`/`½×·¼×`/`0×` + desplegable), `CompareHeadToHeadSection` (1v1 / resumen supereficaz) y `CompareIdentitySection` (tipos, habilidades normal vs oculta, `genus`, medidas y enlace a `/pokemon/[id]` conservando el store), todos ≤ 180 LOC.
- [ ] **`05-qa` (`B15-QA-02`):** Gate QA Final (`docs/audit/24_CYCLE15_COMPARE_TACTICAL_QA.md`) verificando cálculos defensivos/STAB, paridad 10 idiomas, `46/46` barrels `.ts` y validación manual integral sin regresiones.

---

## 2. Ciclo 14 — "Dónde capturarlo" (Encuentros por Edición en `/pokemon/[id]`) (COMPLETADO Y ARCHIVADO — 2026-12-20)

### ✅ Track 1 — 4.ª Pestaña Diferida de Encuentros, Consolidación y Acordeones por Edición (COMPLETADO)
- [x] **`01-architect` (`92996e1`):** Auditoría en solo lectura de `PokemonDetailTabs`, `PokemonDetailTabContent`, `PokemonDetailView`, `PokemonDetailContainer`, `PokemonMoves`, `pokeApiHelpers` y esquemas PokéAPI GraphQL `v1beta2`/REST; diseño de 4.ª pestaña diferida (`0` impacto en carga inicial), estrategia híbrida 1 POST GraphQL + respaldo REST, consolidación determinista de slots y creación de `docs/architecture/14_BLUEPRINT.md` (archivado el `2026-12-20`).
- [x] **`04-platform` (`B14-PLAT-01` — `2185ad3`):** Añadidas `41` llaves (`pokemonDetail.tabs.encounters` con `3–8` chars para `360dp` y `pokemonDetail.encounters.*`: UI, `16` métodos canónicos y `11` condiciones activas) en los **10 diccionarios JSON** hasta **paridad estricta 454/454** (`41/41` consumidas, `0` huérfanas, `0` deps nuevas).
- [x] **`02-data` (`B14-DATA-01` — `87ae5c5`):** Creados `pokemonEncounters.adapter.ts`, `pokemonEncounters.service.ts` (1 POST GraphQL `v1beta2` + respaldo automático REST `/pokemon/{id}/encounters` con paridad `100%`, consolidación determinista y filtro de centinelas negativos) y hook diferido `usePokemonEncounters` (`encounters-v1`, 24h, `0` llamadas desde `usePokemonDetail`, `0` imports RN/Expo).
- [x] **`03-ui` (`B14-UI-01` — `fa15bf9`):** Añadido `encounterChance` en `colors.ts`; habilitada 4.ª pestaña `'encounters'` en `PokemonDetailTabs` (`123` LOC) y `PokemonDetailTabContent` (`150` LOC) con `0` líneas tocadas en `PokemonDetailView`/`Container`/`QuickPreview`; creados `PokemonEncounters` (`164` LOC), `PokemonEncounterVersionGroup` (`132` LOC, acordeón + revelación `10`/`8`) y `PokemonEncounterRow` (`138` LOC) privados (`0` `FlatList`/`ScrollView horizontal` anidados).
- [x] **`05-qa` (`B14-QA-01` — `docs/audit/22_CYCLE14_ENCOUNTERS_QA.md`):** Gate QA **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas** desde `v2.0.0`, **454/454 × 10 idiomas**, **41/41 barrels `.ts` puros**, AST `76/76` `.tsx` en `220` archivos, máximo UI `164` LOC, `#25` Pikachu `244 → 200` con `100%` paridad REST, estrés `#129` Magikarp `4,400 → 2,468` en `218 ms`, condiciones activas `#163`/`#19` sin centinelas y vacíos `#906`/`#10034`, 100% EN/ES).
- [x] **Validación manual confirmada por el usuario en emulador (2026-12-20):** Funcionamiento fluido verificado en la 4.ª pestaña de encuentros (impacto cero en arranque, consolidación clara, acordeones en especies masivas, estados vacío/error y cero regresiones en Ciclos 9–13).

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
| **Ciclo 14 — Track 1** | `B14-DATA-01` (`87ae5c5`), `B14-PLAT-01` (`2185ad3`), `B14-UI-01` (`fa15bf9`) (4.ª pestaña diferida de Encuentros por Edición + GraphQL/REST `100%` paridad + consolidación + paridad `454/454` × 10 idiomas + validación manual) | `docs/audit/22_CYCLE14_ENCOUNTERS_QA.md` | 🟢 **APROBADO Y VALIDADO** |

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `14_BLUEPRINT.md` (Ciclo 14).
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (8 features: `favorites`, `home`, `items`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 10 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` dependencias npm nuevas, `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` deep imports, **41/41 barrels `.ts` puros**, `expo-image` exclusivo, **454/454 llaves × 10 idiomas** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
