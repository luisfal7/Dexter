# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-18
- **Estado actual:** 🚀 **Ciclo 9 INICIADO — Track 1 en planificación/ejecución** (`docs/architecture/09_BLUEPRINT.md`) | Galería de Sprites con Gesto Swipe Circular `O(1)` en Quick Preview Card
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) · ✅ **Ciclo 7** (`07`) · ✅ **Ciclo 8** (`08`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 203/203 llaves × 10 idiomas | 36/36 barrels `.ts` puros

---

## 1. Ciclo 9 — Galería de Sprites con Gesto Swipe Circular en la Quick Preview Card (EN CURSO)

### 🚀 Track 1 — Galería Completa de Sprites + Swipe Circular `O(1)` + Paridad 10 Idiomas (`docs/architecture/09_BLUEPRINT.md`)
- [x] **`01-architect`:** Auditoría en solo lectura de `pokemon-detail`, `shared/platform` e `i18n`, diseño de carrusel circular `O(1)` (sin dependencias nuevas ni peticiones extra, fix `<GestureHandlerRootView>` en `<Modal>` Android) y creación de **`docs/architecture/09_BLUEPRINT.md`** con prefijos únicos `B9-`.
- [ ] **`02-data` (`B9-DATA-01`):** Ampliar `PokemonSpritesDto`, definir `PokemonSpriteItem`/`Category`/`Variant` y `sprites` en `PokemonDetail`, implementar `extractPokemonSprites` (deduplicado, ordenado desde debut clásico, `sprites.length >= 1`) y elevar caché a `'detail-v5'` (`0` req extra, `0` imports RN/Expo).
- [ ] **`04-platform` (`B9-PLAT-01`):** Añadir las **16 llaves** `quickPreview.sprites.*` en los **10 diccionarios JSON** hasta **paridad estricta 219/219** (`0` dependencias npm nuevas).
- [ ] **`03-ui` (`B9-UI-01`):** Envolver raíz de `<Modal>` en `PokemonQuickPreviewModal` con `<GestureHandlerRootView>`; crear `PokemonSpriteCarousel` privado (`O(1)` 3 slots, `Gesture.Pan()` + Reanimated sin parpadeo, prefetch solo vecinos, GIF `autoplay={isCenter}`, flechas `<`/`>`, *windowed dots* máx. 5, contador y degradación limpia con 1 sprite) y conectarlo en `PokemonQuickPreviewCard` (todos ≤ 180 LOC).
- [ ] **`05-qa` (`B9-QA-01`):** Gate QA (`docs/audit/13_CYCLE9_SPRITE_GALLERY_QA.md`) verificando `npx tsc --noEmit`, `npx expo-doctor`, **0 dependencias npm nuevas**, paridad **219/219 × 10 idiomas**, suite Node + smoke tests reales `/pokemon/25`, `/pokemon/906`, `/pokemon/10034`, auditoría de rendimiento `O(1)` y matriz manual Android/iOS.

---

## 2. Ciclo 8 — Paridad Total con los 10 Idiomas Oficiales de PokéAPI (COMPLETADO Y ARCHIVADO — 2026-12-18)

### ✅ Track 1 — Expansión a 10 Idiomas (`fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`), `species.names`, News 10 Idiomas y Modal 11 Opciones (COMPLETADO)
- [x] **`01-architect` (`d609f3e`):** Auditoría en solo lectura de los módulos del Ciclo 7, detección de brechas de scripts BCP-47 (`zh-Hans`/`zh-Hant`) y casing de PokéAPI, y creación de `docs/architecture/08_BLUEPRINT.md` (archivado el `2026-12-18`).
- [x] **`02-data` (`B8-DATA-01` — `52e9cea`):** Expandido `SUPPORTED_APP_LANGUAGES` a los 10 idiomas oficiales de PokéAPI, centralizado `normalizeAppLanguage` (`zh-CN`/`zh-SG`/`zh` → `zh-Hans`, `zh-TW`/`zh-HK`/`zh-MO`/`zh-Hant-US` → `zh-Hant`, `ja-JP`/`ja-Hrkt` → `ja`, etc.) y actualizado `useLanguageStore` a `version: 2` (`0` imports RN/Expo).
- [x] **`02-data` (`B8-DATA-02` — `8dbbb9a`):** Expandido PokéAPI a 10 idiomas con comparación case-insensitive y variantes de casing en GraphQL `v1beta2` (`ja-Hrkt`, `zh-Hans`, `zh-Hant`), añadido `localizedName` desde `species.names` (`detail-v4`, 0 peticiones extra, protegiendo `Favorites`), y actualizados News RSS (`zh-CN`/`zh-TW` + `宝可梦`/`寶可夢`) y respaldo offline a los 10 idiomas.
- [x] **`04-platform` (`B8-PLAT-01` — `5e9b37e`, `B8-PLAT-02` — `5d750ba`):** Creados los 7 nuevos diccionarios (`fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`) y ampliados `en`/`es`/`pt` hasta **paridad estricta 203/203 en los 10 diccionarios** (`0` dependencias npm nuevas); registrados los 10 en `i18n.ts` (`load: 'currentOnly'`, detección `languageTag`-first) y expandido `localeResolution.ts` a las 10 regiones por defecto.
- [x] **`03-ui` (`B8-UI-01` — `b360577`):** Adaptado `LanguageSelectorModal` a **11 opciones** con `<ScrollView>` acotado (`0.78` viewport, scrim hermano), añadido `LANGUAGE_SHORT_BADGES` en `HomeContainer` (`EN`..`KO`, `简体`, `繁體`) y renderizado `localizedName` en `PokemonDetailView`/`PokemonHeader` y `PokemonQuickPreviewCard` (todos ≤ 176 LOC).
- [x] **`05-qa` (`B8-QA-01` — `docs/audit/12_CYCLE8_10_LANG_QA.md`):** Gate QA **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas**, **203/203 × 10 idiomas**, 0 textos JSX hardcodeados vía AST, 4/4 bloques Node PASS, smoke tests reales PokéAPI REST `/pokemon-species/6` 10/10 y GraphQL `v1beta2` **938/938** movimientos, **36/36 barrels `.ts` puros**, 100% comentarios EN/ES).
- [x] **Validación manual confirmada en emulador Android (2026-12-18):** Verificados los **10 idiomas**, nombres localizados (`species.names`), descripciones (`About`), movimientos (`Moves`), modal scrollable de **11 opciones**, píldora compacta de Home y **Pokémon News** sincronizado.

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

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `08_BLUEPRINT.md` (Ciclo 8).
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (7 features: `favorites`, `home`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 9 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` deep imports, **36/36 barrels `.ts` puros**, `expo-image` exclusivo, **203/203 llaves × 10 idiomas** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
