# 02 — Blueprint del Ciclo 2: Evolución, Estabilidad Móvil y Plan de Tickets (`B2-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-12 (Tracks 1 y 2 completados y validados en Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documento precedente:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) *(COMPLETADO Y ARCHIVADO)* · [04_PHASE3_FINAL_QA.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/audit/04_PHASE3_FINAL_QA.md) *(Release Gate APROBADO)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 2:** Prefijo único **`B2-`** (`B2-DATA-XX`, `B2-UI-XX`, `B2-PLAT-XX`, `B2-QA-XX`)

---

## 1. Objetivo del Ciclo 2

Con la arquitectura Feature-First saneada y certificada tras el Ciclo 1 (`src/shared/` + 7 features + 9 rutas wrapper en `app/`), el **Ciclo 2** se enfoca en resolver incidencias reales detectadas en pruebas sobre dispositivo móvil (Android/iOS) y evolucionar la calidad de interacción sin romper las fronteras departamentales ni los estándares de `AGENTS.md`.

### Índice de Tracks del Ciclo 2

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Fix definitivo de scroll y UX del buscador Pokémon en Android (Home, Types y PokemonList) | **P0** | `B2-DATA-01`, `B2-PLAT-01`, `B2-UI-01`, `B2-UI-02`, `B2-QA-01` | ✅ **COMPLETADO** (`2026-12-12` · [05_CYCLE2_SEARCH_QA.md](../audit/05_CYCLE2_SEARCH_QA.md)) |
| **Track 2** | Altura dinámica ajustada al contenido en el *Search Overlay Modal* con tope responsivo al teclado (Android/iOS) | **P1** | `B2-UI-03`, `B2-UI-04`, `B2-QA-02` | ✅ **COMPLETADO** (`2026-12-12` · [06_CYCLE2_OVERLAY_HEIGHT_QA.md](../audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md)) |

---

## 2. Track 1 — Diagnóstico de Causa Raíz: Bloqueo de Scroll en el Buscador de Home (Android) — ✅ COMPLETADO

> **Cierre de Track 1 (2026-12-12):** ✅ **COMPLETADO Y VERIFICADO.** Todos los tickets (`B2-DATA-01` `9fd40bb`, `B2-PLAT-01` `0afc95a`, `B2-UI-01` / `B2-UI-02` `c89ca18`) fueron integrados, aprobados por el Gate QA `B2-QA-01` en [05_CYCLE2_SEARCH_QA.md](../audit/05_CYCLE2_SEARCH_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, 175/175 llaves EN/ES, 33/33 barrels `.ts` puros) y **confirmados manualmente en dispositivo Android** (scroll fluido en resultados de búsqueda, navegación al primer toque y cierre nativo sin colisiones).

### 2.1 Síntoma Reportado
En la pantalla principal (**Home**), al escribir letras en el buscador de Pokémon (por ejemplo `"ka"`), el desplegable de coincidencias aparece en pantalla, pero **en Android es imposible hacer scroll vertical** para ver el resto de los resultados.

### 2.2 Jerarquía Actual Auditada (Solo Lectura)

```text
GestureHandlerRootView (flex: 1)                          [app/_layout.tsx:24]
  └─ View (styles.container, flex: 1)                     [HomeView.tsx:40]
       ├─ SafeAreaView (styles.safeArea, flex: 1)         [HomeView.tsx:54]
       │    └─ ScrollView (vertical, sin nestedScrollEnabled) [HomeView.tsx:55]
       │         └─ View (searchBarSlot, zIndex: 10, altura = 50px) [HomeView.tsx:63]
       │              └─ View (wrapper, zIndex: 100, altura = 50px)  [PokemonSearchBar.tsx:92]
       │                   ├─ View (inputContainer, height: 50)     [PokemonSearchBar.styles.ts:28]
       │                   └─ View (dropdown, position: 'absolute', top: 54, maxHeight: 350,
       │                            overflow: 'hidden', onStartShouldSetResponder={() => true})
       │                        └─ ScrollView (list: { flex: 1 }, nestedScrollEnabled) [L135]
       │                             └─ results.map(...) (20 filas ≈ 1,100px)
       └─ BottomSheet (PokemonNewsSheet, snapPoints: ['25%', '90%']) [HomeView.tsx:111]
```

### 2.3 Causas Raíz Identificadas (5 Factores Compuestos)

La auditoría del código fuente confirma que el bloqueo no se debe a un único atributo faltante, sino a **cuatro causas estructurales en UI/layout/plataforma en Android** más una **limitación en la capa de datos**:

1. **Causa Raíz Principal #1 — Recorte táctil nativo de `ViewGroup` en Android fuera de los límites del padre (`PokemonSearchBar.tsx:92,134`, `PokemonSearchBar.styles.ts:24-28,47-58`, `HomeView.tsx:63`):**
   - `styles.wrapper` y `styles.searchBarSlot` no tienen altura expandida; su caja de layout en Yoga mide únicamente `metrics.buttonHeight` (**50px**).
   - `styles.dropdown` se posiciona con `position: 'absolute'`, `top: 54` (`DROPDOWN_TOP_OFFSET`) y `maxHeight: 350`, quedando **100% fuera del rectángulo delimitador (`y: 0..50`) de sus contenedores padre**.
   - En Android (incluso bajo la Nueva Arquitectura / Fabric `newArchEnabled: true`), `ViewGroup.dispatchTouchEvent` **recorta el *hit-testing* táctil a los límites del padre**. Aunque el desplegable se pinte visualmente por encima (`elevation: 5`), los gestos de arrastre vertical en `y: 54..404` no se despachan al `ScrollView` interno y caen sobre las vistas subyacentes.
   - **Impacto colateral detectado:** El mismo defecto afecta también a `TypeListContainer.tsx:100-115` y `PokemonListView.tsx:81-106`, donde `PokemonSearchContainer` desborda un `searchContainer` de 50px sobre un `FlatList` sin `zIndex` ni `elevation`.

2. **Causa Raíz #2 — Conflicto Yoga/Android: `flex: 1` dentro de un padre absoluto sin `height` explícito (`PokemonSearchBar.styles.ts:47-66`):**
   - `styles.dropdown` define solo `maxHeight: 350` y `overflow: 'hidden'` (sin `height` fijo ni padre con `flex: 1`).
   - El `<ScrollView>` interno (`styles.list`) usa `flex: 1` junto con `contentContainerStyle={{ flexGrow: 1 }}`. Sin una restricción real de altura en el padre absoluto, el `ScrollView` no calcula correctamente el viewport desplazable y queda recortado contra `overflow: 'hidden'`.

3. **Causa Raíz #3 — `ScrollView` vertical anidado y captura manual del *responder* (`HomeView.tsx:55-59`, `PokemonSearchBar.tsx:134-141`):**
   - `HomeView.tsx:55` envuelve toda la vista (incluido el buscador) en un `<ScrollView>` vertical que **no declara `nestedScrollEnabled`** ni deshabilita el scroll cuando el desplegable está abierto. En Android, el `ReactScrollView` padre intercepta el arrastre vertical (`onInterceptTouchEvent`) antes que el hijo.
   - `PokemonSearchBar.tsx:134` añade `onStartShouldSetResponder={() => true}` sobre el `<View>` envoltorio del dropdown, interfiriendo con la negociación de gestos táctiles del `ScrollView` interno.

4. **Causa Raíz #4 — Oclusión por teclado blando y colisión con `PokemonNewsSheet` en Android (`HomeView.tsx:111`, `PokemonNewsSheet.tsx:22,97-104`, `app.json:18-25`):**
   - `PokemonNewsSheet` (`@gorhom/bottom-sheet`, `snapPoints: ['25%', '90%']`) se monta **después** de `<SafeAreaView>` en `HomeView`, operando en una capa superior gestionada por `react-native-gesture-handler`.
   - `app.json` activa `edgeToEdgeEnabled: true` pero omite `android.softwareKeyboardLayoutMode`. Al abrirse el teclado blando en Android, el viewport disponible encima del teclado se reduce y `PokemonNewsSheet` asciende sobre el área inferior del desplegable de 350px, tapando resultados y capturando gestos.

5. **Causa Raíz Secundaria (Capa de Datos & UX) — Truncamiento silencioso y estados ignorados (`pokedex.adapter.ts:21,148-178`, `usePokemonSearch.ts:23-55`, `PokemonSearchContainer.tsx:30`):**
   - `filterAndRankSearchResults` corta silenciosamente en `MAX_SEARCH_RESULTS = 20` (consultas cortas como `"ka"` superan las 40 coincidencias en PokéAPI) sin informar `totalMatches` ni `hasMore`.
   - `PokemonSearchContainer.tsx:30` ignora `isLoading`, `isError` y `refetch` del hook fachada, y `PokemonSearchBar.tsx:66-67` oculta el desplegable cuando `results.length === 0`, dejando al usuario sin estado vacío ni recuperación ante error.

---

## 3. Decisión Arquitectónica para Track 1: Patrón *Search Overlay Modal* Virtualizado

En lugar de parchear `zIndex`, `elevation`, `onStartShouldSetResponder` o `ScrollView` anidados (frágiles bajo Android Fabric + `edgeToEdgeEnabled` + `@gorhom/bottom-sheet`), se adopta el patrón **Search Overlay Modal** dentro de `src/features/pokedex/components/`:

```mermaid
flowchart TD
    Host["HomeView / TypeListContainer / PokemonListView<br/>Muestra el trigger visual compacto de 50px (sin position absolute)"]
    Tap["Toque del usuario en la barra de búsqueda"]
    Modal["PokemonSearchOverlay (subcomponente privado de pokedex)<br/>Modal transparent + statusBarTranslucent + onRequestClose"]
    Backdrop["Backdrop scrim (colors.overlay) -> cierra al tocar fuera"]
    KAV["SafeAreaView + KeyboardAvoidingView (flex: 1)"]
    Input["Barra activa con TextInput autoFocus + botón limpiar + botón cerrar"]
    Meta["Contador opcional (Showing X of Y) / LoadingState / Error+Retry / EmptyState"]
    List["FlatList virtualizado (flex: 1, keyboardShouldPersistTaps='handled',<br/>keyboardDismissMode='on-drag', expo-image)"]

    Host --> Tap --> Modal
    Modal --> Backdrop
    Modal --> KAV
    KAV --> Input
    KAV --> Meta
    KAV --> List
```

### Por qué esta solución resuelve las 5 causas de raíz
1. **0 clipping táctil en Android:** El `FlatList` vive dentro de un `Modal` nativo con jerarquía `flex: 1` y límites reales de pantalla (nunca desborda un padre de 50px).
2. **0 `ScrollView` anidado:** Desaparece la competencia de gestos con el `ScrollView` de `HomeView` y con los `FlatList` de `TypeListContainer` y `PokemonListView`.
3. **0 colisión con `PokemonNewsSheet`:** El `Modal` nativo se renderiza en una ventana superior al `@gorhom/bottom-sheet`, evitando que el sheet tape resultados o intercepte gestos con el teclado abierto.
4. **Viewport dinámico sobre el teclado + virtualización:** `KeyboardAvoidingView` + `FlatList` con altura real garantizan scroll fluido a 60fps hasta el último ítem en cualquier resolución Android/iOS, permitiendo elevar el límite de resultados a `50` sin penalizar el render inicial.
5. **Encapsulamiento Feature-First intacto:** `PokemonSearchOverlay` es un subcomponente **privado** dentro de `src/features/pokedex/components/` (no se expone en `src/features/pokedex/index.ts`), manteniendo estable el contrato público de `PokemonSearchContainer`.

---

## 4. Tickets Atómicos Priorizados — Ciclo 2 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B2-DATA-01<br/>(02-data)"]
    P1["B2-PLAT-01<br/>(04-platform)"]
    U1["B2-UI-01<br/>(03-ui)"]
    U2["B2-UI-02<br/>(03-ui)"]
    Q1["B2-QA-01<br/>(05-qa — Gate)"]

    D1 --> U1
    P1 --> U1
    U1 --> U2
    U2 --> Q1
```

---

### 4.1 Departamento `02-data` (*Data & API Engineer*)

#### `B2-DATA-01` — [P0] ✅ COMPLETADO (`9fd40bb`) — Enriquecer el contrato de búsqueda Pokémon con metadatos de conteo y límite apto para lista virtualizada
- **Jurisdicción:** `src/features/pokedex/types/**`, `src/features/pokedex/services/**`, `src/features/pokedex/hooks/**`
- **Dependencias:** Ninguna (puede ejecutarse en paralelo con `B2-PLAT-01`).
- **Archivos en alcance:**
  - `src/features/pokedex/types/pokedex.types.ts`
  - `src/features/pokedex/services/pokedex.adapter.ts`
  - `src/features/pokedex/hooks/usePokemonSearch.ts`
- **Tareas:**
  1. Elevar `MAX_SEARCH_RESULTS` de `20` a **`50`** en `pokedex.adapter.ts` (constante nombrada y configurable por parámetro) para aprovechar el nuevo `FlatList` virtualizado y mostrar listas completas en consultas como `"ka"`.
  2. Definir el contrato tipado `PokemonSearchOutput` (`{ items: PokemonSearchResult[]; totalMatches: number; hasMore: boolean }`) en `pokedex.types.ts` y actualizar `filterAndRankSearchResults` (o crear un helper limpio preservando compatibilidad interna) para retornar las coincidencias totales antes del `.slice(0, maxResults)` y `hasMore: totalMatches > items.length`.
  3. Exponer `totalMatches: number` y `hasMore: boolean` en `UsePokemonSearchReturn` dentro de `usePokemonSearch.ts`, manteniendo `results`, `isLoading`, `isError`, `error` y `refetch`.
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` usos de `any`).
  - `usePokemonSearch('ka')` retorna hasta `50` resultados ordenados (prefijo primero, luego por `id`), con `totalMatches` exacto y `hasMore` booleano.
  - 0 imports de React Native o Expo en `types/`, `services/` y `hooks/`.
  - 100% comentarios bilingües (`// English:` / `// Español:`).

---

### 4.2 Departamento `04-platform` (*Expo Platform Engineer*)

#### `B2-PLAT-01` — [P0] ✅ COMPLETADO (`0afc95a`) — Configurar modo de teclado Android en `app.json` y añadir llaves `i18next` de búsqueda
- **Jurisdicción:** `app.json`, `src/shared/i18n/**`
- **Dependencias:** Ninguna (puede ejecutarse en paralelo con `B2-DATA-01`).
- **Archivos en alcance:**
  - `app.json`
  - `src/shared/i18n/locales/en.json`
  - `src/shared/i18n/locales/es.json`
- **Tareas:**
  1. Configurar explícitamente `"softwareKeyboardLayoutMode": "resize"` dentro de `expo.android` en `app.json` para garantizar un redimensionamiento determinista del viewport sobre el teclado blando en Android junto con `edgeToEdgeEnabled: true` y `KeyboardAvoidingView`.
  2. Añadir con paridad exacta EN/ES en `en.json` y `es.json` dentro de `pokedex`:
     - `pokedex.searchHint`: `"Type a Pokémon name or #ID"` / `"Escribe el nombre o #ID de un Pokémon"`
     - `pokedex.searchResultsCount`: `"Showing {{shown}} of {{total}} matches"` / `"Mostrando {{shown}} de {{total}} coincidencias"`
     - `pokedex.searchError`: `"Could not load Pokémon search index."` / `"No se pudo cargar el índice de búsqueda Pokémon."`
- **Criterios de aceptación:**
  - `npx expo-doctor --verbose` mantiene **18/18 checks aprobados**.
  - Paridad total de llaves entre `en.json` y `es.json`; `npx tsc --noEmit` en **0 errores**.
  - Sin cambios en `src/features/**` ni lógica en `app/**`.

---

### 4.3 Departamento `03-ui` (*UI/UX Specialist*)

#### `B2-UI-01` — [P0] ✅ COMPLETADO (`c89ca18`) — Migrar `PokemonSearchBar` al patrón *Search Overlay Modal* con `FlatList` virtualizado
- **Jurisdicción:** `src/features/pokedex/components/**`
- **Dependencias:** `B2-DATA-01`, `B2-PLAT-01`.
- **Archivos en alcance:**
  - `src/features/pokedex/components/PokemonSearchBar.tsx`
  - `src/features/pokedex/components/PokemonSearchBar.styles.ts`
  - `src/features/pokedex/components/PokemonSearchOverlay.tsx` *(nuevo subcomponente privado)*
  - `src/features/pokedex/components/PokemonSearchOverlay.styles.ts` *(nuevo archivo de estilos privado)*
  - `src/features/pokedex/components/PokemonSearchContainer.tsx`
- **Tareas:**
  1. Convertir `PokemonSearchBar.tsx` en un trigger compacto presentacional puro (idéntico visualmente a la barra pill actual de 50px, accesible como botón de búsqueda) que al presionarse invoca `onOpenSearch`, eliminando por completo `styles.dropdown` (`position: 'absolute'`), `onStartShouldSetResponder={() => true}` y el `<ScrollView>` anidado.
  2. Crear `PokemonSearchOverlay.tsx` + `PokemonSearchOverlay.styles.ts` (privados, **no** exportados en `components/index.ts` ni en `pokedex/index.ts`):
     - Renderiza `<Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>`.
     - Incluye backdrop scrim con token `colors.overlay` para cerrar al tocar fuera y botón explícito de cierre/cancelación (`t('common.cancel')` / `t('common.close')`).
     - Envuelve el panel en `SafeAreaView` + `KeyboardAvoidingView` (`behavior={Platform.OS === 'ios' ? 'padding' : 'height'}`) con contenedor `flex: 1` de límites reales.
     - Incluye `TextInput` con `autoFocus`, botón limpiar, indicador opcional `t('pokedex.searchResultsCount', { shown, total })` cuando `hasMore` es `true`, y manejo de estados:
       - `query.trim().length === 0` → pista inicial `t('pokedex.searchHint')`.
       - `isLoading` → `LoadingState` (`@/shared/components`).
       - `isError` → estado de error con `t('pokedex.searchError')` y botón `t('common.retry')`.
       - `results.length === 0` → `EmptyState` con `t('common.noResults')`.
     - Renderiza los resultados con **`FlatList`** virtualizado (`style={{ flex: 1 }}`, `keyboardShouldPersistTaps="handled"`, `keyboardDismissMode="on-drag"`, `showsVerticalScrollIndicator`, `initialNumToRender`, `maxToRenderPerBatch`) usando **`expo-image`** exclusivamente.
  3. Actualizar `PokemonSearchContainer.tsx` para gestionar `isOpen` y `query`, consumir `{ results, totalMatches, hasMore, isLoading, isError, refetch }` de `usePokemonSearch(query)`, y conectar `PokemonSearchBar` + `PokemonSearchOverlay` manteniendo intacta la interfaz pública `PokemonSearchContainerProps`.
- **Criterios de aceptación:**
  - En Android, escribir `"ka"` en Home permite hacer scroll vertical continuo hasta el final de la lista sin interferencia del `ScrollView` de Home, de `PokemonNewsSheet` ni del teclado.
  - Al tocar cualquier resultado tras desplazarse, el teclado y el overlay se cierran en el primer toque y se navega a `/pokemon/[id]`.
  - Cada archivo nuevo/modificado ≤ **180 LOC**, `0` `any`, `0` colores hardcodeados (solo tokens `@/shared/theme`), uso exclusivo de `expo-image`, `0` llamadas a API/TanStack Query en componentes presentacionales, comentarios 100% bilingües EN/ES.
  - `PokemonSearchOverlay` permanece privado (no re-exportado en `src/features/pokedex/index.ts`).

#### `B2-UI-02` — [P1] ✅ COMPLETADO (`c89ca18`) — Limpiar workarounds de apilamiento (`zIndex`) en pantallas anfitrionas del buscador
- **Jurisdicción:** `src/features/home/components/**`, `src/features/pokedex/components/**`
- **Dependencias:** `B2-UI-01`.
- **Archivos en alcance:**
  - `src/features/home/components/HomeView.styles.ts`
  - `src/features/home/components/HomeView.tsx` *(solo verificación/ajuste si aplica)*
  - `src/features/pokedex/components/TypeListContainer.tsx` *(solo verificación de slot de búsqueda)*
  - `src/features/pokedex/components/PokemonListView.tsx` *(solo verificación de slot de búsqueda)*
- **Tareas:**
  1. Retirar la constante y propiedad obsoleta `SEARCH_BAR_Z_INDEX` en `HomeView.styles.ts:12,69` ya que el desplegable ya no depende de apilamiento flotante dentro del `ScrollView`.
  2. Verificar que los slots de búsqueda en `HomeView`, `TypeListContainer` y `PokemonListView` mantienen consistencia visual, `0` colores hardcodeados y sin regresiones en el render de `CategoryCard`, `FlatList` ni `PokemonNewsSheet`.
- **Criterios de aceptación:**
  - `HomeView`, `TypeListContainer` y `PokemonListView` abren y cierran el overlay de búsqueda de forma uniforme sin hacks de `zIndex`/`elevation`.
  - `npx tsc --noEmit` en **0 errores**, comentarios bilingües completos.

---

### 4.4 Departamento `05-qa` (*QA & Release Lead*)

#### `B2-QA-01` — [P0] ✅ APROBADO (`docs/audit/05_CYCLE2_SEARCH_QA.md`) — Gate QA de Cierre de Track 1 del Ciclo 2
- **Estado de cierre:** 🟢 **APROBADO** en [05_CYCLE2_SEARCH_QA.md](../audit/05_CYCLE2_SEARCH_QA.md) + **Confirmación manual en dispositivo Android completada (2026-12-12)**.
- **Jurisdicción:** `docs/audit/**` (solo lectura en `src/` y `app/`).
- **Dependencias:** `B2-DATA-01`, `B2-PLAT-01`, `B2-UI-01`, `B2-UI-02`.
- **Protocolo de verificación obligatorio:**
  1. **CLI estático:** `npx tsc --noEmit` (**0 errores**) y `npx expo-doctor --verbose` (**18/18 checks**).
  2. **Auditoría arquitectónica y de estándares:**
     - Confirmar ausencia total de `ScrollView` dentro de `position: 'absolute'` y de `onStartShouldSetResponder` en `src/features/pokedex/components/`.
     - Confirmar `0` `any`, `0` colores hardcodeados, uso exclusivo de `expo-image`, `≤ 180 LOC` por componente nuevo/modificado, `33/33` barrels `.ts` puros (`PokemonSearchOverlay` privado), `0` deep imports, paridad EN/ES en `i18n` y `100%` comentarios bilingües.
  3. **Matriz de validación funcional en Android (Expo Go / Emulador SDK 54):**
     - **Caso 1 (Home — Scroll completo):** Escribir `"ka"` → desplazar verticalmente hasta el último elemento de la lista; verificar que ni el `ScrollView` de Home ni `PokemonNewsSheet` interceptan el gesto y que el teclado no oculta el final de la lista.
     - **Caso 2 (Selección tras scroll):** Tocar un resultado desplazado (ej. resultado #15+) → navega a `/pokemon/[id]` en el primer toque y cierra overlay + teclado.
     - **Caso 3 (Cierre nativo):** Probar botón Back de Android, botón cancelar y toque en el scrim exterior → overlay se cierra limpiamente sin quedarse atascado.
     - **Caso 4 (Estados límite):** Consulta vacía (muestra `searchHint`), consulta sin coincidencias como `"zzzz"` (muestra `EmptyState`), y verificación en idioma inglés y español.
     - **Caso 5 (Regresión en pantallas secundarias):** Repetir prueba de búsqueda + scroll en `Types` (`TypeListContainer`) y `PokemonList` (`PokemonListView`).
- **Entregable:** Emitir dictamen formal (`APROBADO` / `RECHAZADO`) en `docs/audit/05_CYCLE2_SEARCH_QA.md`.

---

## 5. Track 2 — Mejora UX: Altura Dinámica del *Search Overlay Modal* (Android/iOS) — ✅ COMPLETADO

> **Cierre de Track 2 (2026-12-12):** ✅ **COMPLETADO Y VERIFICADO.** Los tickets de `03-ui` (`B2-UI-03` y `B2-UI-04` en commit `678e4f8`, incluyendo el helper privado `useSearchOverlayHeight.ts` de 111 LOC) fueron aprobados por el Gate QA `B2-QA-02` en [06_CYCLE2_OVERLAY_HEIGHT_QA.md](../audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, 0 regresiones de Track 1, todos los archivos ≤ 175 LOC, 33/33 barrels `.ts` puros) y **confirmados visualmente en emulador Android** (panel compacto en estado inicial y con pocos resultados como `"bul"`, scrim inferior visible y tocable, y scroll fluido sobre el teclado en listas largas como `"ka"`).

### 5.1 Problema Visual Detectado en Dispositivo
Tras validar el Track 1 en emulador Android (API 37), el scroll y el *hit-testing* funcionan al 100%, pero el contenedor blanco (`styles.panel`) se estira incondicionalmente a casi toda la altura de la pantalla:
- **Estado inicial vacío (sin consulta):** Genera un bloque blanco enorme centrado alrededor de *"Type a Pokémon name or #ID"*, tapando el fondo oscurecido (*backdrop scrim*).
- **Pocos resultados (ej. `"bul"` con 5 coincidencias):** Muestra las 5 filas y deja ~60% del panel como un vacío blanco inútil debajo del último resultado (`#938 Tadbulb`), reduciendo además el área tocable del scrim exterior para cerrar.

### 5.2 Causa Raíz Exacta en Layout Yoga (Solo Lectura)
1. **`PokemonSearchOverlay.styles.ts:33-42` (`panel: { flex: 1 }`):** Al tener `flex: 1` dentro de la cadena `modalRoot` → `safeArea` → `keyboardAvoider` (todos `flex: 1`), `panel` fuerza su altura al 100% del viewport disponible independientemente del contenido.
2. **`PokemonSearchOverlay.styles.ts:92-97` (`body: { flex: 1 }` y `resultsList: { flex: 1 }`):** Exigen una altura fija del contenedor padre y estiran el cuerpo para ocupar todo el espacio sobrante.
3. **`EmptyState.tsx:82-88` (`container: { flex: 1 }`):** A diferencia de `LoadingState.tsx:19,63-68` (que ya soporta `fullScreen?: boolean`), `EmptyState` aplica `flex: 1` incondicionalmente, y `PokemonSearchOverlayBody.tsx:87` invoca `LoadingState` sin pasar `fullScreen={false}`.

### 5.3 Diseño Arquitectónico Seguro (Sin Regresión del Track 1)

> [!IMPORTANT]
> **Anti-patrón prohibido en Yoga/Android:** No basta con cambiar `panel` a `maxHeight: '80%'` manteniendo `flex: 1` en `body` o `FlatList` (colapsaría `flexBasis` a `0px`), ni tampoco quitar `maxHeight` del propio `FlatList` (provocaría que `FlatList` crezca a su altura total y se recorte contra `panel`'s `overflow: 'hidden'`, reintroduciendo el bloqueo de scroll).

**Solución determinista (Android API 35–37 edge-to-edge e iOS):**

```mermaid
flowchart TD
    Metrics["useWindowDimensions() + useSafeAreaInsets() + Keyboard listener<br/>(keyboardDidShow/Hide en Android · keyboardWillShow/Hide en iOS)"]
    Calc["Cálculo dinámico:<br/>maxPanelHeight = clamp(windowHeight - insets.top - max(insets.bottom, keyboardHeight) - márgenes)<br/>maxListHeight = maxPanelHeight - headerHeight - metaBarHeight"]
    Panel["styles.panel (SIN flex: 1 · flexShrink: 1 · maxHeight: maxPanelHeight)<br/>Alineado arriba (justifyContent: 'flex-start') → deja visible y tocable el scrim inferior"]
    Inline["Estados no-lista (Loading / Error / Hint / NoResults)<br/>LoadingState fullScreen={false} · EmptyState fullScreen={false} → tarjeta compacta"]
    FlatList["FlatList virtualizado (SIN flex: 1 · flexGrow: 0 · style={{ maxHeight: maxListHeight }})<br/>Abraza 1–5 filas sin espacio vacío · Scrollea fluido con 6–50 filas sobre el teclado"]

    Metrics --> Calc --> Panel
    Panel --> Inline
    Panel --> FlatList
```

- **Impacto departamental mínimo:** La capa de datos (`02-data` — `usePokemonSearch` ya entrega `50` resultados, `totalMatches` y `hasMore`) y plataforma (`04-platform` — `app.json` ya declara `"softwareKeyboardLayoutMode": "resize"` y las 175 llaves EN/ES están completas) **no requieren cambios**. Track 2 es ejecutado íntegramente por **`03-ui`** y validado por **`05-qa`**.

---

### 5.4 Tickets Atómicos Priorizados — Ciclo 2 / Track 2

```mermaid
flowchart LR
    U3["B2-UI-03<br/>(03-ui — EmptyState inline)"]
    U4["B2-UI-04<br/>(03-ui — Overlay altura dinámica)"]
    Q2["B2-QA-02<br/>(05-qa — Gate Track 2)"]

    U3 --> U4 --> Q2
```

#### `B2-UI-03` — [P1] ✅ COMPLETADO (`678e4f8`) — Añadir soporte de modo inline (`fullScreen?: boolean`) en el primitivo compartido `EmptyState`
- **Jurisdicción:** `src/shared/components/**`
- **Dependencias:** Ninguna.
- **Archivos en alcance:**
  - `src/shared/components/EmptyState.tsx`
- **Tareas:**
  1. Añadir la prop opcional `fullScreen?: boolean` (valor por defecto **`true`** para 100% de retrocompatibilidad con `FavoritesView`, `PokemonListView`, `PokemonNewsSheet`, `TopTierView` y demás pantallas) alineando el contrato con `LoadingState.tsx`.
  2. Separar `styles.container` en base (`justifyContent`, `alignItems`, `paddingHorizontal`) + variante `styles.fullScreen` (`flex: 1`, `paddingVertical: spacing.xxl`) y `styles.inline` (`paddingVertical: spacing.xl`, **sin `flex: 1`**).
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`, `0` colores hardcodeados).
  - Ningún consumidor existente cambia su apariencia (default `fullScreen = true`).
  - Con `fullScreen={false}`, `EmptyState` ajusta su altura estrictamente a su contenido.
  - 100% comentarios bilingües EN/ES y barrel `src/shared/components/index.ts` intacto.

#### `B2-UI-04` — [P0] ✅ COMPLETADO (`678e4f8`) — Implementar altura dinámica ajustada al contenido con tope responsivo al teclado en `PokemonSearchOverlay`
- **Jurisdicción:** `src/features/pokedex/components/**`
- **Dependencias:** `B2-UI-03`.
- **Archivos en alcance:**
  - `src/features/pokedex/components/PokemonSearchOverlay.tsx`
  - `src/features/pokedex/components/PokemonSearchOverlayBody.tsx`
  - `src/features/pokedex/components/PokemonSearchOverlay.styles.ts`
- **Tareas:**
  1. **Eliminar `flex: 1` expansivo** en `styles.panel`, `styles.body` (usar `flexShrink: 1`) y `styles.resultsList` (usar `flexGrow: 0`), alineando `styles.keyboardAvoider` en la parte superior (`justifyContent: 'flex-start'`) para que el scrim oscurecido inferior quede visible y tocable debajo del panel.
  2. **Calcular límites dinámicos de altura** en `PokemonSearchOverlay.tsx` combinando:
     - `useWindowDimensions().height` y `useSafeAreaInsets()` (`top`, `bottom`).
     - Suscripción a `Keyboard` (`keyboardDidShow`/`keyboardDidHide` en Android; `keyboardWillShow`/`keyboardWillHide` en iOS) que resetea `keyboardHeight` a `0` al cerrarse el modal (`!isOpen`) y limpia sus listeners en el *cleanup* de `useEffect`.
     - Medición real de `headerHeight` y `metaBarHeight` vía `onLayout` (con constantes de respaldo nombradas, sin números mágicos) para derivar `maxPanelHeight` y `maxListHeight` (respetando un mínimo utilizable y un tope máximo proporcional del viewport disponible sobre el teclado).
  3. **Propagar `maxListHeight: number` a `PokemonSearchOverlayBody.tsx`:**
     - Aplicar `style={[styles.resultsList, { maxHeight: maxListHeight }]}` directamente en `<FlatList>` (junto con `keyboardShouldPersistTaps="handled"`, `keyboardDismissMode="on-drag"`, `showsVerticalScrollIndicator` y `expo-image`).
     - Pasar `fullScreen={false}` a `LoadingState` y `EmptyState` (y opcionalmente un `iconSize` compacto `metrics.icons.xl`) para que los estados inicial, carga, error y sin resultados se muestren en una tarjeta compacta y balanceada.
- **Criterios de aceptación:**
  - **Sin consulta (estado inicial):** El panel blanco muestra solo el header + `searchHint` inline compacto, dejando visible el scrim oscurecido inferior.
  - **Pocos resultados (ej. `"bul"`, 5 ítems):** El panel ajusta su altura exactamente a las 5 filas sin bloque blanco vacío debajo del último resultado; tocar el scrim exterior inferior cierra el modal.
  - **Muchos resultados (ej. `"ka"`, 50 ítems):** El `FlatList` respeta `maxListHeight` encima del teclado y permite scroll vertical fluido hasta el ítem #50 en Android e iOS sin recorte táctil ni colisión con `PokemonNewsSheet`; al arrastrar y ocultarse el teclado (`keyboardDismissMode="on-drag"`), `maxListHeight` se expande suavemente.
  - Cada archivo modificado ≤ **180 LOC** (extraer helper puro de cálculo de altura si hace falta para mantener cohesión SRP), `0` `any`, `0` colores hardcodeados, uso exclusivo de `expo-image`, `PokemonSearchOverlay` / `PokemonSearchOverlayBody` privados (0 exposición en barrels), comentarios 100% bilingües EN/ES.

#### `B2-QA-02` — [P0] ✅ APROBADO (`docs/audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md`) — Gate QA de Cierre de Track 2
- **Estado de cierre:** 🟢 **APROBADO** en [06_CYCLE2_OVERLAY_HEIGHT_QA.md](../audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md) + **Confirmación visual en emulador Android completada (2026-12-12)**.
- **Jurisdicción:** `docs/audit/**` (solo lectura en `src/` y `app/`).
- **Dependencias:** `B2-UI-03`, `B2-UI-04`.
- **Protocolo de verificación obligatorio:**
  1. **CLI estático:** `npx tsc --noEmit` (**0 errores**) y `npx expo-doctor --verbose` (**18/18 checks**).
  2. **Auditoría arquitectónica y anti-regresión Track 1:**
     - Confirmar ausencia de `flex: 1` en `styles.panel`, `styles.body` y `styles.resultsList`, y que `maxHeight` se aplica directamente al `FlatList` con `flexGrow: 0`.
     - Confirmar `0` regresiones de Track 1 (`0` `ScrollView`, `0` `position: 'absolute'` en dropdown, `0` `onStartShouldSetResponder`, cleanup correcto de listeners de `Keyboard`).
     - Confirmar retrocompatibilidad de `EmptyState` (`fullScreen = true` por defecto), ≤ 180 LOC por archivo modificado, `0` `any`, `0` colores hardcodeados, `33/33` barrels `.ts` puros, `0` deep imports y `100%` comentarios EN/ES.
  3. **Matriz de validación visual y funcional en Android e iOS (Expo Go / Emulador SDK 54):**
     - **Caso 1 (Estado inicial vacío):** Panel compacto (header + hint), scrim inferior visible y cierre al tocar fuera.
     - **Caso 2 (Pocos resultados — `"bul"`):** Panel ajustado a 5 filas sin espacio blanco muerto debajo de `#938 Tadbulb`; selección navega al primer toque.
     - **Caso 3 (Sin resultados — `"zzzz"` y carga):** Tarjeta compacta centrada sin vacío vertical.
     - **Caso 4 (Muchos resultados — `"ka"` con teclado abierto y oculto):** Panel acotado sobre el teclado, scroll fluido hasta el ítem #50 sin bloqueo táctil ni colisión con `PokemonNewsSheet`, y reajuste correcto al ocultarse el teclado al hacer drag.
     - **Caso 5 (Regresión en `Types`, `PokemonList` y pantallas con `EmptyState`):** Verificar búsqueda en `Types` / `PokemonList` y centrado a pantalla completa en `FavoritesView` / `NewsListContainer`.
- **Entregable:** Emitir dictamen formal (`APROBADO` / `RECHAZADO`) en `docs/audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md`.

---

## 6. Criterios Globales del Ciclo 2

Todo track que se añada al Ciclo 2 deberá respetar los mismos estándares innegociables consolidados en el Ciclo 1:
- **0 errores** en `npx tsc --noEmit` (`strict: true`, `0` `any`).
- **18/18 checks** en `npx expo-doctor`.
- **Arquitectura Feature-First estricta:** `src/shared/` + `src/features/<feature>/` + barrels `.ts` puros + alias `@/`.
- **Comentarios bilingües (EN/ES)** y **textos 100% internacionalizados (`i18next`)** en cada archivo nuevo o modificado.
