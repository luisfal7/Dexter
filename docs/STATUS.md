# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-19
- **Estado actual:** 🚀 **Ciclo 12 INICIADO — Track 1 y Track 2 planificados** (`docs/architecture/12_BLUEPRINT.md`) | Detalle del Pokémon v2: Defensas de Tipo, Habilidades Interactivas y Entrenamiento/Crianza
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) · ✅ **Ciclo 7** (`07`) · ✅ **Ciclo 8** (`08`) · ✅ **Ciclo 9** (`09`) · ✅ **Ciclo 10** (`10`) · ✅ **Ciclo 11** (`11`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 295/295 llaves × 10 idiomas | 36/36 barrels `.ts` puros

---

## 1. Ciclo 12 — Detalle del Pokémon v2: Defensas de Tipo, Habilidades Interactivas y Entrenamiento/Crianza (EN CURSO)

### 🚀 Track 1 — Defensas de Tipo Instantáneas (`0 ms`), Identidad de Especie, Entrenamiento y Crianza (`docs/architecture/12_BLUEPRINT.md`)
- [x] **`01-architect`:** Auditoría en solo lectura de `PokemonAbout`, `PokemonStats`, `PokemonTypeMatchups`, `PokemonDetailTabContent`, `usePokemonTypeMatchups`, `usePokemonDetail`, `pokemonDetail.{dto,types,adapter,service}` y `colors.ts`; diseño en 2 Tracks con matriz estática `18×18` (`0` llamadas HTTP a `/type/{name}`), reequilibrio de pestañas *About*/*Stats*, único bump `detail-v7` y creación de **`docs/architecture/12_BLUEPRINT.md`** con prefijos únicos `B12-`.
- [ ] **`02-data` (`B12-DATA-01`):** Implementar `STATIC_TYPE_DEFENSE_CHART` + `calculateStaticTypeMatchups` (reemplazando red en `usePokemonTypeMatchups`), extraer `genus`, `specialKind`, `training`, `breeding` y `abilities[]` desde `/pokemon/{id}` y `/pokemon-species/{speciesId}` y elevar caché a `detail-v7` (`0` requests nuevos, `0` imports RN/Expo).
- [ ] **`04-platform` (`B12-PLAT-01`):** Actualizar `pokemonDetail.matchups` (sin `1x Normal`) y añadir `pokemonDetail.about.special.*`, `pokemonDetail.training.*` (6 ritmos de crecimiento) y `pokemonDetail.breeding.*` (15 grupos huevo) con paridad estricta en los **10 diccionarios JSON** (`0` deps nuevas).
- [ ] **`03-ui` (`B12-UI-01`):** Añadir tokens semánticos (`matchupBadges`, `gender`, `specialBadges`, `abilityHidden`) en `src/shared/theme/colors.ts`; rediseñar `PokemonTypeMatchups` (en *Stats*, sin `1×`, contraste extremo `4×`/`¼×`/`0×`), enriquecer `PokemonAbout` (`genus` + distintivo) y crear `PokemonBreeding` (en *About*) y `PokemonTraining` (en *Stats*), todos privados ≤ 180 LOC.
- [ ] **`05-qa` (`B12-QA-01`):** Gate QA Track 1 (`docs/audit/17_CYCLE12_DEFENSES_BREEDING_QA.md`) verificando CLI, `0` deps nuevas, paridad 10 idiomas (`0` huérfanas), verificación en vivo de las `324/324` celdas defensivas contra `/api/v2/type/{name}`, casos de borde REST y matriz manual.

### ⏳ Track 2 — Habilidades Interactivas y Tarjeta Detallada (*Ability Detail Card*) (`docs/architecture/12_BLUEPRINT.md`)
- [ ] **`02-data` (`B12-DATA-02`):** Añadir catálogo GraphQL `ability-names-v1` (1 POST ~5 KB/24h, `includeAbilityNames?: boolean`), `apiToPokemonAbilityDetail` (descripción más reciente + `effectText` coherente por idioma + debut) y hook diferido `useAbilityDetail` (`GET /ability/{slug}`, 24h bajo demanda).
- [ ] **`04-platform` (`B12-PLAT-02`):** Añadir `pokemonDetail.abilities.*` en los **10 diccionarios JSON** reutilizando generaciones y etiquetas comunes (`0` duplicación, `0` deps nuevas).
- [ ] **`03-ui` (`B12-UI-02`):** Crear `PokemonAbilities` (en *About*, Normal vs Oculta + autocierre por `pokemonId`), `AbilityDetailCard` (cabecera 0 ms + carga/reintento + debut + efecto coherente) y `AbilityDetailModal` (scrim hermano Android), y pasar `includeAbilityNames: false` en `PokemonQuickPreviewModal` (todos ≤ 180 LOC).
- [ ] **`05-qa` (`B12-QA-02`):** Gate QA Track 2 y Cierre (`docs/audit/18_CYCLE12_ABILITIES_QA.md`) verificando paridad 10 idiomas, smoke tests reales GraphQL + 9 habilidades REST × 5 idiomas y validación manual integral sin regresiones.

---

## 2. Ciclo 11 — Pestaña de Movimientos Enriquecida, Filtros y Card Detallada por Ataque (COMPLETADO Y ARCHIVADO — 2026-12-18)

### ✅ Track 1 — Filas Enriquecidas, Filtros Rápidos y Revelación Progresiva (COMPLETADO)
- [x] **`01-architect` (`de9535b`):** Auditoría en solo lectura de `PokemonMoves`, `PokemonDetailTabs`, `PokemonDetailView`, `pokemonDetail.{dto,service}` y `usePokemonDetail`; diseño híbrido en 2 Tracks y creación de `docs/architecture/11_BLUEPRINT.md` (archivado el `2026-12-18`).
- [x] **`04-platform` (`B11-PLAT-01` — `3fb2f2b`):** Añadidas las **20 llaves** `pokemonDetail.moves.*` (categorías, métodos, filtros y métricas) en los **10 diccionarios JSON** hasta **paridad estricta 241/241** (`20/20` consumidas, `0` dependencias npm nuevas).
- [x] **`02-data` (`B11-DATA-01` — `289f8c4`):** Implementados `extractPokemonMoveEntries` (`version_group` más reciente preservando `levelLearnedAt === 0`), consulta única GraphQL `v1beta2` `movedamageclass` (`move-catalog-v2`, 24h, `938` movimientos, degradación limpia de `shadow` con `type: null`), `detail-v6`, `includeMoveCatalog?: boolean` y `enrichedMoves` / `EMPTY_ENRICHED_MOVES` (`0` llamadas N+1, `0` imports RN/Expo).
- [x] **`03-ui` (`B11-UI-01` — `0abc6c3`, rediseño UX de filtros `2f48b6c`):** Añadidos tokens `moveCategories` en `src/shared/theme/colors.ts`; creados `moveFilters.ts`, `PokemonMovesFilterBar` rediseñada (único botón visible `All` en métodos + bandeja segmentada de 3 interruptores de categoría sin `<ScrollView horizontal>`) y `PokemonMoveRow` (`React.memo`); eliminado el truncamiento a 10 en `PokemonMoves` con revelación progresiva `25` en `25` y conectado `includeMoveCatalog: false` en `PokemonQuickPreviewModal` (máximo UI **164 LOC**).
- [x] **`05-qa` (`B11-QA-01` — `docs/audit/15_CYCLE11_MOVES_LIST_QA.md`):** Gate QA Track 1 **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas**, **241/241 × 10 idiomas**, live GraphQL `938` movs × 5 idiomas + REST Pikachu `110` / Mew `375`, **36/36 barrels `.ts` puros**, 100% EN/ES).

### ✅ Track 2 — Tarjeta Detallada por Ataque (*Move Detail Card*) (COMPLETADO)
- [x] **`04-platform` (`B11-PLAT-02` — `7b6b5d7`):** Añadidas las **54 llaves** `pokemonDetail.moveDetail.*` (etiquetas mecánicas, 14 `targets.*` y 19 `ailments.*`, reutilizando generaciones y estadísticas sin duplicación) en los **10 diccionarios JSON** hasta **paridad estricta 295/295** (`54/54` llaves nuevas consumidas, `0` dependencias npm nuevas).
- [x] **`02-data` (`B11-DATA-02` — `b16bd29`):** Tipados `MoveDetailDto` / `PokemonMoveDetail`, implementado `apiToPokemonMoveDetail` (`flavor_text_entries` más reciente, sustitución `$effect_chance`, coherencia estricta de `effectText` sin filtrar inglés sobre otros idiomas y normalización de mecánicas) y hook diferido `useMoveDetail` (`enabled: normalizedSlug.length > 0`, `move-detail-v1`, 24h, `0` requests hasta tocar fila).
- [x] **`03-ui` (`B11-UI-02` — `9420526`):** Creados `formatMoveMechanics.ts` (`123` LOC), `MoveDetailCard` (`170` LOC — cabecera temática + 4 stats `PWR`/`ACC`/`PP`/`PRI` a 0 ms, `maxHeight` 82% con botón cerrar fijo y mecánicas sin ruido) y `MoveDetailModal` (`88` LOC — scrim `<Pressable>` hermano externo en Android), conectados a `PokemonMoves` (`173` LOC) preservando filtros y scroll al cerrar y cerrando automáticamente al cambiar `pokemonId`.
- [x] **`05-qa` (`B11-QA-02` — `docs/audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md`):** Gate QA Track 2 **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas**, **295/295 × 10 idiomas** con `54/54` llaves consumidas, AST `59/59` `.tsx` en `173` archivos con 0 textos hardcodeados, **45/45 combinaciones reales PASS** en 9 smoke tests PokéAPI × 5 idiomas, **36/36 barrels `.ts` puros**, 100% EN/ES).
- [x] **Validación manual confirmada por el usuario (2026-12-18):** Verificados Track 1 (filas enriquecidas, revelación progresiva `25` en `25`, rediseño UX de filtros `2f48b6c` sin conflicto de gestos) y Track 2 (apertura instantánea 0 ms + carga diferida, scroll interno Android, cierre limpio conservando filtros/scroll, paridad 10 idiomas y cero regresiones en Hero Ciclo 10 y Quick Preview Ciclo 9).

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

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `11_BLUEPRINT.md` (Ciclo 11).
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (7 features: `favorites`, `home`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 9 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` deep imports, **36/36 barrels `.ts` puros**, `expo-image` exclusivo, **295/295 llaves × 10 idiomas** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
