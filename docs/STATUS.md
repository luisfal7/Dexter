# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-19
- **Estado actual:** 🚀 **Ciclo 13 EN CURSO — Tracks 1 y 2 COMPLETADOS · Track 3 listo para ejecución** (`docs/architecture/13_BLUEPRINT.md`) | Perfil Enriquecido de Bayas + Enriquecimiento de MTs/MOs
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) · ✅ **Ciclo 7** (`07`) · ✅ **Ciclo 8** (`08`) · ✅ **Ciclo 9** (`09`) · ✅ **Ciclo 10** (`10`) · ✅ **Ciclo 11** (`11`) · ✅ **Ciclo 12** (`12`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 389/389 llaves × 10 idiomas | 41/41 barrels `.ts` puros

---

## 1. Ciclo 13 — Enciclopedia de Objetos, MTs y Bayas (EN CURSO)

### ✅ Track 1 — Acceso desde Home, Ruta `/items` y Catálogo `60fps` (COMPLETADO)
- [x] **`01-architect` (`5cd2edb`):** Auditoría en solo lectura de Home, rutas, `src/shared/{api,theme,i18n}` y esquemas PokéAPI; diseño Feature-First de `src/features/items/` en 3 Tracks y creación de `docs/architecture/13_BLUEPRINT.md`.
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

### 🚀 Track 3 — Perfil Enriquecido de Bayas, Enriquecimiento de MTs/MOs y Cierre del Ciclo 13 (`docs/architecture/13_BLUEPRINT.md`)
- [ ] **`02-data` (`B13-DATA-03`):** Añadir carga paralela `GET /berry/{berryId}` (`item-detail-v2`, `0` llamadas en no-bayas) + `apiToBerryProfile` **y** ampliar el único POST GraphQL del catálogo (`items-catalog-v2`) con `machines(version_group_id desc, limit 1) -> move(name, type, movenames)` para nombre completo localizado `código · movimiento`, búsqueda por ataque y disco coloreado por tipo (`18/18` verificados en vivo) coherente entre catálogo y `apiToItemDetail`.
- [ ] **`04-platform` (`B13-PLAT-04`):** Añadir `items.berry.*`, las 5 `firmnessLevels.*` y los 5 `flavors.*` en los **10 diccionarios JSON** reutilizando `pokedex.types.*` (sin llaves extra para MTs/MOs, preservando `items.machineTag` activa).
- [ ] **`03-ui` (`B13-UI-03`):** Crear `BerryProfileSection` (≤ 165 LOC — grilla cultivo `2×2`, Don Natural con `TypeBadge` y 5 sabores sin ruido en ceros), eliminar el badge `TM/HM` duplicado en `ItemCatalogRow` mostrando `TypeBadge` del movimiento (con `items.machineTag` como respaldo sin tipo), e integrar ambos en `ItemDetailCard` preservando disco coloreado y nombre completo a `0 ms` y post-carga (todos ≤ 180 LOC).
- [ ] **`05-qa` (`B13-QA-03`):** Gate QA Final (`docs/audit/21_CYCLE13_BERRIES_PROFILE_QA.md`) verificando smoke tests de bayas representativas, GraphQL `items-catalog-v2` + coherencia lista ↔ detalle en MTs/MOs, búsqueda por movimiento, `18/18` URLs de discos por tipo en CDN (`0` 404s), `41/41` barrels `.ts`, paridad 10 idiomas (`0` huérfanas) y validación manual integral sin regresiones.

---

## 2. Ciclo 12 — Detalle del Pokémon v2: Defensas de Tipo, Habilidades Interactivas y Entrenamiento/Crianza (COMPLETADO Y ARCHIVADO — 2026-12-19)

### ✅ Track 1 — Defensas de Tipo Instantáneas (`0 ms`), Identidad de Especie, Entrenamiento y Crianza (COMPLETADO)
- [x] **`01-architect` (`9adac8b`):** Auditoría en solo lectura de `PokemonAbout`, `PokemonStats`, `PokemonTypeMatchups`, `PokemonDetailTabContent`, `usePokemonTypeMatchups`, `usePokemonDetail`, `pokemonDetail.{dto,types,adapter,service}` y `colors.ts`; diseño en 2 Tracks con matriz estática `18×18` (`0` llamadas HTTP a `/type/{name}`), reequilibrio de pestañas *About*/*Stats*, único bump `detail-v7` y creación de `docs/architecture/12_BLUEPRINT.md` (archivado el `2026-12-19`).
- [x] **`04-platform` (`B12-PLAT-01` — `aed43ed`):** Actualizado `pokemonDetail.matchups` (eliminadas las 6 llaves legacy) y añadidas `51` llaves (`about.special.*`, `training.*` con 6 ritmos y `breeding.*` con 15 grupos huevo) en los **10 diccionarios JSON** hasta **paridad estricta 340/340** (`51/51` consumidas, `0` dependencias npm nuevas).
- [x] **`02-data` (`B12-DATA-01` — `d7184c9`):** Implementada matriz defensiva estática `18×18` (`STATIC_TYPE_DEFENSE_CHART` + `calculateStaticTypeMatchups`), `usePokemonTypeMatchups` 100% síncrono (**`0` llamadas a `/type/`**), extracción de `genus`, `specialKind`, `training`, `breeding` y `abilities[]` desde `/pokemon/{id}` + `/pokemon-species/{speciesId}` y caché elevada a `detail-v7` (`0` requests nuevos, `0` imports RN/Expo).
- [x] **`03-ui` (`B12-UI-01` — `6eeb788`):** Añadidos tokens semánticos (`matchupBadges`, `gender`, `specialBadges`, `abilityHidden`) en `src/shared/theme/colors.ts`; rediseñado `PokemonTypeMatchups` (en *Stats*, sin `1×` ni grupos vacíos, contraste `4×`/`¼×`/`0×`), enriquecido `PokemonAbout` (`genus` + distintivo) y creados `PokemonBreeding` (en *About*) y `PokemonTraining` (en *Stats*), todos privados ≤ **156 LOC**.
- [x] **`05-qa` (`B12-QA-01` — `716bdae`, `docs/audit/17_CYCLE12_DEFENSES_BREEDING_QA.md`):** Gate QA Track 1 **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas**, **324/324 celdas `18×18` validadas en vivo** + 5 duales con `0` llamadas a `/type/`, 10 Pokémon de borde REST, **340/340 × 10 idiomas**, **36/36 barrels `.ts` puros**, 100% EN/ES).

### ✅ Track 2 — Habilidades Interactivas y Tarjeta Detallada (*Ability Detail Card*) (COMPLETADO)
- [x] **`04-platform` (`B12-PLAT-02` — `bdd0746`):** Añadidas las **8 llaves** `pokemonDetail.abilities.*` en los **10 diccionarios JSON** reutilizando generaciones y comunes (`0` duplicación) hasta **paridad estricta 348/348** (`8/8` consumidas, `0` dependencias npm nuevas).
- [x] **`02-data` (`B12-DATA-02` — `5bf4940`):** Implementado catálogo GraphQL `v1beta2` `ability-names-v1` (`abilitynames`, **375 habilidades** por idioma, `includeAbilityNames?: boolean`), `apiToPokemonAbilityDetail` (descripción más reciente + `effectText` estricto sin filtración de inglés + debut) y hook diferido `useAbilityDetail` (`ability-detail-v1`, 24h, `0` HTTP previos).
- [x] **`03-ui` (`B12-UI-02` — `b7834e6`):** Creados `PokemonAbilities` (`120` LOC, en *About*, Normal vs Oculta + autocierre por `pokemonId`), `AbilityDetailCard` (`150` LOC, cabecera `0 ms` + `maxHeight: 78%` + debut + efecto coherente) y `AbilityDetailModal` (`91` LOC, scrim `<Pressable>` hermano externo Android-safe), y conectado `includeAbilityNames: false` en `PokemonQuickPreviewModal` (`0` GraphQL en Quick Preview; máximo UI **167 LOC**).
- [x] **`05-qa` (`B12-QA-02` — `docs/audit/18_CYCLE12_ABILITIES_QA.md`):** Gate QA Track 2 y Cierre **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18, **0 deps nuevas** en todo el Ciclo 12, **348/348 × 10 idiomas**, AST `64/64` `.tsx` en `184` archivos, **375/375** habilidades GraphQL × 5 idiomas + **45/45** combinaciones REST sin filtraciones de inglés, **36/36 barrels `.ts` puros**, 100% EN/ES).
- [x] **Validación manual confirmada por el usuario (2026-12-19):** Confirmados Track 1 (Defensas `0 ms` sin `1×`, contraste `4×`/`¼×`/`0×`, Identidad, Crianza y Entrenamiento) y Track 2 (Habilidades Interactivas Normal vs Oculta, *Ability Detail Card* a `0 ms` con carga diferida, cierre limpio conservando scroll/pestaña, paridad 10 idiomas y cero regresiones Ciclos 9–11).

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
| **Ciclo 13 — Track 1** | `B13-DATA-01` (`d2d4bde`), `B13-PLAT-01/02` (`adc053c`, `8f57021`), `B13-UI-01` (`755080c`) (Home ancho completo + `/items` + catálogo GraphQL `2,050` ítems/`68` bayas + búsqueda `< 0.3 ms` + `FlatList` `O(1)`) | `docs/audit/19_CYCLE13_ITEMS_CATALOG_QA.md` | 🟢 **APROBADO** (`4d2d807`) |
| **Ciclo 13 — Track 2** | `B13-DATA-02` (`fefcd9e`), `B13-PLAT-03` (`89aa88c`), `B13-UI-02` (`1b8afb1`) (*Item Detail Card* diferida + MT/MO + portadores navegables + paridad `389/389` × 10 idiomas) | `docs/audit/20_CYCLE13_ITEM_DETAIL_QA.md` | 🟢 **APROBADO** |

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `12_BLUEPRINT.md` (Ciclo 12) *(Ciclo 13 en Track 3)*.
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (8 features: `favorites`, `home`, `items`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 10 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` deep imports, **41/41 barrels `.ts` puros**, `expo-image` exclusivo, **389/389 llaves × 10 idiomas** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
