# 05 — Blueprint del Ciclo 5: Mejora Integral de Favoritos (`B5-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 completado, hotfix `4149ae5` integrado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 5:** Prefijo único **`B5-`** (`B5-DATA-XX`, `B5-UI-XX`, `B5-PLAT-XX`, `B5-QA-XX`)

---

## 1. Objetivo del Ciclo 5

Evolucionar el feature **Favorites** de una lista plana básica hacia una colección personal confiable, estructurada y rápida de gestionar:
1. **Persistencia blindada** entre cierres y reinicios completos de la app con migración retrocompatible de esquema (`version: 2`).
2. **Organización inteligente:** Agrupación por **tipo primario** y ordenamiento interno por **estadísticas totales (`totalStats` DESC, desempate determinista por `id` ASC)**.
3. **Gestión directa desde la card:** Botón visible y accesible para quitar un Pokémon de favoritos con un solo toque, sin disparar navegación al detalle.

### Índice de Tracks del Ciclo 5

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Persistencia blindada v2 + enriquecimiento automático de metadatos + agrupación por tipo y `totalStats` + borrado directo en card | **P0** | `B5-DATA-01`, `B5-DATA-02`, `B5-PLAT-01`, `B5-UI-01`, `B5-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [09_CYCLE5_FAVORITES_QA.md](../audit/09_CYCLE5_FAVORITES_QA.md) + hotfix `4149ae5`) |

---

## 2. Track 1 — Auditoría Actual de Favorites (Solo Lectura) — ✅ COMPLETADO

> **Cierre de Track 1 y Ciclo 5 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B5-DATA-01` (`eda4699`), `B5-PLAT-01` (`dd3d7e6`), `B5-DATA-02` (`6e566e9`) y `B5-UI-01` (`b44fe6e`) fueron integrados, aprobados por el Gate QA `B5-QA-01` en [09_CYCLE5_FAVORITES_QA.md](../audit/09_CYCLE5_FAVORITES_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, 181/181 llaves EN/ES, 35/35 barrels `.ts` puros, todos los componentes ≤ 138 LOC), complementados con el **hotfix `4149ae5`** (`fix(data): resolve pokemon-species from species reference for alternate forms`, que resuelve `pokemon-species` vía referencia `species` para formas alternativas al abrir detalle y guardar en favoritos) y **validados manualmente en emulador Android** (persistencia entre reinicios completos, agrupación por tipo y orden `totalStats` DESC, borrado en 1 toque sin navegar y navegación con acento de tipo primario).

### 2.1 Brechas Identificadas en el Código Actual

1. **Persistencia sin versionado, sin `partialize` y sin control de hidratación (`src/shared/store/useFavoritesStore.ts:8-73`):**
   - Utiliza Zustand v5 `persist` + `AsyncStorage` (`pokemon-storage`), pero **no define `version`, `migrate`, `partialize` ni `onRehydrateStorage`**.
   - Al arrancar la app en frío, `AsyncStorage` es asíncrono y `favorites` inicia en `[]` brevemente, produciendo un parpadeo de `EmptyState` antes de rehidratar.
   - No existe migración formal para favoritos guardados con esquemas previos (entradas sin `types`/`totalStats` o entradas pre-Ciclo 1 con `{ id, name, url }` sin `imageUrl`).
2. **Descarte de metadatos ya disponibles al agregar favoritos (`src/features/pokemon-detail/hooks/usePokemonDetail.ts:56-67`):**
   - `PokemonDetail` (`src/features/pokemon-detail/types/pokemonDetail.types.ts:23-36`) ya contiene `pokemon.types: PokemonTypeName[]` y `pokemon.totalStats: number` en memoria.
   - Sin embargo, `toggleFavorite` construye únicamente `PokemonSummary` (`{ id, name, imageUrl }`), descartando `types` y `totalStats` al persistir.
3. **Ausencia de capa de servicios/adaptadores y de agrupación en `src/features/favorites/`:**
   - El feature actualmente solo contiene `hooks/useFavorites.ts` y `components/` (sin `types/` ni `services/`).
   - `FavoritesView.tsx:72-80` renderiza un `FlatList` plano de 2 columnas en orden de inserción, sin agrupación por tipo ni ordenamiento por `totalStats`.
4. **Acoplamiento a `PokemonCard` sin acción de borrado y acento fijo (`FavoritesView.tsx:39-45`, `FavoritesContainer.tsx:16-28`):**
   - `FavoritesView` reutiliza `PokemonCard` de `@/features/pokedex`, el cual no posee botón de eliminación ni muestra `totalStats`.
   - `FavoritesContainer.tsx:23` navega pasando siempre `color: colors.primary` en lugar del color real del tipo primario del Pokémon.

---

## 3. Diseño Arquitectónico para Track 1

### 3.1 Flujo de Datos, Migración y Enriquecimiento

```mermaid
flowchart TD
    Detail["usePokemonDetail (02-data)<br/>toggleFavorite guarda FavoritePokemon completo<br/>{ id, name, imageUrl, types, totalStats } (0 requests extra)"]
    Store["useFavoritesStore (02-data · Zustand v5 persist v2)<br/>AsyncStorage ('pokemon-storage') · partialize: { favorites }<br/>onRehydrateStorage -> hasHydrated · migrate(v0/v1 -> v2)"]
    Enrich["useFavorites() (02-data)<br/>Detecta favoritos legacy con types=[] o totalStats=null<br/>1 POST GraphQL (id: _in) + fallback REST -> hydrateFavoritesMetadata()"]
    Group["groupAndSortFavorites() (02-data)<br/>Agrupa por types[0] ?? 'unknown'<br/>Ordena grupos en orden canónico ('unknown' al final)<br/>Ordena cada grupo: totalStats DESC, id ASC"]
    UI["FavoritesContainer -> FavoritesView -> FavoritePokemonCard (03-ui)<br/>Secciones por tipo (TypeBadge + título + count) + Grid 2 cols<br/>Card con 2 touchables HERMANOS (cuerpo navega · botón quita favorito)"]

    Detail --> Store
    Store --> Enrich
    Enrich -.->|Persiste 1 sola vez| Store
    Enrich --> Group --> UI
```

### 3.2 Decisiones Técnicas Clave
1. **Modelo de dominio `FavoritePokemon` (`src/shared/types/pokemon.types.ts`):**
   ```ts
   export interface FavoritePokemon extends PokemonSummary {
     types: PokemonTypeName[];
     totalStats: number | null;
   }
   ```
   - `totalStats: number | null` y `types: PokemonTypeName[]` permiten distinguir inequívocamente un favorito completo de un registro migrado de `v1` que requiere enriquecimiento (`types.length === 0 || totalStats === null`).
2. **Persistencia blindada `version: 2` (`src/shared/store/useFavoritesStore.ts`):**
   - **`partialize`:** Persiste únicamente `{ favorites: state.favorites }` (excluyendo `hasHydrated` y acciones).
   - **`onRehydrateStorage`:** Marca `hasHydrated = true` al finalizar la hidratación desde `AsyncStorage` (incluso ante error de lectura, evitando bloqueos infinitos).
   - **`migrate(persistedState: unknown, version: number)`:** Valida cada elemento con *type guards* estrictos (sin `any`), reconstruye `imageUrl` vía `getOfficialArtworkUrl(id)` si faltaba en registros legacy, inicializa `types: []` y `totalStats: null` cuando estén ausentes y deduplica por `id`.
   - **`hydrateFavoritesMetadata(enriched: readonly FavoritePokemon[])`:** Mezcla inmutablemente los metadatos recuperados de favoritos legacy y los guarda en `AsyncStorage` para que los futuros reinicios requieran **0 peticiones de red**.
3. **Enriquecimiento único para favoritos legacy (`src/features/favorites/services/favorites.service.ts`):**
   - Reutiliza `pokeApiGraphQlClient` (Ciclo 4) con una query parametrizada `where: { id: { _in: $ids } }` para resolver en **1 solo POST** todos los favoritos legacy pendientes, con fallback automático a `pokeApiClient` REST (`/pokemon/{id}`) si GraphQL falla.
   - `useFavorites()` ejecuta el `useQuery` únicamente cuando `hasHydrated && missingIds.length > 0` (`queryKey: [...queryKeys.favorites, 'enrichment', missingIdsKey]`).
4. **Orden determinista de grupos y tarjetas (`favorites.adapter.ts`):**
   - Grupos ordenados por **orden canónico de los 18 tipos** (`CANONICAL_POKEMON_TYPES`), colocando `'unknown'` siempre al final — evita que las secciones salten impredeciblemente al borrar un favorito.
   - Dentro de cada tipo: **`totalStats` de mayor a menor** (`null` al final) con **desempate determinista por `id` ascendente**.
5. **Aislamiento táctil en `FavoritePokemonCard` (0 navegación accidental al borrar):**
   - Se crea un subcomponente privado dedicado `FavoritePokemonCard.tsx` (sin alterar `PokemonCard` de `pokedex`, respetando **SRP** y **Open/Closed**).
   - La tarjeta usa un `<View style={styles.card}>` contenedor con **dos `<TouchableOpacity>` hermanos (nunca anidados)**:
     1. `cardBody` (`onPress` → navega a `/pokemon/[id]` con color real de `types[0]`).
     2. `removeButton` (posicionado en la esquina superior derecha como hermano independiente, con `hitSlop={metrics.hitSlop}` y `accessibilityLabel` traducido → invoca `onRemove(pokemon.id)` sin propagar evento al cuerpo de la card).

---

## 4. Tickets Atómicos Priorizados — Ciclo 5 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B5-DATA-01<br/>(02-data — FavoritePokemon + Store v2 + Detail)"]
    D2["B5-DATA-02<br/>(02-data — Enrichment + Grouping/Sorting)"]
    P1["B5-PLAT-01<br/>(04-platform — i18n keys favorites)"]
    U1["B5-UI-01<br/>(03-ui — Grouped FavoritesView + Card Delete)"]
    Q1["B5-QA-01<br/>(05-qa — Gate Track 1)"]

    D1 --> D2 --> U1 --> Q1
    P1 --> U1
```

---

### 4.1 Departamento `02-data` (*Data & API Engineer*)

#### `B5-DATA-01` — [P0] ✅ COMPLETADO (`eda4699`) — Definir `FavoritePokemon`, endurecer persistencia Zustand v5 (`version: 2` + `migrate` + `hasHydrated`) y guardar metadatos desde `usePokemonDetail`
- **Jurisdicción:** `src/shared/types/**`, `src/shared/store/**`, `src/shared/api/queryClient.ts`, `src/features/pokemon-detail/hooks/**`
- **Dependencias:** Ninguna (puede ejecutarse en paralelo con `B5-PLAT-01`).
- **Archivos en alcance:**
  - `src/shared/types/pokemon.types.ts` y `src/shared/types/index.ts`
  - `src/shared/api/queryClient.ts`
  - `src/shared/store/useFavoritesStore.ts` y `src/shared/store/index.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
- **Tareas:**
  1. Añadir y exportar `FavoritePokemon` en `src/shared/types/pokemon.types.ts` (`extends PokemonSummary` con `types: PokemonTypeName[]` y `totalStats: number | null`).
  2. Añadir `favorites: ['favorites'] as const` a `queryKeys` en `src/shared/api/queryClient.ts`.
  3. Actualizar `useFavoritesStore.ts`:
     - Cambiar `favorites` a `FavoritePokemon[]` y añadir `hasHydrated: boolean`, `setHasHydrated: (hydrated: boolean) => void` y `hydrateFavoritesMetadata: (updates: readonly FavoritePokemon[]) => void`.
     - Configurar `persist` con `version: 2`, `partialize: (state) => ({ favorites: state.favorites })`, `onRehydrateStorage` (marcando `setHasHydrated(true)` al finalizar o fallar) y `migrate(persistedState: unknown, _version: number)` estrictamente tipada (sin `any`) que normalice registros legacy (`url` → `getOfficialArtworkUrl(id)`, `types` filtrados contra los 18 tipos canónicos o `[]`, `totalStats` numérico válido o `null`, deduplicación por `id`).
     - Exportar el helper puro `migratePersistedFavorites(persistedState: unknown)` (o mantenerlo testeable) para validación unitaria en QA.
  4. Actualizar `toggleFavorite` en `src/features/pokemon-detail/hooks/usePokemonDetail.ts` para persistir `{ id: pokemon.id, name: pokemon.name, imageUrl: pokemon.artworkUrl, types: pokemon.types, totalStats: pokemon.totalStats }`.
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`, `0` imports de React Native/Expo).
  - Favoritos nuevos guardan `types` y `totalStats` inmediatamente y sobreviven a cierres/reinicios completos.
  - Registros `v0`/`v1` en `AsyncStorage` migran sin pérdida de datos ni excepciones.
  - Barrels `.ts` puros y 100% comentarios bilingües EN/ES.

#### `B5-DATA-02` — [P0] ✅ COMPLETADO (`6e566e9`) — Implementar enriquecimiento automático de favoritos legacy y agrupación/ordenamiento por tipo y `totalStats`
- **Jurisdicción:** `src/features/favorites/{types,services,hooks}/**`
- **Dependencias:** `B5-DATA-01`.
- **Archivos en alcance:**
  - `src/features/favorites/types/{favorites.types.ts, favorites.dto.ts, index.ts}` *(nuevos)*
  - `src/features/favorites/services/{favorites.adapter.ts, favorites.service.ts, index.ts}` *(nuevos)*
  - `src/features/favorites/hooks/useFavorites.ts` y `src/features/favorites/hooks/index.ts`
- **Tareas:**
  1. Definir en `favorites.types.ts` los modelos públicos `FavoriteGroupKey = PokemonTypeName | 'unknown'` y `FavoriteTypeGroup = { type: FavoriteGroupKey; items: FavoritePokemon[] }` (y DTOs internos privados en `favorites.dto.ts`).
  2. Implementar en `favorites.adapter.ts`:
     - `needsFavoriteEnrichment(pokemon: FavoritePokemon): boolean` (`pokemon.types.length === 0 || pokemon.totalStats === null`).
     - `groupAndSortFavorites(favorites: readonly FavoritePokemon[]): FavoriteTypeGroup[]` agrupando por tipo primario (`types[0] ?? 'unknown'`), ordenando grupos en orden canónico (`'unknown'` al final) y ordenando cada grupo por `totalStats` DESC (`null` al final) con desempate `id` ASC, sin mutar el arreglo original.
     - Adaptadores GraphQL/REST a `FavoritePokemon`.
  3. Implementar en `favorites.service.ts`:
     - `fetchFavoritesMetadataByIds(ids: readonly number[]): Promise<FavoritePokemon[]>` ejecutando **1 POST** a `pokeApiGraphQlClient` (`where: { id: { _in: $ids } }`, `pokemonstats`, `pokemontypes`) con fallback automático a `pokeApiClient` REST (`/pokemon/{id}`) en bloques acotados si GraphQL falla.
  4. Actualizar `useFavorites()` en `hooks/useFavorites.ts`:
     - Leer `favorites`, `hasHydrated`, `hydrateFavoritesMetadata`, `addFavorite`, `removeFavorite`, `isFavorite`, `toggleFavorite` de `useFavoritesStore`.
     - Calcular `missingIds` memoizado y disparar `useQuery` (`queryKey: [...queryKeys.favorites, 'enrichment', missingIdsKey]`, `enabled: hasHydrated && missingIds.length > 0`).
     - Persistir en el store vía `useEffect` cuando lleguen metadatos enriquecidos (`hydrateFavoritesMetadata(enriched)`).
     - Exponer `{ favorites, groupedFavorites, totalCount, isHydrating, isEnriching, addFavorite, removeFavorite, isFavorite, toggleFavorite }`.
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`), `0` imports de React Native/Expo en `types/`, `services/` y `hooks/`.
  - Todas las funciones async en `services/` con retorno explícito `Promise<T>`.
  - `groupAndSortFavorites` es pura, determinista y no muta su entrada.
  - Barrels `.ts` puros (`favorites.dto.ts` y `services/` privados respecto al barrel raíz) y 100% comentarios EN/ES.

---

### 4.2 Departamento `04-platform` (*Expo Platform Engineer*)

#### `B5-PLAT-01` — [P1] ✅ COMPLETADO (`dd3d7e6`) — Añadir llaves `i18next` para agrupación por tipo, puntaje y borrado rápido en Favorites
- **Jurisdicción:** `src/shared/i18n/**`
- **Dependencias:** Ninguna (puede ejecutarse en paralelo con `B5-DATA-01`).
- **Archivos en alcance:**
  - `src/shared/i18n/locales/en.json`
  - `src/shared/i18n/locales/es.json`
- **Tareas:**
  1. Añadir bajo `favorites` con paridad exacta EN/ES:
     - `favorites.removeAction`: `"Remove {{name}} from favorites"` / `"Quitar a {{name}} de favoritos"`
     - `favorites.unknownType`: `"Other"` / `"Otros"`
     - `favorites.groupCount`: `"{{count}} Pokémon"` / `"{{count}} Pokémon"`
     - `favorites.statsLabel`: `"Total: {{total}}"` / `"Total: {{total}}"`
- **Criterios de aceptación:**
  - Paridad estricta de llaves EN/ES (**181/181** llaves).
  - `npx tsc --noEmit` en **0 errores**, `npx expo-doctor` en **18/18 checks**.

---

### 4.3 Departamento `03-ui` (*UI/UX Specialist*)

#### `B5-UI-01` — [P0] ✅ COMPLETADO (`b44fe6e`) — Rediseñar `Favorites` agrupado por tipo, ordenado por `totalStats` y con borrado directo en la card
- **Jurisdicción:** `src/features/favorites/components/**`, `src/features/favorites/index.ts`
- **Dependencias:** `B5-DATA-02`, `B5-PLAT-01`.
- **Archivos en alcance:**
  - `src/features/favorites/components/FavoritePokemonCard.tsx` *(nuevo subcomponente privado)*
  - `src/features/favorites/components/FavoritesView.tsx`
  - `src/features/favorites/components/FavoritesView.styles.ts` *(nuevo archivo de estilos privado)*
  - `src/features/favorites/components/FavoritesContainer.tsx`
  - `src/features/favorites/components/index.ts`
  - `src/features/favorites/index.ts` *(re-exportar `./components`, `./hooks` y `./types`)*
- **Tareas:**
  1. Crear `FavoritePokemonCard.tsx` (privado, ≤ 180 LOC):
     - Estructura de **2 touchables hermanos** dentro de un `<View style={styles.card}>` (nunca anidados):
       - `cardBody` (`TouchableOpacity` con `onPress(pokemon)` memoizado) mostrando `#ID`, `<Image>` de `expo-image` (`recyclingKey={String(pokemon.id)}`, `cachePolicy="memory-disk"`), nombre capitalizado, píldora de puntaje `t('favorites.statsLabel', { total })` (cuando `totalStats !== null`) y `TypeBadge` de los tipos.
       - `removeButton` (`TouchableOpacity` hermano en la esquina superior derecha con icono `Ionicons name="close-circle"` o `"heart"`/`"trash-outline"` claramente visible, `hitSlop={metrics.hitSlop}`, `accessibilityRole="button"`, `accessibilityLabel={t('favorites.removeAction', { name })}`) que invoca `onRemove(pokemon.id)` **sin disparar la navegación**.
  2. Refactorizar `FavoritesView.tsx` + `FavoritesView.styles.ts` (≤ 180 LOC cada uno):
     - Mientras `isHydrating` sea `true`, mostrar `LoadingState` para evitar el parpadeo de `EmptyState` durante la hidratación de `AsyncStorage`.
     - Cuando `totalCount === 0`, mostrar `EmptyState` (`favorites.emptyTitle` / `favorites.emptySubtitle`).
     - Cuando existan grupos, renderizar un `<FlatList>` de `FavoriteTypeGroup`: cada grupo muestra una cabecera limpia con `TypeBadge` (para tipos canónicos) + nombre traducido `t('pokedex.types.<type>')` (o `t('favorites.unknownType')` para `'unknown'`) + contador `t('favorites.groupCount', { count })`, seguido de una cuadrícula de 2 columnas (`flexWrap: 'wrap'`) de `FavoritePokemonCard`.
  3. Actualizar `FavoritesContainer.tsx`:
     - Conectar `{ groupedFavorites, totalCount, isHydrating, removeFavorite }` de `useFavorites()`.
     - Al seleccionar un Pokémon, pasar el color real del tipo primario (`pokemon.types.length > 0 ? getPokemonTypeColor(pokemon.types[0]) : colors.primary`) hacia `/pokemon/[id]`.
     - Pasar `onRemoveFavorite={removeFavorite}` hacia `FavoritesView`.
  4. Actualizar `src/features/favorites/index.ts` para re-exportar `./components`, `./hooks` y `./types` (manteniendo privados `FavoritePokemonCard`, `FavoritesView.styles.ts`, `favorites.dto.ts` y `services/`).
- **Criterios de aceptación:**
  - Tocar el botón de eliminar quita el Pokémon inmediatamente sin navegar al detalle; tocar el resto de la card navega a `/pokemon/[id]`.
  - Cada grupo muestra sus Pokémon ordenados de mayor a menor `totalStats`.
  - Todos los archivos modificados/nuevos ≤ **180 LOC**, `0` `any`, `0` colores hardcodeados (100% tokens `@/shared/theme`), `expo-image` exclusivo con `recyclingKey`, barrels `.ts` puros, `0` deep imports y `100%` comentarios bilingües EN/ES.

---

### 4.4 Departamento `05-qa` (*QA & Release Lead*)

#### `B5-QA-01` — [P0] ✅ APROBADO (`docs/audit/09_CYCLE5_FAVORITES_QA.md`) — Gate QA de Cierre de Track 1 del Ciclo 5
- **Estado de cierre:** 🟢 **APROBADO** en [09_CYCLE5_FAVORITES_QA.md](../audit/09_CYCLE5_FAVORITES_QA.md) + **Hotfix `4149ae5`** (`pokemon-species` para formas alternativas) + **Validación manual en emulador Android completada (2026-12-18)**.
- **Jurisdicción:** `docs/audit/**` (solo lectura en `src/` y `app/`).
- **Dependencias:** `B5-DATA-01`, `B5-DATA-02`, `B5-PLAT-01`, `B5-UI-01`.
- **Protocolo de verificación obligatorio:**
  1. **CLI estático:** `npx tsc --noEmit` (**0 errores**) y `npx expo-doctor --verbose` (**18/18 checks**).
  2. **Auditoría arquitectónica y de estándares:**
     - Confirmar `version: 2`, `partialize`, `onRehydrateStorage` y `migrate` sin `any` en `useFavoritesStore.ts`, y persistencia de `types`/`totalStats` en `usePokemonDetail.ts`.
     - Confirmar `0` imports RN/Expo en `src/features/favorites/{types,services,hooks}/`, y touchables **hermanos** (no anidados) en `FavoritePokemonCard.tsx`.
     - Confirmar ≤ **180 LOC** por componente UI, `0` `any`, `0` colores hardcodeados, `expo-image` exclusivo con `recyclingKey`, paridad `181/181` llaves EN/ES, barrels `.ts` puros (`FavoritePokemonCard` y `favorites.dto.ts` privados), `0` deep imports y `100%` comentarios EN/ES.
  3. **Suite ejecutable en memoria (Node):**
     - `migratePersistedFavorites`: verifica migración desde `v0/v1` (`{ id, name, url }` y `{ id, name, imageUrl }`), deduplicación por `id`, descarte de entradas inválidas y preservación de entradas `v2` válidas.
     - `groupAndSortFavorites`: verifica agrupación por tipo primario, ordenamiento interno `totalStats` DESC con desempate `id` ASC, orden canónico de grupos con `'unknown'` al final e inmutabilidad.
     - `fetchFavoritesMetadataByIds`: simula éxito GraphQL en 1 POST y fallback automático REST ante error GraphQL.
  4. **Matriz de validación manual en Android e iOS (Expo Go / Emulador SDK 54):**
     - **Caso 1 (Persistencia real):** Agregar 4–6 Pokémon de varios tipos, cerrar por completo la app (force-close) y reabrirla → todos persisten sin parpadeo de estado vacío.
     - **Caso 2 (Agrupación por tipo + orden `totalStats`):** Verificar secciones por tipo primario (ej. Fuego: Charizard `534` antes que Charmander `309`) con puntajes visibles.
     - **Caso 3 (Borrado directo en 1 toque):** Pulsar el botón de borrado en una card → desaparece al instante sin navegar al detalle, elimina la sección si era el último de ese tipo y permanece borrado tras reiniciar la app.
     - **Caso 4 (Navegación intacta):** Pulsar el cuerpo de una card → abre `/pokemon/[id]` con el color del tipo primario.
     - **Caso 5 (Retrocompatibilidad legacy):** Favoritos guardados antes del Ciclo 5 se enriquecen automáticamente al abrir Favorites y persisten tras reinicio.
- **Entregable:** Emitir dictamen formal (`APROBADO` / `RECHAZADO`) en `docs/audit/09_CYCLE5_FAVORITES_QA.md`.

---

## 5. Criterios Globales del Ciclo 5

Todo track del Ciclo 5 mantiene sin excepciones el estándar de ingeniería de **Dexter**:
- **0 errores** en `npx tsc --noEmit` (`strict: true`, `0` `any`).
- **18/18 checks** en `npx expo-doctor`.
- **Arquitectura Feature-First estricta:** `src/shared/` + `src/features/<feature>/` + barrels `.ts` puros + alias `@/` + pureza de capas.
- **Comentarios bilingües (EN/ES)** e **internacionalización 100% `i18next`** en cada archivo nuevo o modificado.
