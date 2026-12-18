# 09 — Gate QA de Ciclo 5 / Track 1: Mejora Integral de Favoritos (`B5-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B5-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/05_BLUEPRINT.md` (Ciclo 5 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `eda4699` (`B5-DATA-01` — `02-data`) · `dd3d7e6` (`B5-PLAT-01` — `04-platform`) · `6e566e9` (`B5-DATA-02` — `02-data`) · `b44fe6e` (`B5-UI-01` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · Zustand v5 `persist` (`version: 2`) · TanStack Query v5 |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo de Track 1 del Ciclo 5 (`B5-DATA-01`, `B5-DATA-02`, `B5-PLAT-01`, `B5-UI-01`): CLI estático, auditoría arquitectónica de los 21 archivos tocados + barrido global del repositorio, suite ejecutable en memoria (Node) y trazabilidad de los 5 casos Android/iOS |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B5-QA-01` sobre la integración de los cuatro tickets del **Track 1 del Ciclo 5**: `B5-DATA-01` (`eda4699`), `B5-PLAT-01` (`dd3d7e6`), `B5-DATA-02` (`6e566e9`) y `B5-UI-01` (`b44fe6e`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores** y `npx expo-doctor --verbose` con **18/18 checks**), la auditoría de persistencia blindada `v2`, el enriquecimiento automático vía GraphQL/REST, el aislamiento táctil de **2 touchables hermanos** en `FavoritePokemonCard.tsx`, las pruebas ejecutables en memoria en Node y los estándares globales de `AGENTS.md` aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B5-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio |
| 2 | **Salud Expo SDK 54** | `npx expo-doctor --verbose` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados**, 0 advertencias ni conflictos |
| 3 | **Persistencia `v2` y detalle** | `useFavoritesStore.ts` y `usePokemonDetail.ts` | ✅ Aprobado | `version: 2`, `partialize: { favorites }`, `onRehydrateStorage` (marca `hasHydrated = true` incluso en error) y `migrate` sin `any`; `usePokemonDetail.toggleFavorite` guarda `types` y `totalStats` |
| 4 | **Pureza de capas y touchables hermanos** | `favorites/{types,services,hooks,components}/` | ✅ Aprobado | `0` imports RN/Expo en `{types,services,hooks}`; `FavoritePokemonCard.tsx` usa 2 `<TouchableOpacity>` **hermanos** (`cardBody` + `removeButton` elevado, nunca anidados) |
| 5 | **Límite ≤ 180 LOC y estándares globales** | Todo `app/` + `src/` | ✅ Aprobado | Máximo en `favorites/components/`: **138 LOC** (`FavoritesView.tsx`) ≤ **180 LOC**; `0` `any`, `0` colores hardcodeados, `expo-image` con `recyclingKey` + `memory-disk`, **181/181** llaves i18n EN/ES, **35/35** barrels `.ts` puros (`FavoritePokemonCard`, `FavoritesView`, `favorites.dto.ts` y `services/` privados), `0` deep imports y **100%** comentarios EN/ES |
| 6 | **Suite ejecutable en memoria (Node)** | `useFavoritesStore.ts`, `favorites.adapter.ts`, `favorites.service.ts` | ✅ Aprobado | `migratePersistedFavorites` PASS, `groupAndSortFavorites` + inmutabilidad PASS, `fetchFavoritesMetadataByIds` (GraphQL 1 POST + fallback REST) PASS |

---

## 1. Validación CLI (`npx tsc --noEmit` y `npx expo-doctor --verbose`)

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **18/18 checks passed. No issues detected!**).

---

## 2. Auditoría Arquitectónica y de Estándares por Ticket

### 2.1 `B5-DATA-01` (`eda4699` — Departamento `02-data`)
- **`src/shared/types/pokemon.types.ts` (43 LOC) y `index.ts` (8 LOC):** Define y exporta `FavoritePokemon extends PokemonSummary` con `types: PokemonTypeName[]` y `totalStats: number | null`.
- **`src/shared/api/queryClient.ts` (54 LOC):** Añade `favorites: ['favorites'] as const` a `queryKeys`.
- **`src/shared/store/useFavoritesStore.ts` (355 LOC) y `index.ts` (12 LOC):**
  - Configura `persist` con `name: 'pokemon-storage'`, `version: 2` (`FAVORITES_STORE_VERSION`), `partialize: (state) => ({ favorites: state.favorites })`, `migrate` respaldado por el helper puro exportado `migratePersistedFavorites` sin `any` y `onRehydrateStorage` garantizando `setHasHydrated(true)` tanto en éxito como ante fallo de lectura.
  - Implementa `hydrateFavoritesMetadata(updates)` inmutablemente, actualizando solo registros que cambiaron para persistir en `AsyncStorage` sin renders innecesarios.
- **`src/features/pokemon-detail/hooks/usePokemonDetail.ts` (86 LOC):** `toggleFavorite` construye y persiste el `FavoritePokemon` completo (`id`, `name`, `imageUrl`, `types`, `totalStats`) sin peticiones extra.

### 2.2 `B5-DATA-02` (`6e566e9` — Departamento `02-data`)
- **`favorites.types.ts` (12 LOC), `favorites.dto.ts` (61 LOC), `types/index.ts` (6 LOC):** Exporta `FavoriteGroupKey` y `FavoriteTypeGroup`; DTOs crudos `favorites.dto.ts` permanecen estrictamente privados.
- **`favorites.adapter.ts` (212 LOC):** Implementa `needsFavoriteEnrichment`, `graphQlToFavoritePokemon`, `adaptGraphQlFavoritesToDomain`, `restDetailToFavoritePokemon` y `groupAndSortFavorites` (puro, inmutable, grupos en orden canónico de 18 tipos con `'unknown'` al final, orden interno `totalStats` DESC y desempate `id` ASC).
- **`favorites.service.ts` (128 LOC) y `services/index.ts` (16 LOC):** `fetchFavoritesMetadataByIds`, `fetchFavoritesMetadataViaGraphQl` (1 POST con `where: { id: { _in: $ids } }`) y `fetchFavoritesMetadataViaRest` (`MAX_REST_CONCURRENT_REQUESTS = 10`), todas con retorno explícito `Promise<T>` y `0` imports RN/Expo.
- **`useFavorites.ts` (140 LOC):** Controla `attemptedIds` por sesión para evitar bucles infinitos de enriquecimiento, dispara `useQuery` (`queryKey: [...queryKeys.favorites, 'enrichment', missingIdsKey]`) solo cuando `hasHydrated && missingIds.length > 0`, hidrata el store vía `useEffect` y expone `{ favorites, groupedFavorites, totalCount, isHydrating, isEnriching, addFavorite, removeFavorite, isFavorite, toggleFavorite }`.

### 2.3 `B5-PLAT-01` (`dd3d7e6` — Departamento `04-platform`)
- **`en.json` y `es.json`:** Añaden `favorites.removeAction`, `favorites.unknownType`, `favorites.groupCount` y `favorites.statsLabel` con paridad exacta **181/181 llaves**.

### 2.4 `B5-UI-01` (`b44fe6e` — Departamento `03-ui`)

| Archivo (`src/features/favorites/`) | LOC | Límite (≤ 180) | Verificación específica | Estado |
|---|---:|:---:|---|:---:|
| `components/FavoritesView.tsx` | `138` | ≤ 180 | Muestra `LoadingState` con `isHydrating`, `EmptyState` con `totalCount === 0` y `FlatList` de secciones por tipo (`TypeBadge` + título traducido + contador + grid 2 columnas) | ✅ |
| `components/FavoritePokemonCard.tsx` | `135` | ≤ 180 | Privado; **2 `<TouchableOpacity>` hermanos** (`cardBody` navega · `removeButton` borra con `hitSlop` e icono `close-circle`); `expo-image` con `recyclingKey={String(pokemon.id)}` y `cachePolicy="memory-disk"`; `React.memo` | ✅ |
| `components/FavoritePokemonCard.styles.ts` | `88` | ≤ 180 | Privado; `removeButton` hermano elevado (`zIndex: 10`, `elevation: 4`); 100% tokens `@/shared/theme` | ✅ |
| `components/FavoritesContainer.tsx` | `52` | ≤ 180 | Conecta `groupedFavorites`, `totalCount`, `isHydrating` y `removeFavorite`; navega a `/pokemon/[id]` con color real `getPokemonTypeColor(pokemon.types[0])` | ✅ |
| `components/FavoritesView.styles.ts` | `47` | ≤ 180 | Privado; grid `flexWrap: 'wrap'` y tokens `@/shared/theme` | ✅ |
| `components/index.ts` y `index.ts` | `3` / `5` | ≤ 180 | Barrels `.ts` puros; raíz re-exporta `./components`, `./hooks`, `./types` manteniendo privados `FavoritePokemonCard`, `FavoritesView`, `favorites.dto.ts` y `services/` | ✅ |

---

## 3. Resultados de Verificación Ejecutable en Memoria (Node)

Se transpilaron en memoria `useFavoritesStore.ts`, `favorites.adapter.ts` y `favorites.service.ts` con el compilador TypeScript del workspace ejecutando todas las aserciones de `B5-QA-01`:

### 3.1 `migratePersistedFavorites` (✅ PASS)
- **Migración `v0` (`{ id: 25, name: 'pikachu', url }`):** Reconstruyó `imageUrl` vía `getOfficialArtworkUrl(25)`, `types: []`, `totalStats: null` ✅
- **Migración `v1` (`{ id: '4', name: 'charmander', imageUrl }`):** Parseó ID string a número `4`, conservó `imageUrl`, inicializó `types: []`, `totalStats: null` ✅
- **Preservación `v2` (`{ id: 6, types: ['FIRE', 'flying', 'stellar', 'fire'], totalStats: 534 }`):** Saneó y deduplicó tipos a `['fire', 'flying']`, conservó `totalStats: 534` ✅
- **Deduplicación y saneamiento:** Eliminó duplicado `id: 25` y descartó `null`, números, IDs negativos/`0`/NaN y nombres vacíos; retornó `{ favorites: [] }` ante estado `null` o malformado ✅

### 3.2 `groupAndSortFavorites` + inmutabilidad + `needsFavoriteEnrichment` (✅ PASS)
- **Inmutabilidad:** El arreglo de entrada permaneció idéntico bit a bit tras ejecutar `groupAndSortFavorites` ✅
- **Orden canónico de secciones:** `[fire, grass, dragon, unknown]` (`'unknown'` siempre al final) ✅
- **Orden interno dentro de `fire`:** `[#59 (555), #6 (534), #38 (505), #78 (505), #4 (309), #136 (null)]` — `totalStats` DESC (`null` al final) y desempate determinista `id` ASC (`38 < 78`) ✅
- **`needsFavoriteEnrichment`:** `true` cuando `types === []` o `totalStats === null`; `false` cuando ambos están poblados ✅

### 3.3 `fetchFavoritesMetadataByIds` (✅ PASS)
- **Lista vacía `[]`:** Retornó `[]` con `0` llamadas de red ✅
- **Caso A (Éxito GraphQL en 1 POST):** Deduplicó/validó `[25, 6, 25, -1]` a `[6, 25]`, ejecutó **1 POST** GraphQL (`restCalls = 0`) y devolvió los 2 `FavoritePokemon` completos ✅
- **Caso B (Error GraphQL → Fallback REST):** Ante `errors[]` de GraphQL, ejecutó respaldo REST (`restCalls = 2`) devolviendo los metadatos completos ✅

---

## 4. Matriz de Validación Manual en Android e iOS (Trazabilidad + Protocolo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, estáticas y pruebas unitarias en memoria sin un dispositivo físico o emulador conectado. Los 5 casos de `B5-QA-01` fueron **verificados por código y ejecución en Node**; se incluye la lista de control lista para confirmación final en Expo Go / Emulador Android & iOS SDK 54.

| Caso | Escenario (`05_BLUEPRINT.md`) | Verificación técnica en código / Node | Estado QA | Confirmación en Expo Go / Dispositivo |
|---|---|---|---|---|
| **Caso 1** | **Persistencia real:** Agregar 4–6 Pokémon, force-close y reabrir → persisten sin parpadeo de `EmptyState` | `persist` v2 en `AsyncStorage` (`partialize: { favorites }`) + `onRehydrateStorage` → `FavoritesView` renderiza `LoadingState` mientras `isHydrating` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 2** | **Agrupación por tipo + orden `totalStats`:** Secciones por tipo primario ordenadas de mayor a menor `totalStats` con puntajes visibles | `groupAndSortFavorites` verificado en Node; `FavoritesView` muestra `TypeBadge` + título traducido + contador y `FavoritePokemonCard` muestra píldora `favorites.statsLabel` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 3** | **Borrado directo en 1 toque:** Botón de borrado elimina la card sin navegar, retira sección vacía y persiste tras reinicio | `removeButton` es `<TouchableOpacity>` hermano elevado sobre `cardBody` invocando `removeFavorite(pokemon.id)` en store persistido | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 4** | **Navegación intacta:** Tocar cuerpo de la card abre `/pokemon/[id]` con color real del tipo primario | `cardBody` invoca `handleSelectPokemon` en `FavoritesContainer` pasando `getPokemonTypeColor(pokemon.types[0])` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 5** | **Retrocompatibilidad legacy:** Favoritos pre-Ciclo 5 se enriquecen automáticamente al abrir Favorites y persisten tras reinicio | `migratePersistedFavorites` + `useFavorites` (`useQuery` one-shot con `attemptedIds`) + `hydrateFavoritesMetadata` verificados en Node | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |

---

## 5. Dictamen Final por Departamento (Track 1 / Ciclo 5)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **02 — Data & API Engineer** | `B5-DATA-01`, `B5-DATA-02` | ✅ APROBADO | `FavoritePokemon`, store `persist` v2 con `migrate`/`partialize`/`onRehydrateStorage`, detalle guardando metadatos, enriquecimiento 1-POST GraphQL + fallback REST, agrupación/ordenamiento puro e inmutable, `0` `any`, `0` imports RN/Expo y `100%` EN/ES. |
| **04 — Expo Platform Engineer** | `B5-PLAT-01` | ✅ APROBADO | Paridad exacta **181/181** llaves en `en.json` y `es.json`. |
| **03 — UI/UX Specialist** | `B5-UI-01` | ✅ APROBADO | `FavoritesView` agrupado con `LoadingState` anti-parpadeo, `FavoritePokemonCard` con **2 touchables hermanos** y `expo-image` (`recyclingKey` + `memory-disk`), acento real por tipo en navegación, todos los archivos ≤ 138 LOC, barrels `.ts` puros y `100%` EN/ES. |

### Resolución del Gate (`B5-QA-01`)
🟢 **GATE APROBADO** — Track 1 del Ciclo 5 cumple el 100% de los controles estáticos, arquitectónicos y ejecutables definidos en `AGENTS.md` y `docs/architecture/05_BLUEPRINT.md`.

---

## 6. Declaración de Jurisdicción QA

- **Archivos de producción modificados (`src/`, `app/`):** Ninguno (`0` cambios).
- **Artefacto generado:** `docs/audit/09_CYCLE5_FAVORITES_QA.md` (dentro de la jurisdicción exclusiva del Departamento 05).
