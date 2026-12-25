# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-25
- **Estado actual:** 🚀 **Ciclo 19 INICIADO — Tracks 1 y 2 planificados** (`docs/architecture/19_BLUEPRINT.md`) | Soporte Completo de Tema Claro y Tema Oscuro (Sistema + Control Manual)
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) · ✅ **Ciclo 7** (`07`) · ✅ **Ciclo 8** (`08`) · ✅ **Ciclo 9** (`09`) · ✅ **Ciclo 10** (`10`) · ✅ **Ciclo 11** (`11`) · ✅ **Ciclo 12** (`12`) · ✅ **Ciclo 13** (`13`) · ✅ **Ciclo 14** (`14`) · ✅ **Ciclo 15** (`15`) · ✅ **Ciclo 16** (`16`) · ✅ **Ciclo 17** (`17`) · ✅ **Ciclo 18** (`18`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 637/637 llaves × 10 idiomas | 51/51 barrels `.ts` puros | 0 dependencias npm nuevas

---

## 1. Ciclo 19 — Soporte Completo de Tema Claro y Tema Oscuro (EN CURSO)

### 🚀 Track 1 — Motor de Tema Reactivo, Zero White Flash, Selector Home y Core (`docs/architecture/19_BLUEPRINT.md`)
- [x] **`01-architect`:** Auditoría forense en solo lectura (`0` colores hardcodeados, `lightColors`/`darkColors` con paridad, `76` `StyleSheet.create` estáticos, `134` referencias a `colors`, `app.json` en `"light"`, `10` `<TextInput>` sin `keyboardAppearance`); diseño de motor reactivo `WeakMap` `O(1)` en 2 Tracks y creación de **`docs/architecture/19_BLUEPRINT.md`** con prefijos únicos `B19-`.
- [ ] **`02-data` (`B19-DATA-01`):** Crear `src/shared/types/theme.types.ts` (`ThemePreference`, `ResolvedTheme`, `resolveEffectiveTheme`) y `src/shared/store/useThemeStore.ts` (Zustand v5 + `AsyncStorage` con fallback seguro a `'system'`, `0` RN/Expo).
- [ ] **`04-platform` (`B19-PLAT-01`):** Añadir `7` llaves (`theme.*`) con paridad estricta **644/644** en los **10 diccionarios JSON** (`0` deps nuevas).
- [ ] **`03-ui` (`B19-UI-01`):** Refinar `darkColors` (`textSubtle` AA, `heroBackground`, `spriteBackdrop`, `cardBorder`) + `createShadows`; crear `AppThemeProvider`/`useTheme`/`useThemedStyles` (`WeakMap` `O(1)`); añadir botón + `ThemeSelectorModal` en cabecera de Home y migrar `shared/components`, `home`, `news`, `pokedex` y `legal` (todos ≤ 180 LOC).
- [ ] **`04-platform` (`B19-PLAT-02`):** Cambiar `app.json` a `"userInterfaceStyle": "automatic"` y conectar `AppThemeProvider` + React Navigation `ThemeProvider` + `StatusBar` dinámico + arranque monotónico en `app/_layout.tsx` (Zero White Flash).
- [ ] **`05-qa` (`B19-QA-01`):** Gate QA Track 1 (`docs/audit/30_CYCLE19_THEME_CORE_QA.md`) validando CLI, `0` deps nuevas, persistencia/corrupción, resolución SO vs override, `644/644 × 10` y migración base.

### ⏳ Track 2 — Migración Total y Pulido Oscuro de los 6 Features Restantes (`docs/architecture/19_BLUEPRINT.md`)
- [ ] **`03-ui` (`B19-UI-02`):** Migrar a `useTheme`/`useThemedStyles` los `52` StyleSheets restantes (`pokemon-detail`, `stats-judge`, `compare`, `items`, `favorites`, `top-tier`) con `spriteBackdrop`, `cardBorder` y `keyboardAppearance` en los `10/10` `<TextInput>` (todos ≤ 180 LOC).
- [ ] **`05-qa` (`B19-QA-02`):** Gate QA Final (`docs/audit/31_CYCLE19_DARK_MODE_FULL_QA.md`) certificando **`0 / 76` StyleSheets estáticos**, `10/10` `<TextInput>` adaptados, `51/51` barrels `.ts` puros, `644/644 × 10` y validación manual integral sin destellos ni regresiones.

---

## 2. Ciclo 18 — IV Check (Evaluador de IVs y Juez de Estadísticas) (COMPLETADO Y ARCHIVADO — 2026-12-25)

### ✅ Track 1 — Juez Rápido (`0 ms`, `0` HTTP), Accesos Home/Detalle, Veredicto y Guía Clásica (COMPLETADO)
- [x] **`01-architect` (`326e609`):** Auditoría y creación de `docs/architecture/18_BLUEPRINT.md` (`src/features/stats-judge/`, **10 features**, **12 rutas**, **51 barrels `.ts` puros**).
- [x] **`04-platform` (`B18-PLAT-01` — `a179732`):** `60` llaves Track 1 con terminología oficial en los **10 idiomas** (`590/590`, `0` huérfanas, `0` deps nuevas).
- [x] **`02-data` (`B18-DATA-01` — `c9c350a`):** Motor determinista `statsJudge.engine.ts`, presets y `useStatsJudge` (`0` HTTP, `0` RN/Expo).
- [x] **`03-ui` (`B18-UI-01` — `ff6a16f`):** Tokens `statsJudge`, accesos Home/Detalle (`0` imports de `stats-judge`), UI Juez Rápido, `ClassicJudgeGuideModal` y barrels `.ts` puros.
- [x] **`04-platform` (`B18-PLAT-02` — `ec43755`):** Ruta wrapper `app/stats-judge/index.tsx` (`17` LOC ≤ 20).
- [x] **`05-qa` (`B18-QA-01` — `docs/audit/27_CYCLE18_STATS_JUDGE_CORE_QA.md`):** Gate QA Track 1 **APROBADO** (`0` TS, `18/18` `expo-doctor`, `51/51` barrels, `590/590 × 10`, `9/9 PASS` offline).

### ✅ Track 2 — Modo "Desde Stats Reales" (25 Naturalezas + Inverso Entero + Shedinja) (COMPLETADO)
- [x] **`04-platform` (`B18-PLAT-03` — `e72130c`):** `42` llaves (`25` Naturalezas únicas + `17` calculadora) en los **10 idiomas** (`632/632`, `0` huérfanas, `0` deps nuevas).
- [x] **`02-data` (`B18-DATA-02` — `03dbfaa`):** `25` Naturalezas estáticas, aritmética entera exacta `ivReverseCalculator.ts` (Shedinja `#292` e imposibles) y `useIvReverseCalculator` con reúso `detail-v7`/`compare` a `0 ms`.
- [x] **`03-ui` (`B18-UI-02` — `42e4c5c`):** Switch de modo, `IvReverseCalculatorSection`, `IvReverseStatInputsCard`, `NaturePickerModal` y `JudgePokemonPickerModal` (todos ≤ `161` LOC).
- [x] **`05-qa` (`B18-QA-02` — `docs/audit/28_CYCLE18_STATS_JUDGE_CALC_QA.md`):** Gate QA Track 2 **APROBADO** (`0` TS, `18/18` `expo-doctor`, `632/632 × 10`, `17/17 PASS`, `0` deps nuevas).

### ✅ Track 3 — Rediseño UX y Ergonomía (`IV Check` · Flujo Instantáneo Sin Fricción) (COMPLETADO)
- [x] **`01-architect` (`ef0ca11`):** Auditoría en solo lectura de la fricción UX detectada en emulador y ampliación/archivo de `docs/architecture/18_BLUEPRINT.md` con **Track 3**: rebranding a **`IV Check`**, inversión de prioridad (**Desde Stats** 1.ª pestaña por defecto), prellenado válido a `0 ms` (`#25` Pikachu inicial desde Home), steppers `-`/`+` con pulsación continua, rango discreto y eliminación de errores rojos prematuros (`2026-12-25`).
- [x] **`04-platform` (`B18-PLAT-04` — `831ba22`):** Rebranding unificado a **`IV Check`** en los 10 idiomas (Home, Detalle, título y subtítulo) y `5` llaves de rangos/steppers hasta **paridad estricta 637/637** (`107/107` llaves del Ciclo 18 consumidas, `0` huérfanas, `0` deps nuevas).
- [x] **`02-data` (`B18-DATA-03` — `975ee39`):** Exportado `#25` Pikachu por defecto + `computeStatBoundsMap`, `buildDefaultObservedStats`, `adaptObservedStatsToConfig` y `stepObservedStatValue` en `ivReverseCalculator.ts`; `useIvReverseCalculator` prellena y adapta automáticamente las 6 stats (`0` errores rojos al cambiar Pokémon/Nivel/Naturaleza/EVs).
- [x] **`03-ui` (`B18-UI-03` — `499f231`):** **Desde Stats** como 1.ª pestaña por defecto; creado `usePressAndHoldStepper` privado (`72` LOC, limpieza garantizada de timers, `0` deps nuevas); controles `-`/`+` acotados con rango discreto `min–max` y borrador local con validación diferida `onEndEditing` en `IvReverseStatInputsCard` (`171` LOC) y Nivel (todos ≤ 180 LOC, `51/51` barrels `.ts` puros).
- [x] **`05-qa` (`B18-QA-03` — `docs/audit/29_CYCLE18_IV_CHECK_UX_QA.md`):** Gate QA Final **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas** en los 3 Tracks, **637/637 × 10 idiomas**, **51/51 barrels `.ts` puros**, AST `101` `.tsx` en `297` archivos, suite Node `22/22 PASS` con `0` HTTP y cero regresiones).
- [x] **Validación manual confirmada por el usuario en emulador (2026-12-25).**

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
| **Ciclo 14 — Track 1** | `B14-DATA-01` (`87ae5c5`), `B14-PLAT-01` (`2185ad3`), `B14-UI-01` (`fa15bf9`) (4.ª pestaña diferida de Encuentros por Edición + GraphQL/REST `100%` paridad + consolidación + paridad `454/454` × 10 idiomas + validación manual) | `docs/audit/22_CYCLE14_ENCOUNTERS_QA.md` | 🟢 **APROBADO Y VALIDADO** (`219d7f9`) |
| **Ciclo 15 — Track 1** | `B15-DATA-01` (`344b97a`), `B15-PLAT-01/02` (`7a65dbb`, `b81dc93`), `B15-UI-01` (`07d2931`) (Home `3×2` + `/compare` + matriz `18×18` compartida + `useCompareStore` `2–5` + `useQueries` aislado + Veredicto/Stats con empates + `490/490` × 10 idiomas + validación manual) | `docs/audit/23_CYCLE15_COMPARE_CORE_QA.md` | 🟢 **APROBADO Y VALIDADO** (`434460f`) |
| **Ciclo 15 — Track 2** | `B15-DATA-02` (`88dc134`), `B15-PLAT-03` (`8fc9791`), `B15-UI-02` (`db4bb17`) (Perfil Defensivo + Ventaja Directa STAB `0 ms` + Identidad/Habilidades localizadas + viaje `/compare ↔ /pokemon/[id]` + `508/508` × 10 idiomas + validación manual) | `docs/audit/24_CYCLE15_COMPARE_TACTICAL_QA.md` | 🟢 **APROBADO Y VALIDADO** (`5559331`) |
| **Ciclo 16 — Track 1** | `B16-DATA-01` (`252b9e8`), `B16-PLAT-01` (`a45ed76`), `B16-UI-01` (`eecb4e3`) (Acciones rápidas Favorito + Comparativa `1–5` en el buscador desplegable + `useCompareStore` en `shared/store` + `0` red + pie *Comparar (N)* + insignia Home + `517/517` × 10 idiomas + validación manual) | `docs/audit/25_CYCLE16_SEARCH_QUICK_ACTIONS_QA.md` | 🟢 **APROBADO Y VALIDADO** |
| **Ciclo 17 — Track 1** | `B17-DATA-01` (`0a094b5`, `c20eee5`), `B17-PLAT-01` (`46bb7cd`), `B17-UI-01` (`aab20a3`) (Filtrado por 8 temas + `Todos` en `/news` + clasificador multilingüe `newsClassifier.ts` + `articles-v2` + auto-scroll + pull-to-refresh + `530/530` × 10 idiomas + 306 artículos RSS en vivo) | `docs/audit/26_CYCLE17_NEWS_TOPIC_FILTERS_QA.md` | 🟢 **APROBADO Y VALIDADO** |
| **Ciclo 18 — Track 1** | `B18-DATA-01` (`c9c350a`), `B18-PLAT-01/02` (`a179732`, `ec43755`), `B18-UI-01` (`ff6a16f`) (Feature `stats-judge` + `/stats-judge` + accesos Home/Detalle + Juez Rápido `0` HTTP + Chapas + Guía Clásica + `590/590` × 10 idiomas) | `docs/audit/27_CYCLE18_STATS_JUDGE_CORE_QA.md` | 🟢 **APROBADO Y VALIDADO** (`d08150f`) |
| **Ciclo 18 — Track 2** | `B18-DATA-02` (`03dbfaa`), `B18-PLAT-03` (`e72130c`), `B18-UI-02` (`42e4c5c`) (Modo *Desde Stats* + 25 Naturalezas × 10 idiomas + inverso entero exacto + Shedinja `#292` + reúso caché `detail-v7` + `632/632` × 10 idiomas) | `docs/audit/28_CYCLE18_STATS_JUDGE_CALC_QA.md` | 🟢 **APROBADO Y VALIDADO** (`62ece48`) |
| **Ciclo 18 — Track 3** | `B18-DATA-03` (`975ee39`), `B18-PLAT-04` (`831ba22`), `B18-UI-03` (`499f231`) (Rebranding **`IV Check`** + *Desde Stats* 1.ª pestaña por defecto + `#25` Pikachu a `0 ms` + steppers `-`/`+` con pulsación continua + validación diferida + `637/637` × 10 idiomas + validación manual) | `docs/audit/29_CYCLE18_IV_CHECK_UX_QA.md` | 🟢 **APROBADO Y VALIDADO** |

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `18_BLUEPRINT.md` (Ciclo 18).
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (**10 features**: `compare`, `favorites`, `home`, `items`, `legal`, `news`, `pokedex`, `pokemon-detail`, `stats-judge`, `top-tier`) y `app/` (`_layout.tsx` + **12 rutas wrapper ligeras**).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` dependencias npm nuevas, `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` deep imports, **51/51 barrels `.ts` puros**, DAG de features acíclico (`0` ciclos), `expo-image` exclusivo, **637/637 llaves × 10 idiomas** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
