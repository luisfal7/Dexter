# 08 — Gate QA de Ciclo 4 / Track 1: Rendimiento y Carga Masiva en Top Tier (`B4-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B4-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/04_BLUEPRINT.md` (Ciclo 4 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `4fb7afd` (`B4-PLAT-01` — `04-platform`) · `f3e8eab` (`B4-DATA-01` — `02-data`) · `287276f` (`B4-UI-01` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · TanStack Query v5 + Persister |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo de Track 1 del Ciclo 4 (`B4-DATA-01`, `B4-PLAT-01`, `B4-UI-01`): CLI estático, auditoría arquitectónica/rendimiento de los 15 archivos tocados + barrido global del repositorio, suite ejecutable en memoria (Node) y trazabilidad de los 5 casos Android/iOS |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B4-QA-01` sobre la integración de los tres tickets del **Track 1 del Ciclo 4**: `B4-PLAT-01` (`4fb7afd`), `B4-DATA-01` (`f3e8eab`) y `B4-UI-01` (`287276f`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores** y `npx expo-doctor --verbose` con **18/18 checks**), la auditoría del Singleton GraphQL `v1beta2`, la virtualización `O(1)` de `FlatList` con `recyclingKey`, las pruebas ejecutables en memoria en Node (ordenando 1,350 ítems en **< 0.4 ms**) y los estándares globales de `AGENTS.md` aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B4-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio |
| 2 | **Salud Expo SDK 54** | `npx expo-doctor --verbose` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados**, 0 advertencias ni conflictos |
| 3 | **Capa de datos GraphQL + Fallback** | `src/shared/api/` y `src/features/top-tier/{types,services,hooks}/` | ✅ Aprobado | Singleton `pokeApiGraphQlClient` en `src/shared/api/`, `0` nuevas dependencias en `package.json`, `0` imports RN/Expo, `queryKey: [...queryKeys.topTier, 'catalog']` con `staleTime = 24h` |
| 4 | **Virtualización `O(1)` y `expo-image`** | `TopTierView.tsx` y `TopTierItem.tsx` | ✅ Aprobado | `getItemLayout` exacto con `TOP_TIER_ROW_STRIDE = 92` (`84 + 8`), `initialNumToRender = 12`, `maxToRenderPerBatch = 15`, `windowSize = 7`, `updateCellsBatchingPeriod = 50`, `removeClippedSubviews`, `recyclingKey` + `cachePolicy="memory-disk"`, `0` closures inline en `renderItem`, `scrollToOffset(0)` y pull-to-refresh |
| 5 | **Límite ≤ 180 LOC y estándares globales** | Todo `app/` + `src/` | ✅ Aprobado | Máximo en `top-tier/components/`: **176 LOC** (`TopTierItem.tsx`) ≤ **180 LOC**; `0` `any`, `0` colores hardcodeados, **177/177** llaves i18n EN/ES, **33/33** barrels `.ts` puros (`TopTierItem` privado), `0` deep imports y **100%** comentarios EN/ES |
| 6 | **Suite ejecutable en memoria (Node)** | `topTier.adapter.ts`, `topTier.service.ts` | ✅ Aprobado | `adaptGraphQlCatalogToTopTier` PASS, `sortTopTierPokemon` (1,350 ítems: `desc = 0.32 ms`, `asc = 0.22 ms` < 10 ms), `fetchTopTierCatalog` (3/3 escenarios GraphQL + fallback REST) |

---

## 1. Validación CLI (`npx tsc --noEmit` y `npx expo-doctor --verbose`)

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **18/18 checks passed. No issues detected!**).

---

## 2. Auditoría Arquitectónica y de Rendimiento por Ticket

### 2.1 `B4-DATA-01` (`f3e8eab` — Departamento `02-data`)
- **`src/shared/api/pokeApiGraphQlClient.ts` (39 LOC) y `src/shared/api/index.ts` (10 LOC):** Singleton Axios dedicado apuntando a `https://graphql.pokeapi.co/v1beta2` con `timeout: 15_000`, cabeceras JSON, interceptor de errores en `__DEV__` y `0` nuevas dependencias en `package.json`.
- **`topTier.dto.ts` (71 LOC), `topTier.types.ts` (28 LOC), `types/index.ts` (8 LOC):** DTOs GraphQL `v1beta2` (`pokemonstats`, `pokemontypes`, `TopTierGraphQlResponseDto`) estrictamente privados; `types/index.ts` expone solo los tipos de dominio (`TopTierCatalogResult`, `TopTierDataSource`, `TopTierPokemon`, `TopTierSortOrder`).
- **`topTier.adapter.ts` (149 LOC):** Mappers puros `graphQlToTopTierPokemon` y `adaptGraphQlCatalogToTopTier` con deduplicación por `id`, descarte de entradas sin stats o con `totalStats <= 0`, filtrado estricto contra `CANONICAL_TYPE_SET` y URLs centralizadas con `getOfficialArtworkUrl(id)`.
- **`topTier.service.ts` (164 LOC) y `services/index.ts` (16 LOC):**
  - Query GraphQL mínima (`id`, `name`, `pokemonstats { base_stat }`, `pokemontypes(order_by: { slot: asc }) { type { name } }`) en 1 POST HTTP.
  - Todas las funciones async declaran retorno explícito `Promise<T>` (`fetchTopTierCatalogViaGraphQl`, `fetchTopTierFallbackViaRest`, `fetchTopTierCatalog`).
  - Fallback automático REST (`FALLBACK_REST_LIMIT = 150`, `MAX_CONCURRENT_REQUESTS = 15`) marcando `isPartial: items.length < totalCount` y `source: 'rest-fallback'`.
- **`useTopTierPokemon.ts` (96 LOC):** Migrado a `useQuery<TopTierCatalogResult, Error>` con `queryKey: [...queryKeys.topTier, 'catalog']`, `staleTime: TOP_TIER_STALE_TIME_MS` (`24h`), `0` imports de `react-native`/`expo-*`, exponiendo `{ pokemonList, totalAvailable, isPartial, sortOrder, toggleSortOrder, isLoading, isRefetching, isError, error, refetch }`.

### 2.2 `B4-PLAT-01` (`4fb7afd` — Departamento `04-platform`)
- **`src/shared/i18n/locales/en.json` y `es.json`:** Añaden `topTier.error` y `topTier.partialNotice` (`{{loaded}}`, `{{total}}`) con paridad exacta **177/177 llaves** (`0` faltantes o sobrantes).

### 2.3 `B4-UI-01` (`287276f` — Departamento `03-ui`)

| Archivo (`src/features/top-tier/components/`) | LOC | Límite (≤ 180) | Verificación de rendimiento y estándares | Estado |
|---|---:|:---:|---|:---:|
| `TopTierItem.tsx` | `176` | ≤ 180 | `TOP_TIER_ITEM_HEIGHT = 84`, `TOP_TIER_ITEM_MARGIN_BOTTOM = spacing.sm` (`8`), `TOP_TIER_ROW_STRIDE = 92`; `onPress: (pokemon: TopTierPokemon) => void` con `useCallback`; `expo-image` con `recyclingKey={String(item.id)}` y `cachePolicy="memory-disk"`; `React.memo` | ✅ |
| `TopTierView.tsx` | `171` | ≤ 180 | `getItemLayout` `O(1)` sobre `TOP_TIER_ROW_STRIDE`; `initialNumToRender = 12`, `maxToRenderPerBatch = 15`, `windowSize = 7`, `updateCellsBatchingPeriod = 50`, `removeClippedSubviews`; `renderItem` sin closure inline; `scrollToOffset({ offset: 0, animated: true })` al cambiar orden; `refreshing`/`onRefresh`; banner `isPartial` + `EmptyState` de error con `common.retry` | ✅ |
| `TopTierContainer.tsx` | `72` | ≤ 180 | Conecta `pokemonList`, `totalAvailable`, `isPartial`, `sortOrder`, `toggleSortOrder`, `isLoading`, `isRefetching`, `isError` y `handleRefresh` hacia `TopTierView` | ✅ |
| `TopTierSortButton.tsx` | `63` | ≤ 180 | Sin regresiones, memoizado | ✅ |
| `TopTierView.styles.ts` | `62` | ≤ 180 | Tokens `@/shared/theme` para `partialBanner`, `partialBannerText`, `retryButton`, `retryLabel`; `0` colores hardcodeados | ✅ |
| `index.ts` | `3` | ≤ 180 | Barrel `.ts` puro exponiendo solo `TopTierContainer` (`TopTierItem` y constantes de stride privados) | ✅ |

---

## 3. Resultados de Verificación Ejecutable en Memoria (Node)

Se transpilaron en memoria `topTier.adapter.ts` y `topTier.service.ts` con el compilador TypeScript del workspace ejecutando todas las aserciones de `B4-QA-01`:

### 3.1 `adaptGraphQlCatalogToTopTier` (✅ PASS)
- **Suma `totalStats`:** Arceus (`6 × 120 = 720`), Charizard (`78+84+78+109+85+100 = 534`) ✅
- **Filtrado canónico de tipos:** Descartó el tipo no canónico `'stellar'` y slots `null`, conservando `['normal']` y `['fire', 'flying']` ✅
- **Validación y deduplicación:** Descartó entradas duplicadas por `id`, entradas con `pokemonstats: []` y entradas con `totalStats === 0` ✅
- **URL oficial:** Generó `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{id}.png` ✅

### 3.2 `sortTopTierPokemon` sobre 1,350 elementos (✅ PASS)
- **Ordenamiento `desc` (1,350 ítems):** **`0.32 ms`** (< 10 ms) — verificado orden estricto descendente por `totalStats` con desempate determinista por `id` ascendente ✅
- **Ordenamiento `asc` (1,350 ítems):** **`0.22 ms`** (< 10 ms) — verificado orden estricto ascendente por `totalStats` con desempate determinista por `id` ascendente ✅

### 3.3 `fetchTopTierCatalog` — Resiliencia Nivel 1 / Nivel 2 (✅ 3/3 PASS)
- **Caso A (Éxito GraphQL en 1 POST):** `graphQlCalls = 1`, `restCalls = 0`, `source = 'graphql'`, `isPartial = false`, `totalCount = 2` ✅
- **Caso B (Respuesta GraphQL con `errors[]` → Fallback REST):** `graphQlCalls = 1`, `restCalls = 3` (1 listado + 2 detalles), `source = 'rest-fallback'`, `isPartial = true`, `totalCount = 1302` ✅
- **Caso C (Excepción de red `ECONNABORTED` en GraphQL → Fallback REST):** Activó respaldo REST devolviendo `source = 'rest-fallback'` e `isPartial = true` ✅

---

## 4. Matriz de Validación en Dispositivo Android e iOS (Trazabilidad + Protocolo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, estáticas y pruebas unitarias en memoria sin un dispositivo físico o emulador conectado. Los 5 casos de `B4-QA-01` fueron **verificados por código y ejecución en Node**; se incluye la lista de control lista para confirmación final en Expo Go / Emulador Android & iOS SDK 54.

| Caso | Escenario (`04_BLUEPRINT.md`) | Verificación técnica en código / Node | Estado QA | Confirmación en Expo Go / Dispositivo |
|---|---|---|---|---|
| **Caso 1** | **Carga en frío:** Top Tier muestra catálogo completo (~1,300+ Pokémon) con ranking global real desde `#1` sin cargas de 30 en 30 | `fetchTopTierCatalogViaGraphQl` obtiene todo el catálogo en 1 POST; `useTopTierPokemon` ordena globalmente en `desc` (< 0.4 ms) | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 2** | **Caché persistida:** Salir y volver a entrar (y reiniciar app) → render instantáneo desde `AsyncStorage` | `useQuery` con `queryKey: ['top-tier', 'catalog']`, `staleTime: 24h`, persistido globalmente por `PersistQueryClientProvider` (`gcTime: 72h`) | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 3** | **Scroll rápido de 1,300+ filas:** Fling vertical rápido en Android sin frames en blanco ni sprites mezclados | `getItemLayout` `O(1)` (`TOP_TIER_ROW_STRIDE = 92`), `removeClippedSubviews`, `windowSize = 7`, `recyclingKey={String(item.id)}` y `cachePolicy="memory-disk"` en `expo-image`, sin closure inline en `renderItem` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 4** | **Toggle orden `desc` ↔ `asc` + detalle:** Reordena instantáneamente, desplaza al tope (`#1`) y navega a `/pokemon/[id]` | `handleToggleSortOrder` invoca `onToggleSortOrder()` + `listRef.current?.scrollToOffset({ offset: 0, animated: true })`; `TopTierItem` pasa `item` vía `useCallback` a `handleSelectPokemon` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 5** | **Pull-to-refresh y offline:** Pull-to-refresh revalida limpiamente; sin conexión muestra `topTier.error` con botón `common.retry` | `FlatList` expone `refreshing={isRefetching}` y `onRefresh={onRefresh}`; cuando `isError && pokemonList.length === 0` muestra `EmptyState` con `topTier.error` y botón `common.retry` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |

---

## 5. Dictamen Final por Departamento (Track 1 / Ciclo 4)

| Departamento | Ticket | Estado | Observaciones |
|---|---|:---:|---|
| **02 — Data & API Engineer** | `B4-DATA-01` | ✅ APROBADO | Singleton GraphQL `v1beta2`, `0` nuevas dependencias npm, fallback REST automático, `queryKey` de catálogo con `staleTime = 24h`, `0` imports RN/Expo, `100%` `Promise<T>` y EN/ES. |
| **04 — Expo Platform Engineer** | `B4-PLAT-01` | ✅ APROBADO | Paridad exacta **177/177** llaves en `en.json` y `es.json` (`topTier.error`, `topTier.partialNotice`). |
| **03 — UI/UX Specialist** | `B4-UI-01` | ✅ APROBADO | `FlatList` `O(1)` (`getItemLayout`, `TOP_TIER_ROW_STRIDE = 92`, `removeClippedSubviews`), `recyclingKey` + `memory-disk` en `expo-image`, `0` closures inline, `scrollToOffset(0)`, pull-to-refresh, banner `isPartial` y estado de error; todos los archivos ≤ 176 LOC y 100% EN/ES. |

### Resolución del Gate (`B4-QA-01`)
🟢 **GATE APROBADO** — Track 1 del Ciclo 4 cumple el 100% de los controles estáticos, arquitectónicos, de rendimiento y ejecutables definidos en `AGENTS.md` y `docs/architecture/04_BLUEPRINT.md`.

---

## 6. Declaración de Jurisdicción QA

- **Archivos de producción modificados (`src/`, `app/`, `package.json`):** Ninguno (`0` cambios).
- **Artefacto generado:** `docs/audit/08_CYCLE4_TOP_TIER_PERF_QA.md` (dentro de la jurisdicción exclusiva del Departamento 05).
