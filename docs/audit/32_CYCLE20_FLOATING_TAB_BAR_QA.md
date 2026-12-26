# Reporte de Auditoría QA Unificado — Ciclo 20 (Floating Tab Bar Global, Pokédex Nacional, Menú de Ajustes y Auto-Hide por Scroll) (`B20-QA-01`)

- **Fecha:** 2026-12-25
- **Departamento:** `05-qa` (QA & Release Lead)
- **Rama auditada:** `dept/qa` (alineada con `main` en `bf33341`)
- **Ticket:** `B20-QA-01` — Gate QA Unificado Track 1 + Track 2 del Ciclo 20 (`docs/architecture/20_BLUEPRINT.md`)
- **Línea base comparada:** `blueprint-19-complete` (`72d4a13`)
- **Commits auditados del Ciclo 20:**
  - `48e1a9f` — `docs(architect): add Cycle 20 blueprint for floating tab bar, national pokedex, and settings menu` (`01-architect`)
  - `2dc17d1` — `feat(data): add National Pokedex mode reusing shared search-index cache` (`02-data` · `B20-DATA-01`)
  - `133b162` — `feat(platform): add Cycle 20 floating tab bar, national dex, and menu i18n keys across all 10 locales (B20-PLAT-01)` (`04-platform`)
  - `0ea11f9` — `feat(ui): build FloatingTabBar shell, FloatingMenuModal, sheet coordination, and root tab views (B20-UI-01)` (`03-ui`)
  - `50afec1` — `feat(platform): add persistent (tabs) route group with FloatingTabBar and remove duplicate root routes (B20-PLAT-02)` (`04-platform`)
  - `932d43d` — `docs(architect): add Track 2 to Cycle 20 blueprint for global tab bar and scroll auto-hide` (`01-architect`)
  - `0192f7f` — `feat(ui): decouple global FloatingTabBar, add useTabBarScroll hysteresis, and wire all 13 scrollable views (B20-UI-02)` (`03-ui`)
  - `bf33341` — `feat(platform): elevate global FloatingTabBar and TabBarVisibilityProvider to root layout (B20-PLAT-03)` (`04-platform`)
- **Dictamen Final del Ciclo 20:** 🟢 **APROBADO** (`0` hallazgos bloqueantes)

---

## 1. Resumen Ejecutivo

El Ciclo 20 (Track 1 + Track 2) implanta la **Barra de Navegación Flotante global (`FloatingTabBar`)** de 5 acciones (`Home`, `Pokédex`, `IV Check`, `Compare`, `Menu`), el **Pokédex Nacional completo (`#001`–último)** reutilizando la caché compartida `['pokedex', 'search-index']`, el **Menú Flotante de Ajustes (`FloatingMenuModal`)** con promoción global de `ThemeSelectorModal` y `LanguageSelectorModal`, la limpieza de cabecera del Home, la coordinación UI-thread con `PokemonNewsSheet` y el **auto-ocultamiento direccional con histéresis (`useTabBarScroll` + worklet en `usePokemonDetailParallax`)** conectado en las **13 vistas scrollables** de la app.

Todos los controles técnicos del Gate QA unificado aprobaron sin hallazgos bloqueantes:
- **Salud CLI y cero dependencias nuevas:** `npx tsc --noEmit` (`0` errores), `npx -y expo-doctor --verbose` (`18/18 checks passed`) y **0 cambios** en `package.json`, `package-lock.json` y `app.json` desde `blueprint-19-complete`.
- **Arquitectura de rutas `app/**` impecable:** `app/_layout.tsx` eleva `<TabBarVisibilityProvider>` envolviendo `<Stack>` + `<FloatingTabBar compareCount={compareCount} />` bajo `isBootReady` (`hasBooted` intacto); `app/(tabs)/_layout.tsx` mantiene `<Tabs detachInactiveScreens={false} screenOptions={{ headerShown: false, lazy: true }} tabBar={renderNullTabBar}>`; eliminadas `app/index.tsx`, `app/stats-judge/index.tsx` y `app/compare/index.tsx`; `0` `StyleSheet`, `0` lógica de negocio y `0` deep imports en `app/**`.
- **Auditoría AST global (`315` archivos, `111` `.tsx`):** **51/51 barrels `.ts` puros**, `0` ciclos DAG, **`0` imports desde `@/features/*` en `src/shared/**`**, **`0 / 76` StyleSheets estáticos**, `0` UI > `180` LOC (`FloatingTabBar.tsx`: `180` LOC exactos por `wc -l`), **13/13 vistas scrollables** conectadas con `bottomClearance`, **652/652 llaves × 10 idiomas** (`8/8` nuevas consumidas, `0` huérfanas), `0` `any`, `0` colores/textos JSX hardcodeados y `100%` comentarios EN/ES.
- **Suites offline y no-regresión (`47/47 PASS`, `0` HTTP):** Track 1 National Dex (`2/2`), Track 2 Histéresis + Enrutado (`2/2`), red cero (`1/1`) y no-regresión completa de Ciclos 15–19 (`42/42`).

---

## 2. Verificación CLI, Dependencias y Arquitectura de Rutas (`app/**`)

| Control | Comando / Archivo | Resultado | Estado |
| :--- | :--- | :--- | :---: |
| Compilación TypeScript | `npx tsc --noEmit` | Exit `0` — `0` errores en todo el proyecto | ✅ |
| Salud Expo SDK 54 | `npx -y expo-doctor --verbose` (`v1.21.9`) | `18/18 checks passed. No issues detected!` | ✅ |
| Dependencias y config nativa | `git diff blueprint-19-complete..HEAD --stat -- package.json package-lock.json app.json` | Salida vacía — **0 dependencias npm nuevas**, `app.json` intacto | ✅ |
| Shell raíz en `app/_layout.tsx` (`118` LOC) | `<TabBarVisibilityProvider>` + `<Stack>` + `<FloatingTabBar compareCount={compareCount} />` | Condicionado a `isBootReady` (cerrojo monotónico `hasBooted` intacto), `compareCount` vía `@/features/compare` | ✅ |
| Grupo persistente `app/(tabs)/_layout.tsx` (`33` LOC) | `<Tabs detachInactiveScreens={false} screenOptions={{ headerShown: false, lazy: true }} tabBar={renderNullTabBar}>` | 4 rutas raíz (`index`, `pokedex`, `stats-judge`, `compare`), sin doble provider ni doble barra | ✅ |
| Retiro de rutas duplicadas | `app/index.tsx`, `app/stats-judge/index.tsx`, `app/compare/index.tsx` | Eliminadas las 3 rutas; `0` `StyleSheet`, `0` lógica de negocio y `0` deep imports en `app/**` | ✅ |

---

## 3. Auditoría AST Global, 13 Vistas Scrollables, i18n (`652/652`) y Android Fabric

### 3.1 Invariantes Globales (`315` archivos, `111` `.tsx`)

| Invariante auditada | Resultado | Estado |
| :--- | :--- | :---: |
| Paridad multi-idioma (`10` diccionarios JSON) | **652 / 652** llaves hoja (`0` faltantes/sobrantes, `0` vacías, `{{count}}` idéntico en `pokedex.nationalSubtitle`, **`8/8`** llaves nuevas consumidas literalmente, `0` huérfanas) | ✅ |
| Barrels `.ts` puros en `src/` | **51 / 51** `index.ts` (`0` `index.tsx`) | ✅ |
| Grafo DAG y frontera `shared/` | `0` ciclos entre los 10 features; **`0` imports desde `@/features/*` en `src/shared/**`** | ✅ |
| Cobertura reactiva de tema (`StyleSheet.create` estáticos) | **`0`** StyleSheets estáticos con `colors`/`shadows` y **`0`** imports estáticos de `colors`/`shadows` en todo `src/` | ✅ |
| Límites LOC en componentes UI | **`0` archivos > `180` LOC** (`FloatingTabBar.tsx`: `180` por `wc -l`, `PokemonDetailView.tsx`: `172`, `ItemsCatalogView.tsx`: `165`, `StatsJudgeContainer.tsx`: `163`, `usePokemonDetailParallax.ts`: `162`, `useTabBarScroll.ts`: `156`, `PokemonNewsSheet.tsx`: `151`, `PokemonListView.tsx`: `146`, `FloatingMenuModal.tsx`: `138`, `HomeView.tsx`: `125`) | ✅ |
| `02-data` puro, `any`, colores/textos JSX (AST), deep imports, EN/ES | `0` RN/Expo en `02-data` · `0` `any` · `0` colores · `0` JSX text · `0` deep imports · `100%` comentarios EN/ES | ✅ |
| Controles explícitos Ciclo 20 | `HomeView` sin botones Tema/Idioma en cabecera conservando el resto intacto; `lastAppliedRouteParamIdRef` en `StatsJudgeContainer`; `FloatingTabBar` con `resolveActiveRootTab`, `canDismiss() -> dismissAll() -> navigate()`, `Math.max(sheetHide, scrollProgress.value)` en Home, `pointerEvents="none"` al ocultarse y separación `capsuleShadow`/`capsuleClip` (`cardShadow`/`cardClip` en `FloatingMenuModal`) para Android Fabric | ✅ |

### 3.2 Verificación de las 13 Vistas Scrollables (Sección `5B.3`)

| # | Vista | LOC | Integración Tab Bar | `bottomClearance` | Reseteo en cambio interno | Estado |
| :-: | :--- | :---: | :--- | :---: | :---: | :---: |
| 1 | `HomeView.tsx` | `125` | `useTabBarScroll` + `onScroll` + `scrollEventThrottle` | `NEWS_SHEET_CLEARANCE = 220` | — | ✅ |
| 2 | `PokemonNewsSheet.tsx` | `151` | `useOptionalTabBarVisibility` + `animatedIndex` + `resetScrollHide` | `metrics.floatingTabBar.clearance` | Al colapsar a índice `0` | ✅ |
| 3 | `PokemonListView.tsx` | `146` | `useTabBarScroll` + `onScroll` | `bottomClearance` | — | ✅ |
| 4 | `StatsJudgeView.tsx` | `153` | `useTabBarScroll` + `onScroll` | `bottomClearance` | `resetTabBar()` al cambiar modo | ✅ |
| 5 | `CompareView.tsx` | `160` | `useTabBarScroll` + `onScroll` | `bottomClearance` | — | ✅ |
| 6 | `PokemonDetailView.tsx` + `usePokemonDetailParallax.ts` | `172` / `162` | Worklet `useAnimatedScrollHandler` (`isReadyShared`, `topVisibleThreshold`) | `bottomClearance` | `resetTabBar()` al cambiar pestaña | ✅ |
| 7 | `TypeListContainer.tsx` | `133` | `useTabBarScroll` + `onScroll` | `bottomClearance` | — | ✅ |
| 8 | `GenerationsListContainer.tsx` | `106` | `useTabBarScroll` + `onScroll` | `bottomClearance` | — | ✅ |
| 9 | `FavoritesView.tsx` | `140` | `useTabBarScroll` + `onScroll` | `bottomClearance` | — | ✅ |
| 10 | `TopTierView.tsx` | `146` | `useTabBarScroll` + `onScroll` | `bottomClearance` | `resetTabBar()` al cambiar orden | ✅ |
| 11 | `ItemsCatalogView.tsx` | `165` | `useTabBarScroll` + `onScroll` | `bottomClearance` | `resetTabBar()` al cambiar categoría | ✅ |
| 12 | `NewsFeedView.tsx` | `154` | `useTabBarScroll` + `onScroll` | `bottomClearance` | `resetTabBar()` al cambiar tema | ✅ |
| 13 | `PrivacyPolicyView.tsx` | `154` | `useTabBarScroll` + `onScroll` | `bottomClearance` | — | ✅ |

---

## 4. Suites de Verificación Offline y No-Regresión (`47/47 PASS`, `0` HTTP)

| Suite ejecutada | Cobertura validada | Resultado | Red |
| :--- | :--- | :---: | :---: |
| **Ciclo 20 — Track 1 + Track 2** (`b20_unit_tests.mjs`) | (1) `adaptSearchIndexToNationalPokedex`: orden ascendente `#1 → último < 10000`, exclusión `>= 10001` y `<= 0`, deduplicación y `getOfficialArtworkUrl(id)`; (2) `usePokemonList({ mode: 'national' })`: reúso exacto de `['pokedex', 'search-index']` con `staleTime: Infinity` sin mutar caché y retrocompatibilidad `filtered`; (3) `evaluateTabBarScrollStep`: deltas `12`/`8`, tope `<= 16`, rebote inferior `24`, overflow mínimo `32`, `offsetY < 0` y `topThreshold` personalizado sin parpadeos; (4) `resolveActiveRootTab`: 4 rutas raíz + `null` en 12 rutas secundarias/detalle. | **5/5 PASS** | `0` HTTP |
| **Ciclo 19 — Tema, Persistencia, `WeakMap` y Android Fabric** (`b19_t1_theme_tests.mjs`) | 3 estados, inmunidad de overrides manuales, recuperación ante corrupción, caché `WeakMap` `O(1)` y `createShadows` en Android/iOS. | **6/6 PASS** | `0` HTTP |
| **Ciclo 18 — `IV Check` Tracks 1, 2 y 3** (`b18_t1/t2/t3`) | Juez Rápido (`9/9`), Deducción Inversa + 25 Naturalezas + Shedinja (`8/8`) y UX `IV Check` Pikachu `#25` + auto-adaptación + steppers (`5/5`). | **22/22 PASS** | `0` HTTP |
| **Ciclo 17 — Clasificador de Noticias** (`b17_classifier_tests.mjs`) | `40` titulares en `9` idiomas × `8` temas, multi-tema y anti-falsos-positivos. | **7/7 PASS** | `0` HTTP |
| **Ciclos 15–16 — Comparativa, Favoritos y Buscador** (`b16_runtime_tests.mjs`) | Singleton `useCompareStore`, idempotencia Favoritos/Comparar, renumeración `1–5` y límite `5`. | **7/7 PASS** | `0` HTTP |
| **Total acumulado** | **Ciclo 20 + no-regresión Ciclos 15–19** | **47/47 PASS** | **`0` HTTP** |

---

## 5. Matriz de Validación Manual Obligatoria en Emulador (9 Escenarios — Android + iOS)

| # | Escenario a validar en emulador | Resultado esperado (PASS) |
| :-: | :--- | :--- |
| **1** | **Layout de cápsula en `360dp` (Claro y Oscuro)** | Los 5 botones (`Home`, `Pokédex`, `IV Check`, `Compare`, `Menu`) se leen sin truncamiento ni solapamiento, con punto indicador bajo el activo, despegados de bordes laterales e inferior sobre `safeArea` y sin artefactos rectangulares en Android Oscuro. |
| **2** | **Cabecera Home limpia + resto intacto** | Sin botones de Tema ni Idioma arriba en `Home`; buscador, cuadrícula `3×2` `CategoryCard`, tarjeta `IV Check`, enlace `Privacy Policy` y `PokemonNewsSheet` intactos. |
| **3** | **Gesto de `PokemonNewsSheet` ↔ `FloatingTabBar`** | En reposo (`30%`), título `"Pokémon News"` y 1.ª noticia visibles sobre la cápsula. Al arrastrar hacia arriba (`90%`), la cápsula se desliza suavemente fuera de pantalla (`pointerEvents="none"`). Al bajar el sheet, regresa sin conflicto con el scroll del cuerpo de Home. |
| **4** | **National Pokédex (`#001`–último)** | Tocar **Pokédex** lista desde `#001 Bulbasaur` ascendente hasta la última especie nacional (sin variedades `10001+`), con scroll fluido, *long press* Quick Preview funcional y último elemento totalmente visible sobre la cápsula. `/types` y `/generations` conservan botón `← Back`. |
| **5** | **Preservación estricta de estado + `0` refetches** | Ingresar valores en **IV Check**, añadir Pokémon en **Compare**, avanzar scroll en **Pokédex** → alternar entre las 4 pestañas varias veces → todo el estado y scroll permanecen intactos sin nuevas peticiones HTTP ni pantallas en blanco. |
| **6** | **Menú flotante (`Menu`) desde cualquier pantalla** | Desde las 4 pestañas raíz y rutas secundarias (`/pokemon/[id]`, `/items`, `/news`, etc.), tocar **Menu** abre el panel compacto con **Apariencia**, **Idioma** y **Privacidad**; cambiar tema o idioma actualiza toda la app en caliente sin desmontar pestañas ni perder estado. |
| **7** | **Persistencia global y salto limpio desde rutas secundarias** | En `/pokemon/[id]`, `/pokemon/list`, `/types`, `/generations`, `/favorites`, `/top-tier`, `/items`, `/news` y `/privacy`, el `FloatingTabBar` sigue visible sin ningún tab raíz marcado activo. Tocar cualquiera de los 4 tabs vuelve limpio conservando estado y sin pantallas colgadas al pulsar `Back`. |
| **8** | **Auto-hide suave por `scroll down` y protección anti-parpadeo** | En todas las vistas scrollables (incluidas las 4 pestañas, listas secundarias y `PokemonDetailView` en `About`/`Stats`/`Moves`/`Encounters`): `scroll down` desliza el Tab Bar hacia abajo (`pointerEvents="none"`); `scroll up` o volver al tope lo muestra. Sin parpadeo en rebote inferior, sin ocultarse al abrir `/pokemon/[id]` y reaparece automáticamente al cambiar de ruta o pestaña interna. |
| **9** | **Último elemento accesible y modales nativos intactos** | En las 13 vistas scrollables, el último ítem/botón queda completamente accesible sobre la cápsula (`bottomClearance`). Abrir `PokemonSearchOverlay`, `MoveDetailModal`, `AbilityDetailModal`, `ItemDetailModal`, `PokemonQuickPreviewModal`, `FloatingMenuModal`, `ThemeSelectorModal` o `LanguageSelectorModal` cubre por completo el Tab Bar sin regresiones. |

---

## 6. Dictamen Final por Departamento (Ciclo 20 Completo)

| Departamento | Tickets | Evaluación | Dictamen |
| :--- | :--- | :--- | :---: |
| `02-data` | `B20-DATA-01` | National Dex `#001–último` sobre `['pokedex', 'search-index']` (`staleTime: Infinity`), exclusión `10001+`, deduplicación y artwork oficial HD (`0` RN/Expo, `0` HTTP extra). | 🟢 APROBADO |
| `04-platform` | `B20-PLAT-01`, `B20-PLAT-02`, `B20-PLAT-03` | Paridad `652/652 × 10 idiomas` (`8/8` consumidas), grupo `app/(tabs)/` con `renderNullTabBar`, `FloatingTabBar` + `TabBarVisibilityProvider` elevados a `app/_layout.tsx` con `hasBooted` intacto y `0` deps nuevas. | 🟢 APROBADO |
| `03-ui` | `B20-UI-01`, `B20-UI-02` | `FloatingTabBar` global desacoplado (`180` LOC), `FloatingMenuModal`, `useTabBarScroll` + worklet `usePokemonDetailParallax`, 13/13 vistas conectadas con `bottomClearance`, Android Fabric seguro y `0` imports a `features/` en `shared/`. | 🟢 APROBADO |
| **Gate Unificado Ciclo 20** | **`B20-QA-01`** | **0 errores TS, 18/18 Expo Doctor, 0 deps nuevas, 51/51 barrels `.ts`, 652/652 i18n, 13/13 vistas, 47/47 tests (`0` HTTP).** | **🟢 APROBADO** |

---

## 7. Declaración de Jurisdicción QA

En estricto cumplimiento de `.agent/departments/05-qa.md` y `AGENTS.md`, esta auditoría se ejecutó en modo de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único archivo creado en el repositorio es este reporte en `docs/audit/32_CYCLE20_FLOATING_TAB_BAR_QA.md`.
