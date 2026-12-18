# 04 — Blueprint del Ciclo 4: Rendimiento y Carga Masiva en Top Tier (`B4-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 completado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) *(ARCHIVADO)* · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) *(ARCHIVADO)* · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) *(ARCHIVADO)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 4:** Prefijo único **`B4-`** (`B4-DATA-XX`, `B4-UI-XX`, `B4-PLAT-XX`, `B4-QA-XX`)

---

## 1. Objetivo del Ciclo 4

Tras consolidar la arquitectura Feature-First (Ciclo 1), la usabilidad del buscador en Android/iOS (Ciclo 2) y las noticias localizadas dinámicas (Ciclo 3), el **Ciclo 4** resuelve el principal cuello de botella de red y experiencia de usuario restante en **Dexter**: la carga masiva y virtualización del catálogo completo de Pokémon (~1,300+ entradas) en la pantalla **Top Tier**.

### Índice de Tracks del Ciclo 4

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Carga masiva instantánea del catálogo completo en Top Tier vía PokéAPI GraphQL `v1beta2` + fallback REST + caché persistida + `FlatList` `O(1)` | **P0** | `B4-DATA-01`, `B4-PLAT-01`, `B4-UI-01`, `B4-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [08_CYCLE4_TOP_TIER_PERF_QA.md](../audit/08_CYCLE4_TOP_TIER_PERF_QA.md)) |

---

## 2. Track 1 — Auditoría Actual de Top Tier (Solo Lectura) — ✅ COMPLETADO

> **Cierre de Track 1 y Ciclo 4 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B4-PLAT-01` (`4fb7afd`), `B4-DATA-01` (`f3e8eab`) y `B4-UI-01` (`287276f`) fueron integrados, aprobados por el Gate QA `B4-QA-01` en [08_CYCLE4_TOP_TIER_PERF_QA.md](../audit/08_CYCLE4_TOP_TIER_PERF_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, `sortTopTierPokemon` en `< 0.4 ms` sobre 1,350 ítems, 3/3 escenarios GraphQL + fallback REST, 177/177 llaves EN/ES, todos los componentes ≤ 176 LOC) y **validados manualmente en emulador Android** (carga masiva rápida del catálogo completo, caché persistida, scroll fluido a 60fps sin parpadeo de sprites y toggle de orden instantáneo).

### 2.1 Cuellos de Botella Detectados en el Código Actual

1. **Explosión N+1 sobre REST y *over-fetching* extremo (`src/features/top-tier/services/topTier.service.ts:12-16,32-91`):**
   - `fetchTopTierPage` obtiene 30 recursos (`TOP_TIER_PAGE_SIZE = 30`) y dispara **30 llamadas individuales** `GET /pokemon/{name}` en bloques de 10 (`MAX_CONCURRENT_REQUESTS = 10`).
   - Cada respuesta REST de `/pokemon/{name}` pesa ~100–250 KB (incluye `moves`, `game_indices`, `abilities`, `sprites`, `cries`, `held_items` que se descartan al **99%**) solo para leer `id`, `name`, `stats[].base_stat` y `types[].type.name`.
   - Cargar todo el catálogo (~1,300 Pokémon) por REST exige **~1,344 peticiones HTTP** y **~150–250 MB** de JSON crudo.
2. **Ranking matemáticamente incompleto e inestable (`src/features/top-tier/hooks/useTopTierPokemon.ts:44-80`):**
   - Al usar `useInfiniteQuery` de 30 en 30, la primera pantalla solo clasifica los Pokémon `#1–#30` (Kanto inicial), mostrando un ranking irreal que se reordena bruscamente cada vez que el usuario hace scroll o pulsa *"Cargar más"*.
3. **Virtualización de `FlatList` sin ajustar para listas largas (`src/features/top-tier/components/TopTierView.tsx:54-63,126-135`, `TopTierItem.tsx:52-68`):**
   - `<FlatList>` no declara `getItemLayout`, `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, `updateCellsBatchingPeriod` ni `removeClippedSubviews`.
   - `renderItem` crea una clausura inline `onPress={() => onSelectPokemon(item)}` en cada render (L59), invalidando `React.memo(TopTierItem)`.
   - `<Image>` de `expo-image` en `TopTierItem.tsx:64-68` no declara `recyclingKey` ni `cachePolicy="memory-disk"`, exponiendo la lista a parpadeos de sprites en *flings* rápidos.
4. **Manejo de errores incompleto (`TopTierContainer.tsx:12-20`, `TopTierView.tsx:117-125`):**
   - `useTopTierPokemon()` expone `isError` y `refetch`, pero `TopTierContainer` los ignora y no ofrece estado de error con reintento ni *pull-to-refresh*.

---

## 3. Evaluación de Estrategias y Decisión Arquitectónica

| Estrategia Evaluada | Requests HTTP (~1,300 Pokémon) | Transferencia Estimada | Latencia Inicial | Exactitud del Ranking | Impacto en RAM/Batería |
|---|---:|---:|---:|---|---|
| **A. Actual (REST 30 en 30)** | ~1,344 requests | ~150–250 MB | Minutos (manual) | ❌ Falsa hasta 44 páginas | Medio (prolongado) |
| **B. REST Batching agresivo (100 en 100)** | ~1,315 requests | ~150–250 MB | 20–45 s | ⚠️ Parcial con saltos | ❌ Alto (rate-limit / GC spikes) |
| **C. ✅ Elegida: PokéAPI GraphQL `v1beta2` (1 query mínima) + Caché persistida (`AsyncStorage`) + Fallback REST acotado + `FlatList` `O(1)`** | **1 POST HTTP** | **~180–260 KB (~45–65 KB gzip)** | **< 1 s** (**0 ms** hidratado) | ✅ **100% exacta desde el 1er frame** | ✅ Mínimo (~160 KB en RAM) |

### 3.1 Arquitectura Objetivo para Track 1

```mermaid
flowchart TD
    Hook["useTopTierPokemon() (02-data)<br/>useQuery(['top-tier', 'catalog'], staleTime: 24h)<br/>PersistQueryClientProvider (AsyncStorage 72h)"]
    Service["fetchTopTierCatalog() (02-data)"]
    GQL["Nivel 1 (Primario): pokeApiGraphQlClient<br/>POST https://graphql.pokeapi.co/v1beta2<br/>1 sola query: id, name, base_stat, type.name"]
    REST["Nivel 2 (Fallback automático si GraphQL falla):<br/>pokeApiClient REST en bloques acotados (150 Pokémon)<br/>marca isPartial: true"]
    Adapter["topTier.adapter.ts<br/>Modelo plano TopTierPokemon (~120 B/ítem)<br/>sortTopTierPokemon (desc / asc O(N log N) < 2ms)"]
    UI["TopTierView + TopTierItem (03-ui)<br/>FlatList con getItemLayout O(1) (altura fija)<br/>removeClippedSubviews · recyclingKey en expo-image<br/>scrollToOffset(0) al alternar orden · Pull-to-Refresh"]

    Hook --> Service
    Service --> GQL
    GQL -.->|Error / Timeout| REST
    GQL --> Adapter
    REST --> Adapter
    Adapter --> Hook --> UI
```

### 3.2 Principios Técnicos Clave
1. **Cero nuevas dependencias npm:** Se añade un Singleton dedicado `pokeApiGraphQlClient` en `src/shared/api/pokeApiGraphQlClient.ts` construido con `axios` (ya instalado), respetando **SRP** y **Open/Closed** sin alterar `pokeApiClient` (REST).
2. **Proyección GraphQL mínima y verificación live de esquema `v1beta2`:**
   - La query solicita exclusivamente `id`, `name`, `base_stat` y `type { name }` (descartando el 99% del payload REST).
   - Durante `B4-DATA-01`, `02-data` verificará contra `https://graphql.pokeapi.co/v1beta2` los nombres exactos de relaciones del esquema `v1beta2` (`pokemonstats`/`pokemontypes` vs `pokemon_stats`/`pokemon_types`), manteniendo DTOs internos privados en `topTier.dto.ts`.
3. **Resiliencia automática:** Si el endpoint GraphQL `v1beta2` sufriera una caída temporal, `fetchTopTierCatalog()` cae transparentemente a una carga REST controlada (`FALLBACK_REST_LIMIT = 150`, `MAX_CONCURRENT_REQUESTS = 15`) devolviendo `isPartial: true` para notificar discretamente al usuario y permitir reintento mediante *pull-to-refresh*.
4. **Caché persistida de larga duración:** `useQuery` bajo `PersistQueryClientProvider` con `TOP_TIER_STALE_TIME_MS = 24h` (y `gcTime` de `72h` del `queryClient`) evita descargar el catálogo en cada visita y entrega render instantáneo desde `AsyncStorage`.
5. **Virtualización `O(1)` a 60fps en Android/iOS:** `TopTierItem` fija `height: 84` + margen `8` (`TOP_TIER_ROW_STRIDE = 92`), habilitando `getItemLayout` determinista, `removeClippedSubviews`, `recyclingKey={String(item.id)}` en `expo-image`, `React.memo` efectivo sin closures inline en `renderItem` y `scrollToOffset({ offset: 0, animated: true })` al cambiar `desc` ↔ `asc`.

---

## 4. Tickets Atómicos Priorizados — Ciclo 4 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B4-DATA-01<br/>(02-data — GraphQL Singleton + Full Catalog + Fallback)"]
    P1["B4-PLAT-01<br/>(04-platform — i18n keys error/partial)"]
    U1["B4-UI-01<br/>(03-ui — FlatList O(1), recyclingKey, Pull-to-Refresh)"]
    Q1["B4-QA-01<br/>(05-qa — Gate Track 1)"]

    D1 --> U1
    P1 --> U1
    U1 --> Q1
```

---

### 4.1 Departamento `02-data` (*Data & API Engineer*)

#### `B4-DATA-01` — [P0] ✅ COMPLETADO (`f3e8eab`) — Crear Singleton GraphQL de PokéAPI y migrar Top Tier a carga completa en 1 petición con fallback REST controlado
- **Jurisdicción:** `src/shared/api/**`, `src/features/top-tier/{types,services,hooks}/**`
- **Dependencias:** Ninguna (puede ejecutarse en paralelo con `B4-PLAT-01`).
- **Archivos en alcance:**
  - `src/shared/api/pokeApiGraphQlClient.ts` *(nuevo Singleton Axios)*
  - `src/shared/api/index.ts` *(exportar `pokeApiGraphQlClient`)*
  - `src/features/top-tier/types/topTier.dto.ts`
  - `src/features/top-tier/types/topTier.types.ts` *(y `types/index.ts`)*
  - `src/features/top-tier/services/topTier.adapter.ts`
  - `src/features/top-tier/services/topTier.service.ts` *(y `services/index.ts`)*
  - `src/features/top-tier/hooks/useTopTierPokemon.ts`
- **Tareas:**
  1. Crear `src/shared/api/pokeApiGraphQlClient.ts` apuntando a `https://graphql.pokeapi.co/v1beta2` (`POST`, `Content-Type: application/json`, `Accept: application/json`, `timeout: 15_000`, interceptor de errores en `__DEV__`) y exportarlo en `src/shared/api/index.ts`.
  2. Definir en `topTier.dto.ts` los DTOs estrictos de respuesta GraphQL `v1beta2` (`TopTierGraphQlResponseDto`, `TopTierGraphQlPokemonDto`, `TopTierGraphQlErrorDto`), verificando previamente los nombres exactos de los campos de stats y tipos contra el esquema live `v1beta2`, y conservar los DTOs REST para el fallback.
  3. Definir en `topTier.types.ts`:
     ```ts
     export type TopTierDataSource = 'graphql' | 'rest-fallback';

     export interface TopTierCatalogResult {
       items: TopTierPokemon[];
       totalCount: number;
       isPartial: boolean;
       source: TopTierDataSource;
     }
     ```
  4. Añadir en `topTier.adapter.ts` los mappers puros `graphQlToTopTierPokemon` y `adaptGraphQlCatalogToTopTier` (validando que el Pokémon tenga stats > 0, filtrando tipos canónicos con `CANONICAL_TYPE_SET`, calculando `totalStats` y generando `imageUrl` vía `getOfficialArtworkUrl(id)`).
  5. Implementar en `topTier.service.ts`:
     - `fetchTopTierCatalogViaGraphQl(): Promise<TopTierCatalogResult>` ejecutando **1 sola query GraphQL** por todo el catálogo (sin `moves` ni `sprites`), validando ausencia de `errors` GraphQL y `items.length > 0`.
     - `fetchTopTierFallbackViaRest(): Promise<TopTierCatalogResult>` como respaldo automático si GraphQL falla (`FALLBACK_REST_LIMIT = 150`, `MAX_CONCURRENT_REQUESTS = 15`, `isPartial: items.length < totalCount`).
     - `fetchTopTierCatalog(): Promise<TopTierCatalogResult>` orquestando Nivel 1 (GraphQL) → Nivel 2 (REST fallback).
  6. Refactorizar `useTopTierPokemon()` en `useTopTierPokemon.ts`:
     - Migrar de `useInfiniteQuery` a `useQuery<TopTierCatalogResult, Error>` con `queryKey: [...queryKeys.topTier, 'catalog']`, `queryFn: fetchTopTierCatalog`, `staleTime: TOP_TIER_STALE_TIME_MS` (`24h`).
     - Deduplicar por `id` y memoizar el ordenamiento `desc` / `asc` (`sortTopTierPokemon`).
     - Exponer contrato limpio: `{ pokemonList, totalAvailable, isPartial, sortOrder, toggleSortOrder, isLoading, isRefetching, isError, error, refetch }`.
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`), `0` nuevas dependencias npm, `0` imports de `react-native`/`expo-*`.
  - Carga del catálogo completo (~1,300+ Pokémon) en **1 sola petición HTTP GraphQL** con fallback automático verificado a REST si GraphQL falla.
  - Persistencia transparente en `AsyncStorage` mediante `PersistQueryClientProvider`.
  - Barrels `.ts` puros (`topTier.dto.ts` privado) y 100% comentarios bilingües EN/ES.

---

### 4.2 Departamento `04-platform` (*Expo Platform Engineer*)

#### `B4-PLAT-01` — [P1] ✅ COMPLETADO (`4fb7afd`) — Añadir llaves `i18next` de error y aviso de catálogo parcial en Top Tier
- **Jurisdicción:** `src/shared/i18n/**`
- **Dependencias:** Ninguna (puede ejecutarse en paralelo con `B4-DATA-01`).
- **Archivos en alcance:**
  - `src/shared/i18n/locales/en.json`
  - `src/shared/i18n/locales/es.json`
- **Tareas:**
  1. Añadir en `topTier` con paridad exacta EN/ES:
     - `topTier.error`: `"Could not load Pokémon ranking."` / `"No se pudo cargar el ranking Pokémon."`
     - `topTier.partialNotice`: `"Showing {{loaded}} of {{total}} Pokémon. Pull down to retry full catalog."` / `"Mostrando {{loaded}} de {{total}} Pokémon. Desliza hacia abajo para reintentar el catálogo completo."`
- **Criterios de aceptación:**
  - Paridad estricta de llaves entre `en.json` y `es.json` (**177/177** llaves).
  - `npx tsc --noEmit` en **0 errores**, `npx expo-doctor` en **18/18 checks**.

---

### 4.3 Departamento `03-ui` (*UI/UX Specialist*)

#### `B4-UI-01` — [P0] ✅ COMPLETADO (`287276f`) — Optimizar `FlatList` `O(1)`, `TopTierItem` con `recyclingKey` + altura fija, estado de error y *pull-to-refresh*
- **Jurisdicción:** `src/features/top-tier/components/**`
- **Dependencias:** `B4-DATA-01`, `B4-PLAT-01`.
- **Archivos en alcance:**
  - `src/features/top-tier/components/TopTierItem.tsx`
  - `src/features/top-tier/components/TopTierView.tsx`
  - `src/features/top-tier/components/TopTierView.styles.ts`
  - `src/features/top-tier/components/TopTierContainer.tsx`
- **Tareas:**
  1. **`TopTierItem.tsx`:**
     - Definir y exportar constantes de geometría determinista (`TOP_TIER_ITEM_HEIGHT = 84`, `TOP_TIER_ITEM_MARGIN_BOTTOM = spacing.sm`, `TOP_TIER_ROW_STRIDE = TOP_TIER_ITEM_HEIGHT + TOP_TIER_ITEM_MARGIN_BOTTOM`) y fijar `height: TOP_TIER_ITEM_HEIGHT` en `styles.container`.
     - Cambiar `onPress: () => void` a `onPress: (pokemon: TopTierPokemon) => void` (usando `useCallback` interno `() => onPress(item)`) para eliminar closures inline en `TopTierView.renderItem` y preservar `React.memo`.
     - Configurar `<Image>` de `expo-image` con `recyclingKey={String(item.id)}` y `cachePolicy="memory-disk"`.
  2. **`TopTierView.tsx` y `TopTierView.styles.ts`:**
     - Retirar la paginación manual (`loadMoreButton`, `onEndReached`, `isFetchingNextPage`, `hasNextPage`).
     - Optimizar `<FlatList>` para 1,300+ elementos:
       - `ref={listRef}` para ejecutar `listRef.current?.scrollToOffset({ offset: 0, animated: true })` cuando el usuario alterna `sortOrder`.
       - `getItemLayout={getItemLayout}` basado en `TOP_TIER_ROW_STRIDE`.
       - `initialNumToRender={12}`, `maxToRenderPerBatch={15}`, `windowSize={7}`, `updateCellsBatchingPeriod={50}`, `removeClippedSubviews`.
       - `refreshing={isRefetching}` y `onRefresh={onRefresh}` (pull-to-refresh nativo).
     - Añadir banner discreto con tokens del tema cuando `isPartial` sea `true` (`t('topTier.partialNotice', { loaded: pokemonList.length, total: totalAvailable })`), y estado de error (`EmptyState` con `t('topTier.error')` + botón `t('common.retry')`) cuando `isError && pokemonList.length === 0`.
  3. **`TopTierContainer.tsx`:**
     - Conectar `{ pokemonList, totalAvailable, isPartial, sortOrder, toggleSortOrder, isLoading, isRefetching, isError, refetch }` de `useTopTierPokemon()` hacia `TopTierView`.
- **Criterios de aceptación:**
  - Scroll fluido a 60fps recorriendo 1,300+ filas en Android e iOS sin parpadeo de sprites ni saltos de layout.
  - Alternar `desc` ↔ `asc` reordena instantáneamente y posiciona la lista en `#1`.
  - Todos los archivos modificados ≤ **180 LOC**, `0` `any`, `0` colores hardcodeados, `expo-image` con `recyclingKey`, `0` llamadas a API/TanStack Query en vistas presentacionales, barrels `.ts` puros (`TopTierItem` / constantes internas sin fugas indeseadas en barrel raíz) y 100% comentarios bilingües EN/ES.

---

### 4.4 Departamento `05-qa` (*QA & Release Lead*)

#### `B4-QA-01` — [P0] ✅ APROBADO (`docs/audit/08_CYCLE4_TOP_TIER_PERF_QA.md`) — Gate QA de Cierre de Track 1 del Ciclo 4
- **Estado de cierre:** 🟢 **APROBADO** en [08_CYCLE4_TOP_TIER_PERF_QA.md](../audit/08_CYCLE4_TOP_TIER_PERF_QA.md) + **Validación manual en emulador Android completada (2026-12-18)**.
- **Jurisdicción:** `docs/audit/**` (solo lectura en `src/` y `app/`).
- **Dependencias:** `B4-DATA-01`, `B4-PLAT-01`, `B4-UI-01`.
- **Protocolo de verificación obligatorio:**
  1. **CLI estático:** `npx tsc --noEmit` (**0 errores**) y `npx expo-doctor --verbose` (**18/18 checks**).
  2. **Auditoría arquitectónica y de rendimiento:**
     - Confirmar Singleton `pokeApiGraphQlClient` en `src/shared/api/`, `0` nuevas dependencias en `package.json`, `0` imports de RN/Expo en `src/features/top-tier/{types,services,hooks}/`, y `queryKey: [...queryKeys.topTier, 'catalog']` con `staleTime = 24h`.
     - Confirmar en `TopTierView.tsx` y `TopTierItem.tsx`: `getItemLayout` exacto contra `TOP_TIER_ROW_STRIDE`, `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews`, `recyclingKey` + `cachePolicy="memory-disk"` en `expo-image`, y ausencia de closure inline en `renderItem`.
     - Confirmar ≤ **180 LOC** por componente UI, `0` `any`, `0` colores hardcodeados, paridad `177/177` llaves EN/ES, `33/33` barrels `.ts` puros, `0` deep imports y `100%` comentarios EN/ES.
  3. **Verificación ejecutable en memoria (Node):**
     - `adaptGraphQlCatalogToTopTier`: valida suma `totalStats`, filtrado de tipos canónicos, descarte de entradas sin stats y URL oficial `getOfficialArtworkUrl`.
     - `sortTopTierPokemon`: verifica orden `desc` y `asc` con desempate por `id` sobre ~1,300+ elementos midiendo tiempo de ejecución (< 10 ms).
     - `fetchTopTierCatalog`: simula (a) éxito GraphQL en 1 POST (`isPartial: false`, `source: 'graphql'`) y (b) fallo GraphQL activando fallback REST controlado (`isPartial: true`, `source: 'rest-fallback'`).
  4. **Matriz de validación en dispositivo Android e iOS (Expo Go / Emulador SDK 54):**
     - **Caso 1 (Carga en frío):** Abrir Top Tier → muestra el catálogo completo (~1,300+ Pokémon) en 1–2 s con ranking global real desde `#1` sin cargas de 30 en 30.
     - **Caso 2 (Caché persistida):** Salir y volver a entrar (y reiniciar app) → render instantáneo desde `AsyncStorage`.
     - **Caso 3 (Scroll rápido de 1,300+ filas):** Fling vertical rápido en Android sin frames en blanco ni sprites mezclados.
     - **Caso 4 (Toggle orden `desc` ↔ `asc` + detalle):** Alterna orden instantáneamente, hace scroll al tope (`#1`) y navega correctamente a `/pokemon/[id]`.
     - **Caso 5 (Pull-to-refresh y offline):** Pull-to-refresh revalida limpiamente; sin conexión muestra `topTier.error` con botón `common.retry`.
- **Entregable:** Emitir dictamen formal (`APROBADO` / `RECHAZADO`) en `docs/audit/08_CYCLE4_TOP_TIER_PERF_QA.md`.

---

## 5. Criterios Globales del Ciclo 4

Todo track del Ciclo 4 mantiene sin concesiones el estándar de ingeniería de **Dexter**:
- **0 errores** en `npx tsc --noEmit` (`strict: true`, `0` `any`).
- **18/18 checks** en `npx expo-doctor`.
- **Arquitectura Feature-First estricta:** `src/shared/` + `src/features/<feature>/` + barrels `.ts` puros + alias `@/` + pureza de capas.
- **Comentarios bilingües (EN/ES)** e **internacionalización 100% `i18next`** en cada archivo nuevo o modificado.
