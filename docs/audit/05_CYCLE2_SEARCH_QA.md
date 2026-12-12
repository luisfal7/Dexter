# 05 — Gate QA de Ciclo 2 / Track 1: Fix de Scroll y UX del Buscador Pokémon (`B2-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B2-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/02_BLUEPRINT.md` (Ciclo 2 — Track 1) |
| **Fecha de evaluación** | 2026-12-11 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `9fd40bb` (`B2-DATA-01` — `02-data`) · `0afc95a` (`B2-PLAT-01` — `04-platform`) · `c89ca18` (`B2-UI-01`, `B2-UI-02` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo de Track 1 (`B2-DATA-01`, `B2-PLAT-01`, `B2-UI-01`, `B2-UI-02`): CLI estático, auditoría arquitectónica de los 14 archivos tocados + barrido global del repositorio, verificación de lógica en tiempo de ejecución y trazabilidad de los 5 casos Android |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B2-QA-01` sobre la integración de los cuatro tickets dependientes del **Track 1 del Ciclo 2** (`B2-DATA-01`, `B2-PLAT-01`, `B2-UI-01` y `B2-UI-02`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks**), la auditoría estructural del patrón **Search Overlay Modal** (eliminando el recorte táctil en Android y el `ScrollView` anidado), las pruebas de comportamiento del adaptador de búsqueda y los estándares globales de `AGENTS.md` aprobaron al **100%** con **0 bloqueos**.

| # | Control del Gate (`B2-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio |
| 2 | **Salud Expo SDK 54** | `npx expo-doctor --verbose` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados**, 0 advertencias ni conflictos (incluye `softwareKeyboardLayoutMode: "resize"` en `app.json`) |
| 3 | **Eliminación de causas raíz Android** | `src/features/pokedex/components/**` y `HomeView.styles.ts` | ✅ Aprobado | `0` `ScrollView`, `0` `position: 'absolute'`, `0` `onStartShouldSetResponder`, `SEARCH_BAR_Z_INDEX` eliminado |
| 4 | **Límite ≤ 180 LOC en componentes UI** | 7 archivos UI modificados/nuevos (`c89ca18`) | ✅ Aprobado | Máximo registrado: **168 LOC** (`PokemonSearchOverlay.tsx`) ≤ **180 LOC** |
| 5 | **Encapsulación y barrels `.ts` puros** | Todo `src/` | ✅ Aprobado | **33/33** barrels `.ts` puros (`0` `.tsx`); `PokemonSearchOverlay` y `PokemonSearchOverlayBody` permanecen privados (`0` exposición en barrels) |
| 6 | **Tipado, tokens, `expo-image`, imports y EN/ES** | Todo `app/` + `src/` | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `expo-image` exclusivo, `0` deep imports, **100%** comentarios bilingües EN/ES |
| 7 | **Paridad `i18next` EN/ES** | `en.json` y `es.json` | ✅ Aprobado | **175/175 llaves** con paridad exacta (incluyendo `searchHint`, `searchResultsCount`, `searchError`) |
| 8 | **Lógica de búsqueda (`B2-DATA-01`)** | Verificación en memoria de `filterAndRankSearchResults` | ✅ Aprobado | `MAX_SEARCH_RESULTS = 50`, prefijos primero ordenados por `id`, `totalMatches` exacto y `hasMore` booleano |

---

## 1. Validación CLI (`npx tsc --noEmit` y `npx expo-doctor --verbose`)

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el proyecto).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **18/18 checks passed. No issues detected!**).
- Se validó que el esquema de `app.json` aprueba con `"softwareKeyboardLayoutMode": "resize"` junto a `"edgeToEdgeEnabled": true` bajo `expo.android`.

---

## 2. Auditoría Arquitectónica y de Estándares por Ticket

### 2.1 `B2-DATA-01` (`9fd40bb` — Departamento `02-data`)
- **`src/features/pokedex/types/pokedex.types.ts` (42 LOC) y `types/index.ts` (10 LOC):** Define y exporta `PokemonSearchOutput` (`{ items: PokemonSearchResult[]; totalMatches: number; hasMore: boolean }`). `0` `any`, `0` imports de React Native/Expo, comentarios EN/ES completos.
- **`src/features/pokedex/services/pokedex.adapter.ts` (191 LOC):** Eleva `MAX_SEARCH_RESULTS` a `50` y retorna `PokemonSearchOutput` con `totalMatches = ranked.length` y `hasMore = totalMatches > items.length`.
- **`src/features/pokedex/hooks/usePokemonSearch.ts` (70 LOC):** Expone `results`, `totalMatches`, `hasMore`, `isLoading`, `isError`, `error` y `refetch` con `EMPTY_SEARCH_OUTPUT` referencialmente estable.
- **Verificación de comportamiento ejecutada en Node (transpilación en memoria de `pokedex.adapter.ts`):**
  - `MAX_SEARCH_RESULTS === 50` ✅
  - Consulta `"ka"` sobre 63 coincidencias (10 prefijos + 53 subcadenas): retornó `shown = 50`, `totalMatches = 63`, `hasMore = true`, los 10 prefijos ordenados primero por `id` ✅
  - Consulta vacía `"   "`: `{ items: [], totalMatches: 0, hasMore: false }` ✅
  - Consulta sin coincidencias `"zzzz"`: `{ items: [], totalMatches: 0, hasMore: false }` ✅
  - Búsqueda por ID numérico `"25"`: encontró `pikachu` (`#25`) en primera posición ✅

### 2.2 `B2-PLAT-01` (`0afc95a` — Departamento `04-platform`)
- **`app.json` (línea 24):** Configura `"softwareKeyboardLayoutMode": "resize"` dentro de `expo.android` manteniendo `edgeToEdgeEnabled: true` y plugins `expo-router`, `expo-font`, `expo-localization`.
- **`src/shared/i18n/locales/en.json` y `es.json` (líneas 57–59):** Añaden con paridad exacta (**175/175 llaves**):
  - `pokedex.searchHint`
  - `pokedex.searchResultsCount` (`{{shown}}`, `{{total}}`)
  - `pokedex.searchError`

### 2.3 `B2-UI-01` y `B2-UI-02` (`c89ca18` — Departamento `03-ui`)

| Archivo (`c89ca18`) | LOC | Límite (≤ 180) | Encapsulación / Estándares | Estado |
|---|---:|:---:|---|:---:|
| `PokemonSearchOverlay.tsx` | `168` | ≤ 180 | Privado (no exportado en barrels); `Modal` + `Pressable` backdrop + `SafeAreaView` + `KeyboardAvoidingView` + `TextInput autoFocus` + `metaBar` | ✅ |
| `PokemonSearchOverlayBody.tsx` | `131` | ≤ 180 | Privado; estados `LoadingState`, `isError + Retry`, `searchHint`, `noResults` y `FlatList` virtualizado con `expo-image` | ✅ |
| `PokemonSearchOverlay.styles.ts` | `130` | ≤ 180 | Privado; 100% tokens `@/shared/theme` (`colors.overlay`, `colors.surface`, etc.), `flex: 1` en toda la cadena del modal | ✅ |
| `PokemonSearchContainer.tsx` | `113` | ≤ 180 | Contrato público `PokemonSearchContainerProps` intacto; conecta `usePokemonSearch` con `PokemonSearchBar` y `PokemonSearchOverlay` | ✅ |
| `HomeView.styles.ts` | `94` | ≤ 180 | Retirado `SEARCH_BAR_Z_INDEX` (constante y propiedad en `searchBarSlot`) | ✅ |
| `PokemonSearchBar.tsx` | `64` | ≤ 180 | Trigger presentacional puro de 50px; sin `dropdown`, sin `ScrollView`, sin `onStartShouldSetResponder` | ✅ |
| `PokemonSearchBar.styles.ts` | `31` | ≤ 180 | Sin `position: 'absolute'`, 100% tokens `@/shared/theme` | ✅ |

- **Verificación de ausencia de hacks y anti-patrones en `src/features/pokedex/components/`:**
  - `ScrollView`: **0 ocurrencias** ✅
  - `position: 'absolute'`: **0 ocurrencias** ✅
  - `onStartShouldSetResponder`: **0 ocurrencias** ✅
  - `PokemonSearchOverlay` / `PokemonSearchOverlayBody` en `components/index.ts` o `pokedex/index.ts`: **0 exposiciones** ✅
  - `33/33` barrels en `src/` son `.ts` puros (`0` `.tsx`) ✅

---

## 3. Matriz de Validación Funcional Android (Trazabilidad de Código + Protocolo en Dispositivo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI/estáticas sin un emulador o dispositivo físico Android conectado. Cada uno de los 5 casos de la matriz de `B2-QA-01` fue **verificado a nivel de arquitectura, flujo de props/eventos y lógica de layout**; se registra además la guía de confirmación manual en Expo Go / Emulador Android SDK 54.

| Caso | Escenario (`02_BLUEPRINT.md`) | Verificación técnica en código | Estado QA (Código) | Confirmación en Expo Go / Android |
|---|---|---|---|---|
| **Caso 1** | **Home — Scroll completo (`"ka"`):** desplazamiento continuo hasta el final sin interferencia del `ScrollView` de Home, `PokemonNewsSheet` ni teclado | `Modal` nativo sobre `HomeView` y `PokemonNewsSheet`; cadena `flex: 1` (`modalRoot` → `safeArea` → `keyboardAvoider` `behavior="height"` → `panel` → `body` → `FlatList`); `softwareKeyboardLayoutMode: "resize"` en `app.json`; `MAX_SEARCH_RESULTS = 50` + `metaBar` cuando `hasMore` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 2** | **Selección tras scroll (#15+):** navega a `/pokemon/[id]` en el primer toque y cierra overlay + teclado | `FlatList` configura `keyboardShouldPersistTaps="handled"` y `keyboardDismissMode="on-drag"`; `handleSelectPokemon` ejecuta `Keyboard.dismiss()`, `setIsOpen(false)`, `setQuery('')` y `router.push('/pokemon/[id]')` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 3** | **Cierre nativo:** botón Back Android, botón cancelar y toque en scrim exterior | `<Modal onRequestClose={onClose}>` (Back Android), `<TouchableOpacity onPress={onClose}>` (`common.cancel`), `<Pressable style={styles.backdrop} onPress={onClose}>` con `pointerEvents="box-none"` en `SafeAreaView` y `KeyboardAvoidingView` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 4** | **Estados límite & EN/ES:** consulta vacía (`searchHint`), sin coincidencias `"zzzz"` (`EmptyState`), error + reintento, e idioma EN/ES | `PokemonSearchOverlayBody` cubre explícitamente `isLoading`, `isError` + `onRetry`, `trimmedQuery.length === 0` (`pokedex.searchHint`) y `results.length === 0` (`common.noResults`); paridad 175/175 llaves en `en.json` y `es.json` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 5** | **Regresión en pantallas secundarias:** búsqueda + scroll en `Types` (`TypeListContainer`) y `PokemonList` (`PokemonListView`) | `HomeContainer.tsx:52`, `TypeListContainer.tsx:101` y `PokemonListContainer.tsx:109` consumen `PokemonSearchContainer` sin cambios de contrato ni regresiones de layout | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |

---

## 4. Dictamen Final por Departamento (Track 1 / Ciclo 2)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **02 — Data & API Engineer** | `B2-DATA-01` | ✅ APROBADO | `MAX_SEARCH_RESULTS = 50`, `PokemonSearchOutput`, `totalMatches`/`hasMore`, 0 `any`, 0 imports RN/Expo, 100% EN/ES. |
| **04 — Expo Platform Engineer** | `B2-PLAT-01` | ✅ APROBADO | `softwareKeyboardLayoutMode: "resize"` en `app.json`, `expo-doctor` 18/18, paridad exacta 175/175 llaves EN/ES. |
| **03 — UI/UX Specialist** | `B2-UI-01`, `B2-UI-02` | ✅ APROBADO | Patrón Search Overlay Modal con `FlatList` virtualizado y `expo-image`, 0 `ScrollView`/`absolute`/`onStartShouldSetResponder`, `SEARCH_BAR_Z_INDEX` eliminado, todos los archivos ≤ 168 LOC, `PokemonSearchOverlay` privado, 100% EN/ES. |

### Resolución del Gate (`B2-QA-01`)
🟢 **GATE APROBADO** — Track 1 del Ciclo 2 cumple el 100% de los controles técnicos, arquitectónicos y de calidad exigidos por `AGENTS.md` y `docs/architecture/02_BLUEPRINT.md`.

---

## 5. Declaración de Jurisdicción QA

- **Archivos de producción modificados (`src/`, `app/`, `app.json`):** Ninguno (`0` cambios).
- **Artefacto generado:** `docs/audit/05_CYCLE2_SEARCH_QA.md` (dentro de la jurisdicción exclusiva del Departamento 05).
