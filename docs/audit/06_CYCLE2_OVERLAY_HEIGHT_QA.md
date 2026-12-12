# 06 — Gate QA de Ciclo 2 / Track 2: Altura Dinámica del Search Overlay Modal (`B2-QA-02`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B2-QA-02` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/02_BLUEPRINT.md` (Ciclo 2 — Track 2) |
| **Fecha de evaluación** | 2026-12-12 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commit auditado** | `678e4f8` (`B2-UI-03`, `B2-UI-04` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo de Track 2 (`B2-UI-03`, `B2-UI-04`): CLI estático, auditoría Yoga/anti-regresión de Track 1, retrocompatibilidad de `EmptyState`, barrido global de estándares y trazabilidad de los 5 casos Android/iOS |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B2-QA-02` sobre el commit `678e4f8` de **Departamento 03 (`03-ui`)** que implementa `B2-UI-03` (`EmptyState` inline) y `B2-UI-04` (altura dinámica del `PokemonSearchOverlay` con tope responsivo al teclado).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores** y `npx expo-doctor --verbose` con **18/18 checks**), la auditoría de layout Yoga sin anti-patrones, la verificación anti-regresión de Track 1, la retrocompatibilidad de `EmptyState` y los estándares globales de `AGENTS.md` aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B2-QA-02`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio |
| 2 | **Salud Expo SDK 54** | `npx expo-doctor --verbose` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados**, 0 advertencias ni conflictos |
| 3 | **Layout Yoga dinámico sin anti-patrones** | `PokemonSearchOverlay*.{ts,tsx}` y `useSearchOverlayHeight.ts` | ✅ Aprobado | `0` `flex: 1` en `panel`, `body` y `resultsList`; `flexShrink: 1` en `panel`/`body`, `flexGrow: 0` + `maxHeight: maxListHeight` directo en `FlatList`; `justifyContent: 'flex-start'` en `keyboardAvoider` |
| 4 | **Anti-regresión de Track 1 y cleanup** | `src/features/pokedex/components/**` | ✅ Aprobado | `0` `ScrollView`, `0` `position: 'absolute'` en dropdown, `0` `onStartShouldSetResponder`; cleanup completo de listeners `Keyboard` y reset de `keyboardHeight` al cerrar (`!isOpen`) |
| 5 | **Retrocompatibilidad de `EmptyState`** | `src/shared/components/EmptyState.tsx` + 5 pantallas consumidoras | ✅ Aprobado | `fullScreen = true` por defecto (`styles.fullScreen` mantiene `flex: 1`); `PokemonSearchOverlayBody` pasa `fullScreen={false}` a `LoadingState` y `EmptyState` |
| 6 | **Límite ≤ 180 LOC por archivo** | 5 archivos de `678e4f8` | ✅ Aprobado | Máximo registrado: **175 LOC** (`PokemonSearchOverlay.tsx`) ≤ **180 LOC** |
| 7 | **Estándares globales y encapsulación** | Todo `app/` + `src/` | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `expo-image` exclusivo, **33/33** barrels `.ts` puros (`PokemonSearchOverlay`, `PokemonSearchOverlayBody` y `useSearchOverlayHeight` privados), `0` deep imports y **100%** comentarios EN/ES |

---

## 1. Validación CLI (`npx tsc --noEmit` y `npx expo-doctor --verbose`)

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el proyecto).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **18/18 checks passed. No issues detected!**).

---

## 2. Auditoría Arquitectónica, Layout Yoga y Estándares (`678e4f8`)

### 2.1 Inventario y conteo de LOC (Límite ≤ 180 LOC)

| Archivo (`678e4f8`) | Ticket | LOC | Límite (≤ 180) | Verificación específica | Estado |
|---|---|---:|:---:|---|:---:|
| `src/features/pokedex/components/PokemonSearchOverlay.tsx` | `B2-UI-04` | `175` | ≤ 180 | Aplica `maxHeight: maxPanelHeight` en `panel`, mide `header`/`metaBar` con `onLayout`, pasa `maxListHeight` al body; privado | ✅ |
| `src/features/pokedex/components/PokemonSearchOverlayBody.tsx` | `B2-UI-04` | `153` | ≤ 180 | `fullScreen={false}` en `LoadingState` y `EmptyState` (`iconSize={metrics.icons.xl}`); `<FlatList style={[styles.resultsList, { maxHeight: maxListHeight }]} />` con `expo-image`; privado | ✅ |
| `src/features/pokedex/components/PokemonSearchOverlay.styles.ts` | `B2-UI-04` | `131` | ≤ 180 | `keyboardAvoider` con `justifyContent: 'flex-start'`; `panel` y `body` con `flexShrink: 1` (sin `flex: 1`); `resultsList` con `flexGrow: 0` (sin `flex: 1`); 100% tokens `@/shared/theme` | ✅ |
| `src/shared/components/EmptyState.tsx` | `B2-UI-03` | `125` | ≤ 180 | Prop `fullScreen?: boolean` con default `true`; separa `styles.container`, `styles.fullScreen` (`flex: 1`, `spacing.xxl`) y `styles.inline` (`spacing.xl`); barrel `shared/components/index.ts` intacto | ✅ |
| `src/features/pokedex/components/useSearchOverlayHeight.ts` | `B2-UI-04` | `111` | ≤ 180 | Extraído con SRP; usa `useWindowDimensions()`, `useSafeAreaInsets()`, eventos `Keyboard` específicos iOS/Android, reset a `0` con `!isOpen` y `.remove()` en cleanup; privado | ✅ |

### 2.2 Verificación de fórmula responsiva (`useSearchOverlayHeight.ts`)
- **Constantes nombradas (sin números mágicos):** `DEFAULT_HEADER_HEIGHT = 75`, `DEFAULT_META_BAR_HEIGHT = 33`, `PANEL_VERTICAL_MARGINS = spacing.sm + spacing.base`, `MAX_EXPANDED_VIEWPORT_RATIO = 0.85`, `MIN_PANEL_HEIGHT = 200`, `MIN_LIST_HEIGHT = 120`.
- **Comportamiento con teclado abierto (`keyboardHeight > 0`):** `bottomExclusion = Math.max(insets.bottom, keyboardHeight)` → `maxPanelHeight = max(200, floor(windowHeight - insets.top - bottomExclusion - margins))` → `maxListHeight = max(120, floor(maxPanelHeight - headerHeight - activeMetaHeight))`. Acota el `FlatList` exactamente sobre el teclado sin recorte.
- **Comportamiento sin teclado (`keyboardHeight === 0`):** `targetCap = availableViewport * 0.85` → mantiene margen inferior de scrim visible y tocable incluso con 50 resultados.
- **Cleanup garantizado:** Al cerrar el modal (`!isOpen`), `useEffect` restablece `keyboardHeight` a `0` y remueve `showSubscription` y `hideSubscription` sin fugas de memoria.

### 2.3 Retrocompatibilidad de `EmptyState` en consumidores existentes
Se verificaron todos los consumidores de `EmptyState` en `src/`:
- `FavoritesView.tsx:66` → sin `fullScreen` explícito → hereda `fullScreen = true` (centrado completo) ✅
- `PokemonListView.tsx:88` → hereda `fullScreen = true` ✅
- `NewsFeedView.tsx:60` → hereda `fullScreen = true` ✅
- `PokemonNewsSheet.tsx:122` → hereda `fullScreen = true` ✅
- `TopTierView.tsx:124` → hereda `fullScreen = true` ✅
- `PokemonSearchOverlayBody.tsx:99,117,124` → pasa `fullScreen={false}` (modo compacto inline) ✅

---

## 3. Matriz de Validación Visual y Funcional Android/iOS (Trazabilidad + Protocolo en Dispositivo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI/estáticas sin un emulador o dispositivo físico adjunto. Los 5 casos de la matriz de `B2-QA-02` fueron **verificados a nivel de arquitectura Yoga, fórmulas de altura, listeners y contratos de componentes**; se incluye la lista de control para confirmación visual final en Expo Go / Emulador Android & iOS SDK 54.

| Caso | Escenario (`02_BLUEPRINT.md`) | Verificación técnica en código | Estado QA (Código) | Confirmación en Expo Go / Dispositivo |
|---|---|---|---|---|
| **Caso 1** | **Estado inicial vacío:** panel compacto (header + hint), scrim inferior visible y cierre al tocar fuera | `EmptyState` recibe `fullScreen={false}` + `iconSize={metrics.icons.xl}`; `panel` y `body` usan `flexShrink: 1` sin `flex: 1`; `keyboardAvoider` alinea arriba (`justifyContent: 'flex-start'`) dejando expuesto `<Pressable style={styles.backdrop} onPress={onClose}>` | ✅ Verificado | ⬜ Pendiente smoke test visual |
| **Caso 2** | **Pocos resultados (`"bul"`, 5 ítems):** panel ajustado a 5 filas sin espacio blanco muerto debajo de `#938 Tadbulb`; selección navega al primer toque | `FlatList` usa `flexGrow: 0` + `maxHeight: maxListHeight` y `keyboardShouldPersistTaps="handled"`; al ser menor que `maxListHeight`, abraza exactamente las 5 filas y `handleSelectPokemon` navega en el primer toque | ✅ Verificado | ⬜ Pendiente smoke test visual |
| **Caso 3** | **Sin resultados (`"zzzz"`) y carga:** tarjeta compacta centrada sin vacío vertical | `LoadingState` y `EmptyState` (`common.noResults`, `pokedex.searchError`) reciben `fullScreen={false}` (`paddingVertical: spacing.xl` sin `flex: 1`) | ✅ Verificado | ⬜ Pendiente smoke test visual |
| **Caso 4** | **Muchos resultados (`"ka"`, 50 ítems) con teclado abierto y oculto:** scroll fluido hasta el ítem #50 sin bloqueo táctil ni colisión con `PokemonNewsSheet`, y reajuste al ocultarse el teclado al hacer drag | `Modal` nativo sobre `HomeView`/`PokemonNewsSheet`; `FlatList` con `maxHeight: maxListHeight` y `keyboardDismissMode="on-drag"`; al ocultarse el teclado `keyboardDidHide`/`keyboardWillHide` lleva `keyboardHeight` a `0` expandiendo `maxListHeight` suavemente hasta el 85% del viewport | ✅ Verificado | ⬜ Pendiente smoke test visual |
| **Caso 5** | **Regresión en `Types`, `PokemonList` y pantallas con `EmptyState`:** búsqueda uniforme y centrado completo en `FavoritesView` / `NewsListContainer` | `HomeContainer`, `TypeListContainer` y `PokemonListContainer` siguen consumiendo `PokemonSearchContainer` sin cambios de contrato; `EmptyState` mantiene `fullScreen = true` por defecto en todas las pantallas existentes | ✅ Verificado | ⬜ Pendiente smoke test visual |

---

## 4. Dictamen Final (`B2-QA-02`)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **03 — UI/UX Specialist** | `B2-UI-03`, `B2-UI-04` | ✅ APROBADO | `EmptyState` retrocompatible (`fullScreen = true`), altura dinámica Yoga segura sin `flex: 1` expansivo, `useSearchOverlayHeight` extraído con SRP y cleanup limpio, 0 regresiones de Track 1, todos los archivos ≤ 175 LOC, 33/33 barrels `.ts` puros, 100% EN/ES. |

### Resolución del Gate (`B2-QA-02`)
🟢 **GATE APROBADO** — Track 2 del Ciclo 2 cumple el 100% de los controles estáticos, arquitectónicos y anti-regresión definidos en `AGENTS.md` y `docs/architecture/02_BLUEPRINT.md`.

---

## 5. Declaración de Jurisdicción QA

- **Archivos de producción modificados (`src/`, `app/`):** Ninguno (`0` cambios).
- **Artefacto generado:** `docs/audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md` (dentro de la jurisdicción exclusiva del Departamento 05).
