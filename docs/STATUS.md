# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-18
- **Estado actual:** 🚀 **Ciclo 11 INICIADO — Track 1 y Track 2 planificados** (`docs/architecture/11_BLUEPRINT.md`) | Pestaña *Moves* Enriquecida, Filtros y *Move Detail Card*
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) · ✅ **Ciclo 7** (`07`) · ✅ **Ciclo 8** (`08`) · ✅ **Ciclo 9** (`09`) · ✅ **Ciclo 10** (`10`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 221/221 llaves × 10 idiomas | 36/36 barrels `.ts` puros

---

## 1. Ciclo 11 — Pestaña de Movimientos Enriquecida, Filtros y Card Detallada por Ataque (EN CURSO)

### 🚀 Track 1 — Filas Enriquecidas, Filtros Rápidos y Revelación Progresiva (`docs/architecture/11_BLUEPRINT.md`)
- [x] **`01-architect`:** Auditoría en solo lectura de `PokemonMoves`, `PokemonDetailTabs`, `PokemonDetailView`, `pokemonDetail.{dto,service}` y `usePokemonDetail`; diseño híbrido en 2 Tracks (1 POST GraphQL `move-catalog-v2` + `version_group_details`, filtros wrap sin conflicto con swipe de pestañas, revelación progresiva `25` en `25` y carga diferida de detalle) y creación de **`docs/architecture/11_BLUEPRINT.md`** con prefijos únicos `B11-`.
- [ ] **`02-data` (`B11-DATA-01`):** Extraer `moveEntries` desde `version_group_details` (`detail-v6`), ampliar la query única GraphQL `v1beta2` a `move-catalog-v2` (nombre 10 langs, tipo, categoría, poder, precisión, PP, prioridad), añadir `includeMoveCatalog?: boolean` y exponer `enrichedMoves` / `isMovesCatalogLoading` en `usePokemonDetail` (`0` llamadas N+1, `0` imports RN/Expo).
- [ ] **`04-platform` (`B11-PLAT-01`):** Añadir llaves `pokemonDetail.moves.*` (categorías, métodos de aprendizaje, filtros y métricas) con paridad estricta en los **10 diccionarios JSON** (`0` dependencias npm nuevas).
- [ ] **`03-ui` (`B11-UI-01`):** Añadir tokens `moveCategories` en `src/shared/theme/colors.ts`; crear `moveFilters.ts`, `PokemonMovesFilterBar` (chips wrap sin conflicto de swipe) y `PokemonMoveRow` privados; eliminar el truncamiento fijo a 10 en `PokemonMoves` con revelación progresiva de `25` en `25` y conectar `includeMoveCatalog: false` en `PokemonQuickPreviewModal` (todos ≤ 180 LOC).
- [ ] **`05-qa` (`B11-QA-01`):** Gate QA Track 1 (`docs/audit/15_CYCLE11_MOVES_LIST_QA.md`) verificando CLI, `0` deps nuevas, paridad 10 idiomas, suite Node + smoke tests reales GraphQL `v1beta2` + `/pokemon/25` y `/pokemon/151` (Mew) y matriz manual Android/iOS.

### ⏳ Track 2 — Tarjeta Detallada por Ataque (*Move Detail Card*) (`docs/architecture/11_BLUEPRINT.md`)
- [ ] **`02-data` (`B11-DATA-02`):** Tipar `MoveDetailDto` / `PokemonMoveDetail`, implementar `apiToPokemonMoveDetail` (descripción localizada más reciente + efecto condicional coherente + mecánicas) y hook diferido `useMoveDetail` (`GET /move/{slug}`, caché 24h bajo demanda).
- [ ] **`04-platform` (`B11-PLAT-02`):** Añadir llaves `pokemonDetail.moveDetail.*` (etiquetas mecánicas, 14 `targets.*` y `ailments.*`) con paridad estricta en los **10 diccionarios JSON**.
- [ ] **`03-ui` (`B11-UI-02`):** Crear `formatMoveMechanics.ts`, `MoveDetailCard` y `MoveDetailModal` privados (cabecera temática + 4 stats a 0ms + mecánicas aplicables sin ruido visual) y conectar apertura al tocar filas en `PokemonMoves` preservando scroll y filtros (todos ≤ 180 LOC).
- [ ] **`05-qa` (`B11-QA-02`):** Gate QA Track 2 (`docs/audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md`) verificando paridad 10 idiomas, smoke tests reales sobre ataques representativos (`/move/{thunderbolt,swords-dance,giga-drain,flare-blitz,recover,fury-swipes,wrap}`) y validación manual completa.

---

## 2. Ciclo 10 — Galería de Sprites con Swipe Circular Infinito en el Hero de Detalle (COMPLETADO Y ARCHIVADO — 2026-12-18)

### ✅ Track 1 — Hero de Detalle Animado + Modo Normal/Shiny + Swipe Sin Flechas + Convivencia Parallax (COMPLETADO)
- [x] **`01-architect` (`8246b1c`):** Auditoría en solo lectura de `PokemonDetailView`, `usePokemonDetailParallax`, `PokemonHeader`, `useSpriteCarouselMotion` y `pokemonDetail.adapter`; diseño sin duplicación de imágenes en `ghostHeader`, pausa automática de GIFs y creación de `docs/architecture/10_BLUEPRINT.md` (archivado el `2026-12-18`).
- [x] **`02-data` (`B10-DATA-01` — `140e87b`):** Implementados `isShinySpriteVariant` y `selectDetailHeroSprites` en `pokemonDetail.adapter.ts` (prioridad animada primero, partición disjunta Normal/Shiny, descarte de URLs vacías y respaldo `officialArtwork`) y expuestos `normalHeroSprites` / `shinyHeroSprites` con `EMPTY_HERO_SPRITES` estable en `usePokemonDetail.ts` reutilizando caché `detail-v5` (`0` req extra, `0` imports RN/Expo).
- [x] **`04-platform` (`B10-PLAT-01` — `f8eb32e`):** Añadidas las **2 llaves** `pokemonDetail.hero.{spriteCounter, swipeHint}` en los **10 diccionarios JSON** hasta **paridad estricta 221/221** (`0` dependencias npm nuevas, `2/2` llaves consumidas).
- [x] **`03-ui` (`B10-UI-01` — `fae2e8f`, fix Android `1ea1dfa`):** Parametrizado `useSpriteCarouselMotion` (`158` LOC, 100% retrocompatible con Quick Preview), añadido `isHeroVisibleShared` (0 `runOnJS`/frame) + `animatedCounterStyle` en `usePokemonDetailParallax` (`110` LOC), creados `useDetailHeroGallery` (`95` LOC) y `PokemonDetailHeroGallery` (`111` LOC) privados (`O(1)` máx. 3 `<Image>`, 0 flechas, 0 nombres de sprite, contador discreto, `autoplay={isCenter && isHeroVisible && isScreenFocused}`), y aplicado fix Android `1ea1dfa` (`ghostHeader` en `opacity: 1` con `opacity: 0` aislado en `ghostHeaderControls`, `showHeroMedia={false}`, `0` `<Image>` duplicadas, `collapsable={false}` y umbrales `activeOffsetX = 8` / `failOffsetY = 14`; máximo UI **159 LOC**).
- [x] **`05-qa` (`B10-QA-01` — `docs/audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md`):** Gate QA **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas**, **221/221 × 10 idiomas** con 2/2 llaves consumidas, 0 textos JSX hardcodeados vía AST en 55 `.tsx`, auditoría de rendimiento/Android `1ea1dfa` PASS, suite Node + smoke test real PokéAPI `#25` [24/10] / `#906` [8/7] / `#10034` [10/7], **36/36 barrels `.ts` puros**, 100% comentarios EN/ES).
- [x] **Validación manual confirmada en emulador Android (2026-12-18):** Verificados los 4 casos tras `1ea1dfa`: hero animado con swipe circular infinito sin flechas ni nombres, botón Shiny sincronizado, convivencia fluida con los 3 estados parallax/zoom `1.5x` y cero regresiones en Quick Preview.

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

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `10_BLUEPRINT.md` (Ciclo 10).
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (7 features: `favorites`, `home`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 9 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` deep imports, **36/36 barrels `.ts` puros**, `expo-image` exclusivo, **221/221 llaves × 10 idiomas** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
