# Reporte de Auditoría QA — Ciclo 16 (Acciones Rápidas en el Buscador Desplegable: Favorito y Comparativa `1–5`) (`B16-QA-01`)

- **Fecha:** 2026-12-22
- **Departamento:** `05-qa` (QA & Release Lead)
- **Rama auditada:** `dept/qa` (alineada con `main` en `eecb4e3`)
- **Ticket:** `B16-QA-01` — Gate QA del Ciclo 16 (`docs/architecture/16_BLUEPRINT.md`)
- **Commits auditados desde `blueprint-15-complete`:**
  - `4dd2abf` — `docs(arch): author Cycle 16 Search Quick Actions blueprint` (`01-architect`)
  - `a45ed76` — `feat(i18n): add Cycle 16 search quick-action keys across all 10 locales (B16-PLAT-01)` (`04-platform`)
  - `252b9e8` — `feat(data): promote useCompareStore to shared store and add zero-network search quick actions hook (B16-DATA-01)` (`02-data`)
  - `eecb4e3` — `feat(ui): add favorite and numbered compare quick actions to search dropdown and home badge (B16-UI-01)` (`03-ui`)
- **Dictamen Final:** 🟢 **APROBADO** (`0` hallazgos bloqueantes)

---

## 1. Resumen Ejecutivo

El Ciclo 16 implementa acciones rápidas de **Favorito** y **Comparativa con orden numerado `1–5`** directamente en las filas del buscador desplegable (`PokemonSearchContainer` / `PokemonSearchOverlay`), junto con el pie contextual de acceso rápido a `/compare`, el aviso amable al alcanzar el límite de `5` Pokémon y el badge `N/5` en la tarjeta **Comparar** del Home.

Todos los controles técnicos exigidos por `docs/architecture/16_BLUEPRINT.md` y `AGENTS.md` aprobaron al 100%:
- **Salud CLI y línea base:** `npx tsc --noEmit` (`0` errores), `npx -y expo-doctor --verbose` (`18/18` checks en verde) y **0 dependencias npm nuevas** desde `blueprint-15-complete`.
- **DAG estrictamente acíclico e integridad de fronteras:** `0` ciclos entre los 9 features, `0` imports de `@/features/compare` desde `pokedex/` ni `home/`, `ComparePickerModal.tsx` intacto (`0` cambios), **46/46 barrels `.ts` puros**, todos los archivos UI nuevos/modificados ≤ `180` LOC (máximo `170` LOC).
- **Cero consumo de red y cero trabajo en reposo:** Suite Node offline verificada con espías en `fetch`/`http`/`https` (`7/7 PASS`, **0 llamadas HTTP**), guardado de Favoritos con `getOfficialArtworkUrl(id)` (ilustración oficial HD, esquema `v2`), suscripciones deshabilitadas cuando el buscador está cerrado (`Object.is` estable ante mutaciones) y selector primitivo `.length` en `HomeContainer`.
- **Paridad multi-idioma `517/517`:** 10/10 diccionarios JSON idénticos, `0` vacías, `0` discrepancias en placeholders `{{...}}` y **9/9** llaves nuevas consumidas literalmente (`0` huérfanas).

---

## 2. Verificación CLI y Línea Base de Dependencias

| Control | Comando / Referencia | Resultado | Estado |
| :--- | :--- | :--- | :---: |
| Compilación TypeScript | `npx tsc --noEmit` | Exit `0` — `0` errores en todo el proyecto | ✅ |
| Salud Expo SDK 54 | `npx -y expo-doctor --verbose` (`v1.21.9`) | `18/18 checks passed. No issues detected!` | ✅ |
| Dependencias npm y config nativa | `git diff blueprint-15-complete..HEAD --stat -- package.json package-lock.json app.json` | Salida vacía — `0` archivos modificados, **0 dependencias nuevas** | ✅ |
| Alcance de cambios del Ciclo 16 | `git diff blueprint-15-complete..HEAD --stat` | `35` archivos tocados; `ComparePickerModal.tsx`, `pokemon-detail/`, `items/`, `favorites/`, `top-tier/` y `news/` sin cambios | ✅ |

---

## 3. Auditoría AST, DAG Acíclico, Privacidad y Límites LOC

Ejecutada sobre **258 archivos** (`89` `.tsx`) en `src/` y `app/`:

### 3.1 Grafo de Dependencias entre Features (DAG)

| Feature | Dependencias hacia otros `@/features/*` | Ciclos detectados |
| :--- | :--- | :---: |
| `compare` | `pokedex` | `0` |
| `favorites` | `pokemon-detail` | `0` |
| `home` | `news`, `pokedex` | `0` |
| `items` | *(ninguna)* | `0` |
| `legal` | *(ninguna)* | `0` |
| `news` | *(ninguna)* | `0` |
| `pokedex` | `pokemon-detail` | `0` |
| `pokemon-detail` | *(ninguna)* | `0` |
| `top-tier` | `pokemon-detail` | `0` |

- **Ciclos en el grafo (DFS completo):** `0`.
- **Imports hacia `@/features/compare` desde `src/features/pokedex/` o `src/features/home/`:** `0`.
- **Referencias a `useComparePokemon` fuera de `src/features/compare/`:** `0` (impacto cero en red y render fuera de `/compare`).
- **`src/features/compare/components/ComparePickerModal.tsx`:** `0` modificaciones; consume `usePokemonSearch` directamente (no `PokemonSearchContainer`), evitando redundancias o conflictos dentro de `/compare`.

### 3.2 Controles Estáticos y de Calidad Global

| Regla auditada | Resultado | Estado |
| :--- | :--- | :---: |
| Uso de `any` explícito (`src/` y `app/`) | `0` ocurrencias | ✅ |
| Colores hardcodeados fuera de `src/shared/theme/colors.ts` | `0` ocurrencias | ✅ |
| Textos JSX visibles hardcodeados (análisis AST) | `0` hallazgos | ✅ |
| Barrels `.ts` puros en `src/` | **46/46** `index.ts` (`0` `index.tsx`) | ✅ |
| Privacidad de submódulos y estilos nuevos | `0` fugas (`PokemonSearchResultRow`, `PokemonSearchOverlay*`, `useSearchOverlayHeight`, `*.styles.ts` privados) | ✅ |
| Deep imports entre features o hacia `src/` interno | `0` ocurrencias | ✅ |
| Imports de `react-native` / `expo-*` en lógica pura de `02-data` | `0` ocurrencias | ✅ |
| Imports `../services` en componentes UI del Ciclo 16 | `0` ocurrencias | ✅ |
| Uso exclusivo de `expo-image` (0 `Image` de `react-native`) | Cumplido (`recyclingKey` y `cachePolicy="memory-disk"` activos) | ✅ |
| Touchables anidados en `PokemonSearchResultRow.tsx` (AST) | `0` — 3 `<TouchableOpacity>` hermanos independientes | ✅ |
| Comentarios bilingües EN/ES en todos los archivos nuevos/modificados | `100%` (`0` incidencias) | ✅ |
| Paridad de tokens claro/oscuro en `ColorPalette.searchActions` | `7/7` tokens definidos en `lightColors` y `darkColors` | ✅ |

### 3.3 Conteo LOC de Archivos UI Nuevos y Modificados (Límite ≤ 180 LOC)

| Archivo | LOC | Límite | Estado |
| :--- | :---: | :---: | :---: |
| `src/features/home/components/HomeView.tsx` | `170` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchOverlay.tsx` | `157` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchContainer.tsx` | `155` | `≤ 180` | ✅ |
| `src/features/home/components/HomeContainer.tsx` | `142` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchResultRow.tsx` | `132` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchOverlayBody.tsx` | `128` | `≤ 180` | ✅ |
| `src/shared/components/CategoryCard.tsx` | `117` | `≤ 180` | ✅ |
| `src/features/pokedex/components/useSearchOverlayHeight.ts` | `112` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchResultRow.styles.ts` | `103` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchOverlay.styles.ts` | `101` | `≤ 180` | ✅ |
| `src/shared/components/CategoryCard.styles.ts` | `100` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchOverlayFooter.tsx` | `95` | `≤ 180` | ✅ |
| `src/features/pokedex/components/PokemonSearchOverlayStatusBar.tsx` | `81` | `≤ 180` | ✅ |

---

## 4. Auditoría de Rendimiento, UX Móvil y Aislamiento en Reposo

- **Objetivos táctiles y prevención de saltos (`PokemonSearchResultRow.styles.ts`):**
  - Fila fija `SEARCH_RESULT_ROW_HEIGHT = 60` con `getItemLayout` `O(1)` y `React.memo` recibiendo solo primitivas (`isFavorite: boolean`, `comparePosition: number | null`, `isCompareFull: boolean`).
  - Botón de Favorito `36×36dp` y píldora de Comparativa de ancho fijo `46×36dp` (evitando desplazamiento horizontal al alternar entre `+` y el número `1..5` en pantallas de `360dp`), ambos con `QUICK_ACTION_HIT_SLOP` de `4dp` por lado (`44dp` efectivos en vertical sin solapar el `gap: 8dp`).
  - Tres `<TouchableOpacity>` hermanos independientes (fila principal, favorito y comparativa) verificados por AST (`0` anidamientos).
- **Gestión de teclado y altura dinámica (`useSearchOverlayHeight.ts` + `PokemonSearchOverlay.tsx`):**
  - `useSearchOverlayHeight(isOpen, hasStatusBar, hasFooter)` mide dinámicamente `headerHeight`, `statusBarHeight` y `footerHeight` y los descuenta del `maxListHeight` disponible sobre el teclado, manteniendo `keyboardShouldPersistTaps="handled"`.
  - El aviso de límite `5/5` (`PokemonSearchOverlayStatusBar`) tiene `accessibilityLiveRegion="polite"`, botón de cierre manual y auto-cierre controlado de `3500 ms` con limpieza del timer en `useEffect`.
  - El pie contextual (`PokemonSearchOverlayFooter`) permanece oculto con `0` seleccionados, muestra `1/5` + guía con `1` seleccionado, y habilita el CTA directo `Comparar (N)` (`2–5`) que cierra el buscador y navega a `/compare`.
- **Cero trabajo en reposo:**
  - `PokemonSearchContainer` pasa `usePokemonSearchActions(isOpen && enableQuickActions)`, evitando suscripciones activas mientras el buscador está cerrado.
  - `HomeContainer` suscribe únicamente al primitivo `useCompareStore((state) => state.selectedPokemon.length)` y renderiza `badgeText` (`compare.slotsCount`) solo cuando `compareCount > 0`.

---

## 5. Paridad Multi-Idioma (`517/517`) y Consumo Literal en 10 Idiomas

### 5.1 Conteo Exacto en los 10 Diccionarios JSON

| Idioma | Archivo | Llaves hoja | Faltantes / Sobrantes | Vacías | Placeholders `{{...}}` | Estado |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| English | `en.json` | `517` | `0 / 0` | `0` | Base | ✅ |
| Español | `es.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| Português | `pt.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| Français | `fr.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| Deutsch | `de.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| Italiano | `it.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| 日本語 | `ja.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| 한국어 | `ko.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| 简体中文 | `zh-Hans.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |
| 繁體中文 | `zh-Hant.json` | `517` | `0 / 0` | `0` | Idénticos | ✅ |

### 5.2 Consumo Literal de las 9 Llaves Nuevas del Ciclo 16 (`0` Huérfanas)

| Llave i18n | Archivo y línea de consumo | Placeholders | Estado |
| :--- | :--- | :--- | :---: |
| `home.compareSelectedA11y` | `src/features/home/components/HomeView.tsx:45` | `{{count}}`, `{{max}}` | ✅ |
| `pokedex.searchQuickActions.addFavorite` | `src/features/pokedex/components/PokemonSearchResultRow.tsx:66` | `{{name}}` | ✅ |
| `pokedex.searchQuickActions.removeFavorite` | `src/features/pokedex/components/PokemonSearchResultRow.tsx:65` | `{{name}}` | ✅ |
| `pokedex.searchQuickActions.addCompare` | `src/features/pokedex/components/PokemonSearchResultRow.tsx:71` | `{{name}}` | ✅ |
| `pokedex.searchQuickActions.removeCompareAtPosition` | `src/features/pokedex/components/PokemonSearchResultRow.tsx:70` | `{{name}}`, `{{position}}` | ✅ |
| `pokedex.searchQuickActions.compareLimitReached` | `src/features/pokedex/components/PokemonSearchOverlayStatusBar.tsx:39` | `{{max}}` | ✅ |
| `pokedex.searchQuickActions.compareNeedOneMore` | `src/features/pokedex/components/PokemonSearchOverlayFooter.tsx:41` | — | ✅ |
| `pokedex.searchQuickActions.openCompareCta` | `src/features/pokedex/components/PokemonSearchOverlayFooter.tsx:54` | `{{count}}` | ✅ |
| `pokedex.searchQuickActions.openCompareA11y` | `src/features/pokedex/components/PokemonSearchOverlayFooter.tsx:51` | `{{count}}` | ✅ |

> **Reutilización sin duplicación:** El contador `N/5` tanto en `HomeView.tsx` como en `PokemonSearchOverlayFooter.tsx` reutiliza directamente la llave existente `compare.slotsCount`.

---

## 6. Suite de Verificación Offline en Node (`7/7 PASS`, `0` Llamadas HTTP)

Ejecutada cargando los módulos TypeScript reales (`src/shared/store/index.ts`, `src/features/compare/hooks/useCompareStore.ts`, `src/shared/api/index.ts` y `src/features/pokedex/hooks/usePokemonSearchActions.ts`) con mock en memoria de `AsyncStorage` y espías estrictos sobre `globalThis.fetch`, `http.request` y `https.request`:

| # | Escenario verificado | Validaciones clave | Resultado |
| :-: | :--- | :--- | :---: |
| 1 | Identidad singleton y constantes | `@/features/compare/hooks/useCompareStore` re-exporta exactamente la misma instancia de `useCompareStore` y `buildComparePositionMap`; `MIN_COMPARE_SLOTS = 2`, `MAX_COMPARE_SLOTS = 5`, `FAVORITES_STORE_VERSION = 2`. | ✅ PASS |
| 2 | Alternado repetido en Favoritos y Comparativa | Favorito `ON→OFF→ON→OFF` idempotente; al guardar desde búsqueda registra `getOfficialArtworkUrl(25)` (HD distinto del sprite miniatura del índice) con `types: []` y `totalStats: null`. Comparativa `added→removed→added→removed` idempotente. | ✅ PASS |
| 3 | Selección de 4 (`1,2,3,4`), borrado del 2.º y renumeración instantánea | Tras añadir `#25, #6, #94, #448` y quitar `#6`, el arreglo queda `[25, 94, 448]` y `buildComparePositionMap` entrega `#25→1`, `#94→2`, `#448→3` coincidiendo exactamente con `/compare`. | ✅ PASS |
| 4 | Límite de 5, rechazo del 6.º, baja y reingreso en posición `5` | Con 5 seleccionados, intentar añadir `#150` retorna `'full'` sin mutar la referencia del arreglo (`isCompareFull === true`). Al quitar `#94` y volver a tocar `#150`, retorna `'added'` aterrizando en posición `5`. | ✅ PASS |
| 5 | Estado preexistente y reposo sin re-renders (`enabled: false`) | Favoritos y Comparativa creados antes de abrir búsqueda se reflejan de inmediato al abrir (`enabled = true`). Con `enabled = false` retorna `EMPTY_FAVORITE_ID_SET` / `EMPTY_COMPARE_POSITION_MAP` y los selectores conservan identidad referencial tras mutaciones en ambos stores. | ✅ PASS |
| 6 | Retrocompatibilidad completa del API de Comparativa | `addPokemon` (`added`/`duplicate`/`full`), `replacePokemon` (`replaced`/`duplicate`/`invalid-index`), `removePokemon` (no-op sin mutar referencia en ID inexistente) y `clearAll` operan sin cambios de contrato vía `@/features/compare/hooks/useCompareStore`. | ✅ PASS |
| 7 | Auditoría de red en toda la suite | `networkCalls === 0` (`0` llamadas a `fetch`, `http.request` ni `https.request`). | ✅ PASS |

---

## 7. Matriz de Validación Manual Recomendada en Emulador (Android / iOS)

*(A ejecutar por el usuario tras integrar el cierre QA)*

1. **Favoritos sincronizados sin red:** Abrir el buscador en Home, buscar *"Pikachu"*, tocar el corazón (pasa a relleno con feedback háptico), abrir `/favorites` y confirmar que aparece con su ilustración oficial HD; volver al buscador y confirmar que el corazón sigue marcado.
2. **Renumeración `1–5` y navegación directa a `/compare`:** En el buscador seleccionar 4 Pokémon (`1, 2, 3, 4`), desmarcar el `2`, verificar renumeración instantánea (`1, 2, 3`), tocar **Comparar (3)** en el pie contextual y comprobar el mismo orden en `/compare`.
3. **Límite de 5 y comportamiento con teclado:** Seleccionar 5 Pokémon, intentar añadir un 6.º y comprobar el banner amable de límite `5` (con auto-cierre a `3.5s` y botón de cierre manual) sin cortar la lista ni ocultar el pie contextual sobre el teclado.
4. **Badge en Home e integridad de `/compare`:** Cerrar el buscador con `3` seleccionados, verificar badge `3/5` en la tarjeta **Comparar** del Home, entrar a `/compare`, abrir el selector interno (`ComparePickerModal`) y confirmar que conserva su diseño limpio sin botones duplicados de favorito/comparar.

---

## 8. Dictamen por Departamento

| Departamento | Ticket | Evaluación | Dictamen |
| :--- | :--- | :--- | :---: |
| `04-platform` | `B16-PLAT-01` | Paridad `517/517` en 10 idiomas, placeholders exactos, `0` vacías, `0` dependencias nuevas. | 🟢 APROBADO |
| `02-data` | `B16-DATA-01` | Promoción limpia de `useCompareStore` a `src/shared/store/`, re-export retrocompatible, `usePokemonSearchActions` 100% sin red y con compuerta `enabled`. | 🟢 APROBADO |
| `03-ui` | `B16-UI-01` | 3 áreas táctiles hermanas sin anidación, ancho fijo `46dp`, ajuste dinámico frente al teclado, paridad claro/oscuro, todos ≤ `180` LOC, `ComparePickerModal` intacto. | 🟢 APROBADO |
| **Gate Global** | **`B16-QA-01`** | **0 errores TS, 18/18 Expo Doctor, DAG acíclico, 7/7 tests offline (`0` HTTP), 0 regresiones.** | **🟢 APROBADO** |

---

## 9. Declaración de Jurisdicción QA

En estricto cumplimiento de `.agent/departments/05-qa.md` y `AGENTS.md`, esta auditoría se ejecutó en modo de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único archivo creado dentro del repositorio es este reporte en `docs/audit/25_CYCLE16_SEARCH_QUICK_ACTIONS_QA.md`.
