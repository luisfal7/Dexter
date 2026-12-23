# 16 — Blueprint del Ciclo 16: Acciones Rápidas en el Buscador Desplegable (Favorito y Comparativa con Orden `1–5`) (`B16-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-22 (Track 1 completado y validado manualmente en emulador)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) · [12_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/12_BLUEPRINT.md) · [13_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/13_BLUEPRINT.md) · [14_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/14_BLUEPRINT.md) · [15_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/15_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 16:** Prefijo único **`B16-`** (`B16-DATA-01`, `B16-PLAT-01`, `B16-UI-01`, `B16-QA-01`)

---

## 1. Objetivo y Estrategia en 1 Track Cohesivo

Incorporar en el buscador desplegable de Pokémon (`PokemonSearchContainer` / `PokemonSearchOverlay`) **dos acciones rápidas de un solo toque** por fila —**Favorito** y **Comparativa con indicador numérico de orden (`1` a `5`)**— junto a un **puente contextual directo a `/compare`** cuando existan `2–5` Pokémon seleccionados y un contador discreto en la tarjeta **Comparar** del Home, garantizando **0 dependencias npm nuevas**, **0 consumo de red desde el buscador**, **0 ciclos de dependencias entre features (DAG estricto)** y **paridad estricta en los 10 idiomas oficiales**.

### Justificación de Estructura en 1 Único Track
Todo el alcance forma una **rebanada vertical cohesiva, acotada y de bajo riesgo**: `0` endpoints nuevos, `0` rutas nuevas, `0` dependencias nuevas, solo `9` llaves i18n nuevas (`508 → 517`) y promoción limpia de un store cliente ya existente (`useCompareStore`) a `src/shared/store/`. Dividir Favorito y Comparativa de una misma fila en dos tracks rompería la ergonomía de la fila sin beneficio técnico; un único Track (`B16-DATA-01` + `B16-PLAT-01` en paralelo → `B16-UI-01` → `B16-QA-01`) entrega la experiencia completa y verificable en un solo Gate QA.

### Índice de Tracks del Ciclo 16

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Promoción DAG-safe de `useCompareStore` a `src/shared/store/` con `togglePokemon` atómico + fachada `usePokemonSearchActions` + fila memoizada `PokemonSearchResultRow` (3 touchables hermanos: abrir ficha, Favorito, Comparativa `1–5`) + banner no intrusivo de límite 5 + pie contextual *Comparar (N)* + insignia discreta en Home (`CategoryCard`) | **P0** | `B16-DATA-01`, `B16-PLAT-01`, `B16-UI-01`, `B16-QA-01` | ✅ **COMPLETADO** (`2026-12-22` · [25_CYCLE16_SEARCH_QUICK_ACTIONS_QA.md](../audit/25_CYCLE16_SEARCH_QUICK_ACTIONS_QA.md) · commits `a45ed76` `B16-PLAT-01`, `252b9e8` `B16-DATA-01`, `eecb4e3` `B16-UI-01`) |

---

## 2. Auditoría Previa en Solo Lectura (Alcance Real, Fronteras y Hallazgos Clave)

Se auditaron `PokemonSearchContainer.tsx`, `PokemonSearchOverlay.tsx`, `PokemonSearchOverlayBody.tsx`, `PokemonSearchOverlay.styles.ts`, `useSearchOverlayHeight.ts`, `usePokemonSearch.ts`, `pokedex.adapter.ts`, `HomeContainer.tsx`, `HomeView.tsx`, `PokemonListContainer.tsx`, `TypeListContainer.tsx`, `ComparePickerModal.tsx`, `CompareContainer.tsx`, `useCompareStore.ts`, `useFavoritesStore.ts`, `useFavorites.ts`, `CategoryCard.tsx`, `src/shared/theme/colors.ts` y `src/shared/platform/index.ts`:

1. **Mapa exacto de todos los buscadores desplegables de Pokémon en Dexter (cero redundancia con `/compare`):**
   - `PokemonSearchContainer` + `PokemonSearchOverlay` se utilizan en **3 pantallas**:
     1. **Home** (`src/features/home/components/HomeContainer.tsx:124`)
     2. **Lista de Pokémon** (`src/features/pokedex/components/PokemonListContainer.tsx:153`)
     3. **Lista de Tipos** (`src/features/pokedex/components/TypeListContainer.tsx:101`)
     En las tres pantallas abre exactamente el mismo desplegable global de Pokémon y navega a `/pokemon/[id]`, por lo que dotar de acciones rápidas a `PokemonSearchContainer` entrega una experiencia uniforme en toda la exploración.
   - **Exclusión natural del selector interno de Comparativa:** `src/features/compare/components/ComparePickerModal.tsx` consume únicamente el hook `usePokemonSearch` dentro de su propio modal dedicado de alta/reemplazo; **no usa `PokemonSearchContainer` ni `PokemonSearchOverlay`**, evitando al 100% redundancias o conflictos visuales dentro de `/compare`.
   - Adicionalmente, `PokemonSearchContainerProps` expondrá `enableQuickActions?: boolean` (por defecto `true`) para que cualquier consumidor futuro de selección única pueda desactivarlas sin duplicar componentes.
2. **Hallazgo crítico de arquitectura (prevención de ciclo `pokedex ↔ compare` en el DAG):**
   - `src/features/compare/components/ComparePickerModal.tsx:11` importa desde `@/features/pokedex` (`compare → pokedex`).
   - Si `src/features/pokedex/` importara `useCompareStore` desde `@/features/compare`, se introduciría una **dependencia circular entre features (`pokedex ↔ compare`)**.
   - **Solución arquitectónica limpia:** Al igual que `useFavoritesStore` y `useLanguageStore` ya residen en `src/shared/store/`, se promueve **`useCompareStore`** (estado puro en memoria Zustand, `0` imports de TanStack Query/RN/Expo) a **`src/shared/store/useCompareStore.ts`**, re-exportándolo desde `src/shared/store/index.ts` y manteniendo `src/features/compare/hooks/useCompareStore.ts` como delegador retrocompatible (`0` cambios en `CompareContainer` ni `useComparePokemon`). El DAG queda estrictamente acíclico: `shared ← pokedex`, `shared ← home`, `shared ← compare` y `compare → pokedex`.
3. **Coherencia de imagen HD y `0` red al marcar Favorito desde búsqueda (`pokedex.adapter.ts:69` vs `useFavoritesStore.ts:144`):**
   - `PokemonSearchResult.imageUrl` usa el sprite pixelado ligero (`getSpriteUrl(id)`) para filas de `36px`, mientras que `FavoritePokemonCard` muestra ilustración oficial HD (`getOfficialArtworkUrl(id)`).
   - Al marcar Favorito desde el buscador, la fachada `usePokemonSearchActions` pasa `imageUrl: getOfficialArtworkUrl(pokemon.id)` (constructor puro de URL en `@/shared/api`, `0 ms`, **`0` llamadas HTTP**). `useFavoritesStore` v2 persiste inmediatamente en `AsyncStorage` con `types: []` y `totalStats: null`; la ficha `/pokemon/[id]` se sincroniza al instante y `/favorites` ya muestra el artwork HD de inmediato e hidrata `types`/`totalStats` en un solo lote diferido únicamente cuando el usuario abre `/favorites`.
4. **Cero llamadas de red de Comparativa desde el buscador:**
   - Tocar el botón de Comparativa en una fila solo llama a `useCompareStore.togglePokemon({ id, name, imageUrl })` en memoria (`< 0.1 ms`, **`0` llamadas HTTP**). `useComparePokemon` (`useQueries`) **nunca se monta fuera de `/compare`**, por lo que elegir 2–5 Pokémon desde el buscador consume exactamente `0` bytes de red hasta que el usuario abre la Comparativa.
5. **Control estricto de LOC antes de editar (`PokemonSearchOverlay.tsx` = 175 LOC, `CategoryCard.tsx` = 189 LOC):**
   - Para mantener todos los archivos UI cómodamente **≤ 180 LOC** sin degradar el cálculo dinámico de altura de teclado del Ciclo 2 (`useSearchOverlayHeight.ts`), se extraen subcomponentes privados de responsabilidad única: `PokemonSearchResultRow.tsx`, `PokemonSearchOverlayStatusBar.tsx`, `PokemonSearchOverlayFooter.tsx` y `CategoryCard.styles.ts`.

---

## 3. Diseño de Experiencia Móvil, Interacción y Rendimiento

### 3.1 Anatomía de Fila con 3 Touchables Hermanos (Cero Toques Accidentales)

Siguiendo el patrón probado en `FavoritePokemonCard.tsx`, cada fila (`PokemonSearchResultRow`) es un `<View>` horizontal de altura uniforme (`60px`) con **3 touchables hermanos independientes** (nunca anidados) para garantizar *hit-testing* exacto en Android e iOS:

```text
┌──────────────────────────────────────────────────────────────────────┐
│ [ Main Touchable (flex: 1, minWidth: 0)        ]  [ ♥ ]  [ ⇄ 2 ]     │
│ │ [Sprite 34px]  #10034 Charizard-Mega-X...    │  36×36   46×36      │
└──────────────────────────────────────────────────────────────────────┘
  ↳ Toque aquí: cierra overlay y abre /pokemon/[id]
                                                     ↳ Toggle Favorito (sin cerrar)
                                                            ↳ Toggle Comparar 1..5 (sin cerrar)
```

1. **Presupuesto horizontal en pantalla estrecha (`360dp`):**
   - Ancho útil del panel: `360 - 32 = 328dp`; con relleno horizontal `12dp × 2` = `304dp`.
   - Área izquierda (`flex: 1, minWidth: 0`): sprite `34×34` (`expo-image` con `recyclingKey` y `cachePolicy="memory-disk"`) + `8dp` margen + texto `#ID Nombre` (`flex: 1, numberOfLines={1}, ellipsizeMode="tail"`), disponiendo de **`~164dp`** reales para nombres largos o formas alternas en los 10 idiomas.
   - Grupo derecho (`flexDirection: 'row', alignItems: 'center', gap: spacing.sm (8dp), marginLeft: spacing.sm (8dp), flexShrink: 0`) con `hitSlop` simétrico de `4dp` en cada lado (`4 + 4 = 8dp`, cero solapamiento entre botones vecinos y área táctil vertical efectiva de `36 + 8 = 44dp` conforme a `metrics.touchTargetMin`).
2. **Símbolo 1 — Favorito (`36×36`, `radii.pill`):**
   - **Inactivo:** `heart-outline` (`Ionicons`, `18px`), fondo `colors.surfaceMuted`, borde `colors.border`, ícono `colors.textMuted`.
   - **Activo:** `heart` relleno (`18px`), fondo `colors.searchActions.favoriteActiveBg`, borde `colors.categories.favorites`, ícono `colors.categories.favorites` (`#FC6C6D`).
   - Feedback táctil sutil con `triggerLightImpact()` desde `@/shared/platform` (`0` deps nuevas).
3. **Símbolo 2 — Comparativa con posición `1`–`5` (píldora de ancho fijo `46×36`, `radii.pill`):**
   - **¿Por qué píldora fija `[⇄ 2]` en lugar de una insignia minúscula superpuesta en una esquina?**
     1. **Cero saltos de layout:** el ancho fijo de `46dp` evita que el nombre del Pokémon brinque hacia la izquierda al pasar de inactivo a numerado.
     2. **Contraste WCAG AA en modo claro y oscuro:** texto blanco puro (`#FFFFFF`) bold (`13px`) + ícono `git-compare` (`15px`) sobre Índigo Cobalto (`#5B6BE1`, contraste `4.78:1`), nítido de un vistazo y sin recortes por `overflow: 'hidden'`.
   - **Disponible (`comparePosition === null`):** ícono centrado `git-compare-outline` (`18px`), fondo `colors.surfaceMuted`, borde `colors.border`, ícono `colors.textMuted` (cuando la comparativa está llena con 5, aplica énfasis atenuado `opacity: 0.55`, pero **permanece tocable** para mostrar el aviso amable de límite en vez de parecer roto).
   - **Seleccionado (`comparePosition` en `1..5`):** fondo sólido `colors.searchActions.compareActiveBg` (`#5B6BE1`), ícono `git-compare` + dígito exacto `1`..`5` en `colors.searchActions.compareActiveText` (`#FFFFFF`).
   - **Renumeración instantánea y coherente:** `buildComparePositionMap(selectedPokemon)` deriva la posición 1-based directamente del índice real en `useCompareStore.selectedPokemon`. Al quitar el `2` de `4`, el antiguo `3` pasa a `2` y el `4` pasa a `3` en el mismo fotograma, idéntico al orden mostrado al abrir `/compare`.

### 3.2 Flujo Continuo, Aviso de Límite 5 y Puente Contextual a Comparar

1. **Flujo ininterrumpido con teclado abierto:**
   - `FlatList` conserva `keyboardShouldPersistTaps="handled"`. Tocar Favorito o Comparativa **nunca** ejecuta `Keyboard.dismiss()`, **nunca** cierra el modal y **nunca** borra `query`, permitiendo encadenar múltiples selecciones o escribir el siguiente Pokémon de inmediato.
2. **Aviso amable de límite máximo (`5` Pokémon) en `PokemonSearchOverlayStatusBar`:**
   - Si `toggleComparePokemon(pokemon)` retorna `'full'`, se activa un aviso compacto justo debajo del buscador (`colors.searchActions.limitBannerBg` / `limitBannerBorder` / `limitBannerText`), con botón `×` opcional y **auto-ocultado a los `3.5 s`** (con limpieza de `setTimeout` en `useEffect`) o de inmediato en cuanto el usuario desmarca cualquiera de los 5 Pokémon, cierra el modal o abre `/compare`.
   - Nunca pierde `query` ni bloquea desmarcar los 5 Pokémon ya incluidos desde la misma lista.
3. **Decisión de producto del arquitecto — Puente rápido contextual a Comparar (2 puntos minimalistas, `0` ruido cuando `compareCount === 0`):**
   - **Punto A — Franja contextual al pie del desplegable (`PokemonSearchOverlayFooter`):**
     - `compareCount === 0`: no se renderiza (`0 px`, apariencia 100% idéntica a la actual).
     - `compareCount === 1`: franja delgada con contador `1 / 5` (`compare.slotsCount`) y pista breve *"Elige 1 Pokémon más para comparar"* (`pokedex.searchQuickActions.compareNeedOneMore`).
     - `compareCount >= 2` (`2..5`): franja compacta con `git-compare` + `X / 5` a la izquierda y botón píldora Índigo Cobalto **"Comparar (N)"** (`pokedex.searchQuickActions.openCompareCta`) a la derecha. Al tocarlo: cierra overlay + oculta teclado + limpia consulta + `router.push('/compare')`.
     - **Integración con altura dinámica del Ciclo 2 (`useSearchOverlayHeight.ts`):** `onStatusBarLayout` (cubre `limitBanner` y/o `metaBar`) y `onFooterLayout` (cubre `PokemonSearchOverlayFooter`) descuentan automáticamente su altura medida de `maxListHeight`, garantizando scroll fluido sobre el teclado en Android e iOS sin recortes.
   - **Punto B — Insignia discreta en la tarjeta *Comparar* del Home (`HomeContainer` + `CategoryCard`):**
     - `CategoryCard` añade `badgeText?: string` opcional (tras extraer `CategoryCard.styles.ts` para reducirlo a `~125` LOC).
     - Cuando `compareCount === 0`, la tarjeta **Comparar** del Home permanece 100% sin cambios. Cuando `compareCount > 0`, muestra una píldora translúcida discreta `X / 5` (`colors.overlayLight` + `colors.textInverse`) junto al ícono y actualiza su `accessibilityLabel` (`home.compareSelectedA11y`).
     - `HomeContainer` suscribe únicamente al selector primitivo `useCompareStore((s) => s.selectedPokemon.length)` (`0` carga al arrancar, `0` re-renders salvo que cambie el número entero).

### 3.3 Rendimiento `O(1)` y Flujo Acíclico de Datos (DAG)

```mermaid
flowchart TD
    FavStore["src/shared/store/useFavoritesStore.ts<br/>AsyncStorage v2 · toggleFavorite + buildFavoriteIdSet (0 HTTP)"]
    CmpStore["src/shared/store/useCompareStore.ts (PROMOVIDO · 0 HTTP · 0 RN/Expo)<br/>selectedPokemon (0..5) · togglePokemon('added'|'removed'|'full') · buildComparePositionMap"]
    Hook["src/features/pokedex/hooks/usePokemonSearchActions.ts<br/>Fachada pura · enabled=isOpen · pasa getOfficialArtworkUrl en favoritos"]
    Search["PokemonSearchContainer -> PokemonSearchOverlay<br/>StatusBar (límite 5 / conteo) · Body (FlatList + getItemLayout) · Footer (Comparar N)"]
    Row["PokemonSearchResultRow (React.memo · props primitivas)<br/>isFavorite: boolean · comparePosition: 1..5 | null · isCompareFull: boolean"]
    Home["HomeContainer -> HomeView -> CategoryCard<br/>Selector primitivo compareCount (0..5) · badge discreto solo si > 0"]
    Compare["src/features/compare/ (re-exporta useCompareStore)<br/>useComparePokemon SOLO se monta al abrir /compare"]

    FavStore --> Hook
    CmpStore --> Hook
    Hook --> Search
    Search --> Row
    CmpStore -. "solo entero length" .-> Home
    CmpStore --> Compare
    Search -. "Compare (N) -> /compare" .-> Compare
```

- **Aislamiento de re-renderizados (`React.memo` con props primitivas):** `PokemonSearchOverlayBody` pasa a cada `PokemonSearchResultRow` valores primitivos (`isFavorite: boolean`, `comparePosition: number | null`, `isCompareFull: boolean`) y callbacks estables (`useCallback`). Al marcar un Favorito solo se re-renderiza esa fila; al quitar el `2` de `4` solo se re-renderizan los 3 Pokémon afectados (`2`, `3`, `4`), manteniendo `60fps` incluso con 50 resultados y teclado activo.
- **`getItemLayout` en `FlatList`:** Con altura uniforme de fila (`RESULT_ROW_HEIGHT = 60`), el desplazamiento y la medición inicial de la lista virtualizada se resuelven en `O(1)`.
- **Trabajo cero en reposo:** `usePokemonSearchActions(isOpen && enableQuickActions)` retorna constantes vacías estables (`EMPTY_FAVORITE_ID_SET`, `EMPTY_COMPARE_POSITION_MAP`) cuando el modal está cerrado, y no re-calcula al escribir cada tecla en `query`.

---

## 4. Tickets Atómicos Priorizados — Ciclo 16 (Track 1)

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B16-DATA-01<br/>(02-data — promover useCompareStore a shared/store + togglePokemon + usePokemonSearchActions)"]
    P1["B16-PLAT-01<br/>(04-platform — 9 llaves en 10 idiomas · 508 -> 517)"]
    U1["B16-UI-01<br/>(03-ui — tokens + CategoryCard badge + Home + Row/StatusBar/Footer/Overlay)"]
    Q1["B16-QA-01<br/>(05-qa — Gate QA Ciclo 16)"]

    D1 --> U1
    P1 --> U1
    U1 --> Q1
```

*(Los tickets `B16-DATA-01` y `B16-PLAT-01` son 100% paralelizables.)*

---

### `B16-DATA-01` — [P0] Promoción DAG-safe de `useCompareStore` a `src/shared/store/`, `togglePokemon` atómico y fachada `usePokemonSearchActions`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B16-PLAT-01`)
- **Archivos a crear/modificar:**
  - `src/shared/store/useCompareStore.ts` *(nuevo — mueve la implementación de `useCompareStore`, `MIN_COMPARE_SLOTS`, `MAX_COMPARE_SLOTS`, `CompareSelectionSummary`, `CompareAddResult`, `CompareReplaceResult`, añade `CompareToggleResult = 'added' | 'removed' | 'full'`, acción atómica `togglePokemon(pokemon): CompareToggleResult` y helper puro `buildComparePositionMap(selectedPokemon): ReadonlyMap<number, number>`)*
  - `src/shared/store/useFavoritesStore.ts` *(añadir helper puro `buildFavoriteIdSet(favorites): ReadonlySet<number>`)*
  - `src/shared/store/index.ts` *(exportar `useCompareStore`, constantes, tipos, `buildComparePositionMap` y `buildFavoriteIdSet`)*
  - `src/features/compare/hooks/useCompareStore.ts` *(convertir en re-export limpio desde `@/shared/store` manteniendo 100% compatibilidad de `@/features/compare`)*
  - `src/features/compare/hooks/index.ts` *(re-exportar también `buildComparePositionMap` y `CompareToggleResult` si aplica, preservando todos los exports existentes)*
  - `src/features/compare/types/compare.types.ts` y `types/index.ts` *(re-exportar `CompareAddResult`, `CompareReplaceResult`, `CompareToggleResult`, `CompareSelectionSummary` desde `@/shared/store` evitando duplicación de tipos)*
  - `src/features/pokedex/hooks/usePokemonSearchActions.ts` *(nuevo — hook fachada puro que recibe `enabled?: boolean = true`, conecta `useFavoritesStore` + `useCompareStore`, usa constantes estables vacías cuando `enabled === false`, expone `favoriteIds`, `comparePositions`, `compareCount`, `maxCompareSlots`, `isCompareFull`, `toggleFavoritePokemon` inyectando `getOfficialArtworkUrl(pokemon.id)` y `toggleComparePokemon` delegando en `togglePokemon`)*
  - `src/features/pokedex/hooks/index.ts` *(exportar `usePokemonSearchActions` y `type UsePokemonSearchActionsReturn`)*
- **Criterios de aceptación:**
  - **0 dependencias circulares** entre `pokedex` y `compare` (`src/features/pokedex/` tiene `0` imports de `@/features/compare`).
  - `togglePokemon` es 100% atómico: añade (`'added'`), quita renumerando instantáneamente los restantes (`'removed'`) o rechaza al 6.º sin mutar estado (`'full'`).
  - `toggleFavoritePokemon` inyecta `getOfficialArtworkUrl(pokemon.id)` sin disparar ninguna llamada HTTP y sincroniza inmediatamente `useFavoritesStore`.
  - **0 llamadas HTTP**, **0 imports RN/Expo**, **0 `any`**, `npx tsc --noEmit` limpio, **46/46 barrels `.ts` puros** sin crear barrels innecesarios y **100% comentarios EN/ES**.

---

### `B16-PLAT-01` — [P0] Diccionario de Acciones Rápidas en Buscador y Accesibilidad Home en los 10 Idiomas Oficiales (`508 → 517`)
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B16-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica (reutilizando `compare.slotsCount` `"{{count}} / {{max}}"` y `common.close` sin duplicar):**
  - Añadir exactamente **9 llaves nuevas** con paridad estricta en los 10 diccionarios JSON (`508 + 9 = 517` llaves hoja):
    1. `home.compareSelectedA11y` *(ej. EN `"Compare, {{count}} of {{max}} selected"`, ES `"Comparar, {{count}} de {{max}} seleccionados"`)*
    2. `pokedex.searchQuickActions.addFavorite` *(`"Add {{name}} to favorites"`)*
    3. `pokedex.searchQuickActions.removeFavorite` *(`"Remove {{name}} from favorites"`)*
    4. `pokedex.searchQuickActions.addCompare` *(`"Add {{name}} to comparison"`)*
    5. `pokedex.searchQuickActions.removeCompareAtPosition` *(`"Remove {{name}} from comparison, slot {{position}}"`)*
    6. `pokedex.searchQuickActions.compareLimitReached` *(`"Max {{max}} Pokémon reached — tap any numbered item to remove it"`)*
    7. `pokedex.searchQuickActions.compareNeedOneMore` *(`"Select 1 more Pokémon to compare"`)*
    8. `pokedex.searchQuickActions.openCompareCta` *(`"Compare ({{count}})"` — compacto para pantallas `360dp`)*
    9. `pokedex.searchQuickActions.openCompareA11y` *(`"Open comparison with {{count}} Pokémon"`)*
- **Criterios de aceptación:**
  - Paridad estricta **517/517 llaves hoja** en los 10 diccionarios JSON, `0` cadenas vacías, placeholders (`{{name}}`, `{{position}}`, `{{count}}`, `{{max}}`) idénticos en los 10 idiomas, etiquetas compactas para `360dp`, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B16-UI-01` — [P0] Acciones Rápidas en Fila del Buscador, Aviso de Límite 5, Pie Contextual *Comparar (N)* e Insignia en Home
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B16-DATA-01`, `B16-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir bloque `searchActions: { favoriteActiveBg, compareActiveBg, compareActiveText, limitBannerBg, limitBannerBorder, limitBannerText, footerBg }` con paridad completa en `ColorPalette`, `lightColors` y `darkColors`)*
  - `src/shared/components/CategoryCard.styles.ts` *(nuevo, privado — extrae el `StyleSheet` de `CategoryCard.tsx` y añade estilo del badge translúcido discreto)*
  - `src/shared/components/CategoryCard.tsx` *(≤ 135 LOC — añadir prop opcional `badgeText?: string` visible solo cuando se proporciona; `src/shared/components/index.ts` mantiene privado `.styles.ts`)*
  - `src/features/home/components/HomeContainer.tsx` y `HomeView.tsx` *(≤ 150 / ≤ 178 LOC — leer selector primitivo `compareCount` desde `@/shared/store`, pasar `badgeText` y `accessibilityLabel` a la tarjeta Comparar únicamente cuando `compareCount > 0`)*
  - `src/features/pokedex/components/PokemonSearchResultRow.tsx` y `.styles.ts` *(nuevos, privados, ≤ 155 / ≤ 120 LOC — fila memoizada de altura fija `60px` con 3 touchables hermanos: cuerpo principal abriendo ficha, botón Favorito `36×36` y píldora Comparativa fija `46×36` mostrando `git-compare-outline` disponible o fondo `#5B6BE1` + `git-compare` + dígito `1`–`5` blanco)*
  - `src/features/pokedex/components/PokemonSearchOverlayStatusBar.tsx` *(nuevo, privado, ≤ 90 LOC — muestra aviso amable de límite 5 con cierre opcional y/o el conteo `hasMore`, midiendo su altura combinada vía `onLayout`)*
  - `src/features/pokedex/components/PokemonSearchOverlayFooter.tsx` *(nuevo, privado, ≤ 100 LOC — oculto si `compareCount === 0`; muestra pista `1/5` si `compareCount === 1`; muestra `X / 5` + botón píldora `Compare (N)` si `compareCount >= 2`)*
  - `src/features/pokedex/components/useSearchOverlayHeight.ts` *(≤ 135 LOC — incorporar `hasStatusBar`, `hasFooter`, `onStatusBarLayout` y `onFooterLayout` restando ambas alturas de `maxListHeight` para preservar el ajuste dinámico al teclado del Ciclo 2)*
  - `src/features/pokedex/components/PokemonSearchOverlayBody.tsx` *(≤ 145 LOC — usar `PokemonSearchResultRow`, `getItemLayout` `O(1)` y pasar `extraData` memoizado + props primitivas por fila)*
  - `src/features/pokedex/components/PokemonSearchOverlay.tsx` y `.styles.ts` *(≤ 165 / ≤ 160 LOC — ensamblar cabecera, `PokemonSearchOverlayStatusBar`, `PokemonSearchOverlayBody` y `PokemonSearchOverlayFooter`)*
  - `src/features/pokedex/components/PokemonSearchContainer.tsx` *(≤ 165 LOC — conectar `usePokemonSearchActions(isOpen && enableQuickActions)`, feedback háptico ligero `triggerLightImpact()`, temporizador limpiado de `3.5 s` para el aviso de límite 5, cierre + navegación a `/compare` en `handleOpenCompare` y prop opcional `enableQuickActions?: boolean = true`)*
- **Criterios de aceptación:**
  - Todos los archivos nuevos y modificados **≤ 180 LOC** (incluido `CategoryCard.tsx`), `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `expo-image` exclusivo, `0` imports `../services` en `03-ui`, `0` imports de `@/features/compare` desde `pokedex` ni `home`, **46/46 barrels `.ts` puros** (todos los nuevos subcomponentes y `.styles.ts` privados), `npx tsc --noEmit` limpio y **100% comentarios EN/ES**.

---

### `B16-QA-01` — [P0] Gate QA del Ciclo 16 — Acciones Rápidas del Buscador, Renumeración `1–5`, Cero Red y Multi-Idioma
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B16-UI-01`
- **Entregable:** `docs/audit/25_CYCLE16_SEARCH_QUICK_ACTIONS_QA.md`
- **Protocolo de verificación:**
  1. **CLI y dependencias:** `npx tsc --noEmit` (`0` errores), `npx expo-doctor --verbose` (`18/18` checks), `git diff blueprint-15-complete..HEAD -- package.json package-lock.json app.json` (**0 dependencias npm nuevas**).
  2. **Auditoría AST/estática global y DAG:**
     - `0` imports desde `@/features/compare` en `src/features/pokedex/` y `src/features/home/` (DAG 100% acíclico).
     - `0` llamadas a `useComparePokemon` fuera de `src/features/compare/` (**0 consumo de red de comparativa desde el buscador o Home**).
     - `0` cambios en `ComparePickerModal.tsx` (cero redundancia/conflictos en `/compare`).
     - **46/46 barrels `.ts` puros**, todos los archivos UI modificados/creados **≤ 180 LOC** (verificando `CategoryCard.tsx`, `HomeView.tsx`, `PokemonSearchOverlay.tsx`, `PokemonSearchContainer.tsx` y `PokemonSearchResultRow.tsx`), `0` `any`, `0` colores/textos JSX hardcodeados, `0` RN/Expo en `02-data`, `expo-image` exclusivo y **100% comentarios EN/ES**.
  3. **Paridad multi-idioma (`517/517`):** verificar exactamente **517/517 llaves hoja** en los **10 diccionarios JSON**, `0` vacías, placeholders idénticos y **9/9 llaves nuevas consumidas literalmente** (`0` huérfanas).
  4. **Suite Node offline (cobertura completa de los 6 casos borde):**
     - Alternar repetidamente el mismo Pokémon en Favoritos y Comparativa (idempotencia y sincronización de estado).
     - Añadir 4 Pokémon (`1, 2, 3, 4`), quitar el `2` y verificar renumeración instantánea (`1 → 1`, `3 → 2`, `4 → 3`) en `buildComparePositionMap` y orden exacto en `useCompareStore.selectedPokemon`.
     - Llenar los 5 slots, intentar añadir un 6.º (`'full'`, estado inalterado), quitar uno de los 5 (`'removed'`) y añadir el 6.º (`'added'` en posición `5`).
     - Verificar que `buildFavoriteIdSet` + `buildComparePositionMap` reflejan estado preexistente antes de abrir el buscador y que `toggleFavorite` desde búsqueda guarda `getOfficialArtworkUrl(id)` compatible con esquema v2 sin disparar peticiones HTTP.
     - Verificar cero regresiones en `src/features/compare/hooks/useCompareStore.ts` (`addPokemon`, `removePokemon`, `replacePokemon`, `clearAll`).
  5. **Matriz de validación manual en emulador Android / iOS:**
     - **Caso 1 (Toques independientes y flujo continuo con teclado):** Buscar `"char"` desde Home, marcar Favorito y Comparar en varios resultados comprobando que el teclado permanece abierto, `query` no se borra y tocar el nombre sigue abriendo `/pokemon/[id]` sin falsos disparos.
     - **Caso 2 (Orden `1–5`, renumeración y límite 5):** Marcar 5 Pokémon (`1`..`5`), intentar marcar un 6.º verificando aviso amable no intrusivo, quitar el `2` viendo `3→2`, `4→3`, `5→4` al instante, y añadir el nuevo como `5`.
     - **Caso 3 (Sincronización total y viaje a Comparar):** Pulsar el botón contextual `Comparar (N)` en el pie del desplegable comprobando que `/compare` abre con los `N` Pokémon en el mismo orden numerado; confirmar la insignia `N/5` en el Home y la sincronización instantánea en `/favorites` y `/pokemon/[id]`.
     - **Caso 4 (Estabilidad en `360dp`, 10 idiomas, modo claro/oscuro y cero regresiones):** Probar formas alternas largas (`#10034 Charizard-Mega-X`), comprobar contraste del dígito `1–5` en modo claro y oscuro, validar en buscadores de Home / Tipos / Lista de Pokémon y verificar `ComparePickerModal` intacto dentro de `/compare`.

---

## 5. Criterios de Cierre del Ciclo 16

El Ciclo 16 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. `B16-DATA-01`, `B16-PLAT-01` y `B16-UI-01` hayan aprobado el Gate QA `B16-QA-01` (`docs/audit/25_CYCLE16_SEARCH_QUICK_ACTIONS_QA.md`) con `0` errores TS, `18/18` `expo-doctor`, **0 dependencias npm nuevas**, **46/46 barrels `.ts` puros**, **517/517 llaves × 10 idiomas** (`0` huérfanas), DAG acíclico verificado y suite de casos borde en verde.
2. El usuario confirme la validación manual en emulador Android/iOS (acciones rápidas sin toques accidentales, flujo continuo con teclado, orden `1–5` y renumeración, límite 5, puente contextual a `/compare`, sincronización con Favoritos/Home y cero regresiones).
