# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-18
- **Estado actual:** 🚀 **Ciclo 7 INICIADO — Track 1 en planificación/ejecución** (`docs/architecture/07_BLUEPRINT.md`) | Internacionalización Total Automática (EN / ES / PT), Selector Persistido y Localización PokéAPI (`About` y `Moves`)
- **Ciclos completados:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) · ✅ **Ciclo 6** (`06`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 187/187 llaves EN/ES | 36/36 barrels `.ts` puros

---

## 1. Ciclo 7 — Internacionalización Total Automática (EN / ES / PT), Selector Persistido y Localización PokéAPI (EN CURSO)

### 🚀 Track 1 — Detección Automática EN/ES/PT + Selector Persistido + Paridad 3 Idiomas + PokéAPI (`About` & `Moves`) (`docs/architecture/07_BLUEPRINT.md`)
- [x] **`01-architect`:** Auditoría en solo lectura de `src/shared/i18n/`, `src/features/news/`, `src/features/pokemon-detail/`, `src/features/home/`, `src/features/legal/` y `app/**`, y creación de **`docs/architecture/07_BLUEPRINT.md`** con prefijos únicos `B7-`.
- [ ] **`02-data` (`B7-DATA-01`):** Crear `src/shared/types/language.types.ts` y `src/shared/store/useLanguageStore.ts` (Zustand v5 `persist`, `version: 1`, `partialize`, `migratePersistedLanguage`, `onRehydrateStorage` → `hasHydrated`, `0` imports RN/Expo).
- [ ] **`04-platform` (`B7-PLAT-01`):** Añadir `src/shared/i18n/locales/pt.json` + llaves `language.*` con **paridad 100% EN/ES/PT**, soportar `'pt'` y `languageTag` en `i18n.ts`, crear `localeResolution.ts` y `useSyncAppLanguage.ts` / `useEffectiveLocale()`, e integrar arranque sin parpadeos en `app/_layout.tsx`.
- [ ] **`02-data` (`B7-DATA-02`):** Conectar `usePokemonNews` a `useEffectiveLocale()` + respaldo offline `'pt'` en `news.adapter.ts`; reforzar cadena `pt-br` → `pt` → `en` en `cleanFlavorText` y añadir diccionario de movimientos localizados en 1 petición GraphQL `v1beta2` (`movenames`, caché 24h, `detail-v3`) en `pokemon-detail`.
- [ ] **`03-ui` (`B7-UI-01`):** Añadir botón de idioma en cabecera de `HomeView` + `LanguageSelectorModal` (4 opciones: Automático, Español, English, Português, ≤ 180 LOC); quitar `textTransform: 'capitalize'` en `PokemonMoves`, traducir tipos en `formatEvolutionTriggers`, normalizar idioma en Detail/QuickPreview y reactivar título de generación en `PokemonListContainer`.
- [ ] **`05-qa` (`B7-QA-01`):** Gate QA (`docs/audit/11_CYCLE7_I18N_QA.md`) con `npx tsc --noEmit`, `npx expo-doctor`, script de paridad estricta 3 idiomas (`en` = `es` = `pt`), pruebas Node de store/locale/GraphQL/fallback y validación manual en emulador Android/iOS.

---

## 2. Ciclo 6 — Quick Preview Card con Long Press, Sprite Clásico y Cry (COMPLETADO Y ARCHIVADO — 2026-12-18)

### ✅ Track 1 — Quick Preview Card (Long Press + Sprite Clásico + Cry) (COMPLETADO)
- [x] **`01-architect` (`B6-ARCH-01` — `44c768e`):** Creación de `docs/architecture/06_BLUEPRINT.md` (archivado el `2026-12-18`) y registro de `src/shared/platform/**` bajo jurisdicción exclusiva de `04-platform` y checklist de `05-qa`.
- [x] **`04-platform` (`B6-PLAT-01` — `465b4db`):** Instalados `expo-audio` (`~1.1.1`), `expo-haptics` (`~15.0.8`) y `expo-asset` (`~12.0.14`) sin `expo-av`; creado `src/shared/platform/{audioPlayer.ts, haptics.ts, index.ts}` con reproducción automática, limpieza de recursos y guard defensivo `.ogg` para iOS; añadidas 6 llaves `quickPreview.*` (**187/187 llaves EN/ES**).
- [x] **`02-data` (`B6-DATA-01` — `18310a2`):** Ampliados `PokemonDetailDto` y `PokemonDetail` con `classicSpriteUrl` (resolución cronológica `generation-i` → `generation-vii` omitiendo `icons` → `front_default` → `official-artwork`) y `cryUrl` (`legacy ?? latest`), y versionada la `queryKey` a `'detail-v2'` (`0` imports RN/Expo).
- [x] **`03-ui` (`B6-UI-01` — `1c54fd3`, `B6-UI-02` — `de51e85`):** Construidos `PokemonQuickPreviewModal` (público en `@/features/pokemon-detail`) y `PokemonQuickPreviewCard` + `.styles.ts` (privados); conectado `onLongPress` (`350ms`) + `triggerMediumImpact()` en **Pokédex**, **Favoritos** (solo `cardBody`) y **Top Tier** (manteniendo `TOP_TIER_ROW_STRIDE = 92` y todos los componentes ≤ 178 LOC).
- [x] **`05-qa` (`B6-QA-01` — `docs/audit/10_CYCLE6_QUICK_PREVIEW_QA.md`):** Gate QA **APROBADO** (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, 7/7 casos `resolveClassicSpriteUrl`, 5/5 `resolvePokemonCryUrl`, guard iOS `.ogg` PASS, **36/36 barrels `.ts` puros**, 100% comentarios EN/ES).
- [x] **Validación manual en emulador Android (2026-12-18):** Confirmado long press con háptica en Pokédex, Favoritos y Top Tier, despliegue del sprite clásico de debut, datos localizados, reproducción y limpieza del cry, y transición fluida a detalle reutilizando caché.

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

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1) a `06_BLUEPRINT.md` (Ciclo 6).
- **Capas verificadas:** `src/shared/` (7 módulos: `api`, `components`, `i18n`, `platform`, `store`, `theme`, `types`), `src/features/` (7 features: `favorites`, `home`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 9 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` deep imports, **36/36 barrels `.ts` puros**, `expo-image` exclusivo, **187/187 llaves EN/ES** y **100% comentarios EN/ES**.

---

## 4. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
