# 11 — Blueprint del Ciclo 11: Pestaña de Movimientos Enriquecida, Filtros y Card Detallada por Ataque (`B11-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 y Track 2 completados y validados manualmente)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 11:** Prefijo único **`B11-`** (`B11-DATA-XX`, `B11-PLAT-XX`, `B11-UI-XX`, `B11-QA-XX`)

---

## 1. Objetivo y Estrategia en 2 Tracks Ordenados

Evolucionar la pestaña **Moves** de la pantalla de Detalle del Pokémon desde una lista plana truncada a 10 nombres hacia una experiencia completa de exploración táctica de ataques con **0 dependencias npm nuevas**, **0 ráfagas HTTP N+1**, fluidez en Pokémon con 80–200+ movimientos y **paridad estricta en los 10 idiomas oficiales**.

### Justificación de Estructura en 2 Tracks
Se divide el Ciclo 11 en **2 Tracks ordenados con Gates QA independientes** por tres razones técnicas:
1. **Aislamiento de riesgo y rendimiento:** El **Track 1** resuelve el enriquecimiento de datos en 1 sola petición GraphQL, la eliminación del truncamiento fijo (`MAX_VISIBLE_MOVES = 10`) con renderizado progresivo dentro del `Animated.ScrollView` y la convivencia de filtros sin conflicto de gestos. El **Track 2** construye encima la carga diferida bajo demanda (`GET /move/{slug}`) y el modal detallado de mecánicas sin mezclar ambos riesgos.
2. **Gobernanza de 10 idiomas manejable:** Dividir las llaves i18n en dos incrementos revisables evita diffs masivos simultáneos en los 10 diccionarios JSON y garantiza **0 llaves huérfanas** en cada Gate.
3. **Commits atómicos y pruebas acotadas:** Cada departamento mantiene todos sus archivos cómodamente **≤ 180 LOC** con validación manual incremental en emulador Android/iOS.

### Índice de Tracks del Ciclo 11

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Filas enriquecidas (nombre 10 idiomas, tipo, categoría Físico/Especial/Estado, Poder/Precisión/PP, contexto de aprendizaje) + filtros rápidos + revelación progresiva sin truncamiento a 10 | **P0** | `B11-DATA-01`, `B11-PLAT-01`, `B11-UI-01`, `B11-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [15_CYCLE11_MOVES_LIST_QA.md](../audit/15_CYCLE11_MOVES_LIST_QA.md)) |
| **Track 2** | Tarjeta detallada al tocar cualquier ataque (*Move Detail Card*) con carga diferida bajo demanda, estadísticas de combate, descripción localizada y mecánicas aplicables sin ruido visual | **P0** | `B11-DATA-02`, `B11-PLAT-02`, `B11-UI-02`, `B11-QA-02` | ✅ **COMPLETADO** (`2026-12-18` · [16_CYCLE11_MOVE_DETAIL_CARD_QA.md](../audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Diagnóstico Exacto)

Se auditaron `PokemonMoves.tsx`, `PokemonDetailTabContent.tsx`, `PokemonDetailTabs.tsx`, `PokemonDetailView.tsx`, `pokemonDetail.{dto,types,adapter,service}.ts`, `usePokemonDetail.ts`, `PokemonQuickPreviewModal.tsx` y `src/shared/theme/colors.ts`:

1. **Truncamiento actual y falta de metadatos (`PokemonMoves.tsx:8, 21`):**
   - `MAX_VISIBLE_MOVES = 10` oculta silenciosamente el ~90% del repertorio de movimientos de un Pokémon y renderiza únicamente cadenas de texto planas (`moves: readonly string[]`).
2. **Datos de aprendizaje ya presentes en red (`pokemonDetail.dto.ts:20-22`):**
   - `GET /pokemon/{id}` ya devuelve `moves[].version_group_details[]` (`level_learned_at`, `move_learn_method.name`, `version_group.url/name`), pero `PokemonMoveDto` actualmente ignora `version_group_details`. Extraerlo aporta **nivel y método de aprendizaje con 0 peticiones HTTP extra**.
3. **Catálogo GraphQL `v1beta2` ya existente (`pokemonDetail.service.ts:44-56` y `usePokemonDetail.ts:73-83`):**
   - Dexter ya ejecuta **1 sola petición POST GraphQL por idioma** (`move-names-v1`, `staleTime: 24h`, persistida en `AsyncStorage`) que devuelve `name` y `movenames` de los ~938 movimientos.
   - Ampliar esa misma consulta única con 5 campos livianos (`power`, `accuracy`, `pp`, `priority`, `type { name }` y la relación de clase de daño) provee **todos los datos de las filas enriquecidas en 0 peticiones HTTP adicionales** (~22 KB gzipped en total, 1 vez cada 24h por idioma).
   - *Hallazgo de optimización:* Hoy `PokemonQuickPreviewModal` invoca `usePokemonDetail` y dispara la consulta de movimientos aunque Quick Preview no muestra la pestaña *Moves*. Añadir una opción `{ includeMoveCatalog?: boolean }` (default `true`; `false` en Quick Preview) ahorra red y RAM en vista rápida.
4. **Restricciones críticas de scroll y gestos en la hoja inferior (`PokemonDetailView.tsx:113` y `PokemonDetailTabs.tsx:60-73, 105`):**
   - `PokemonMoves` vive dentro del `Animated.ScrollView` vertical de `PokemonDetailView` **y** dentro del `<GestureDetector gesture={panGesture}>` horizontal (`activeOffsetX: ±20`, `failOffsetY: ±20`) de `PokemonDetailTabs`.
   - **Trampa #1 (VirtualizedList anidada):** No se puede anidar un `FlatList` vertical dentro del `Animated.ScrollView` vertical sin romper el parallax y provocar advertencias de React Native; por otro lado, montar 150+ filas complejas de golpe causaría *jank*. **Solución:** filas planas `React.memo` sin sombras + **revelación progresiva en bloques de `25`** con botón *Ver más*, manteniendo < 16 ms al abrir la pestaña incluso en Mew (200+ ataques) y acceso al 100% del repertorio.
   - **Trampa #2 (ScrollView horizontal vs Swipe de pestañas):** Un `<ScrollView horizontal>` de chips dentro de `PokemonDetailTabs` pelearía con `panGesture` horizontal y cambiaría de pestaña por accidente al deslizar filtros. **Solución:** usar **2 filas compactas de chips con `flexWrap: 'wrap'`** (Métodos de aprendizaje disponibles + 4 categorías de daño), eliminando el conflicto horizontal por diseño en Android e iOS y en los 10 idiomas.
5. **Tokens del tema (`src/shared/theme/colors.ts`):**
   - Existen tokens para los 18 tipos elementales (`colors.types.*`), pero faltan tokens semánticos dedicados para las 3 categorías de daño (`physical`, `special`, `status`), que se añadirán en `ColorPalette` (`lightColors` y `darkColors`) para mantener `0` colores hardcodeados.

---

## 3. Decisiones Técnicas y Diseño Arquitectónico

### 3.1 Estrategia Híbrida de Datos (1 POST GraphQL Global + REST Diferido Bajo Demanda)

```mermaid
flowchart TD
    RestPoke["GET /pokemon/{id} (ya existente · detail-v6)<br/>Extrae moveEntries[] desde version_group_details<br/>(último version_group por ID · learnMethod + levelLearnedAt)"]
    GqlCatalog["1 POST GraphQL v1beta2 (ya existente · move-catalog-v2 · 24h)<br/>Todos los ~938 movimientos: localizedName, type, damageClass,<br/>power, accuracy, pp, priority (~22 KB gzip · 0 llamadas N+1)"]
    Merge["usePokemonDetail (useMemo · no bloquea About/Stats)<br/>Ordena: Level-Up (nivel asc) -> TM/HM -> Egg -> Tutor -> Other<br/>Expone enrichedMoves[] (0ms al abrir Moves · QuickPreview pasa includeMoveCatalog:false)"]
    Tap["Toque en una fila -> MoveDetailModal (Track 2)<br/>Cabecera temática + 4 stats (PWR/ACC/PP/PRI) a 0ms desde resumen"]
    LazyMove["useMoveDetail(slug, lang) · GET /move/{slug} (move-detail-v1 · 24h)<br/>Carga 100% diferida solo al tocar: flavorText localizado + mecánicas aplicables"]

    RestPoke --> Merge
    GqlCatalog --> Merge
    Merge --> Tap
    Tap --> LazyMove
```

### 3.2 Extracción de Contexto de Aprendizaje y Orden Determinista (`extractPokemonMoveEntries`)
- Cada entrada de `detailDto.moves[].version_group_details[]` incluye `version_group.url` cuyo ID final numérico (extraído con `extractResourceIdFromUrl`) crece cronológicamente en PokéAPI (`1` Red/Blue → `25` Scarlet/Violet).
- Para cada movimiento del Pokémon:
  1. Selecciona los detalles correspondientes al **mayor ID de `version_group`** disponible para ese movimiento (reflejando el aprendizaje más reciente y evitando ruido de generaciones obsoletas).
  2. Resuelve el método primario con prioridad `'level-up'` > `'machine'` > `'egg'` > `'tutor'` > `'other'` y guarda `learnMethods` únicos de ese grupo de versiones (permitiendo que un ataque aprendible por Nivel y MT coincida con ambos filtros).
  3. Registra `levelLearnedAt` (`number | null`: el nivel mínimo de aprendizaje cuando `level-up`, o `null` para otros métodos).
- **Ordenamiento por defecto en `resolveEnrichedPokemonMoves`:**
  1. `level-up` ordenados ascendentemente por `levelLearnedAt` (y alfabéticamente por nombre localizado en empate),
  2. `machine` (MT/MO),
  3. `egg` (Huevo),
  4. `tutor`,
  5. `other`.
- **Resiliencia sin GraphQL:** Si la consulta `move-catalog-v2` está cargando o falla offline, las filas renderizan inmediatamente con `formatMoveFallbackLabel(slug)`, método/nivel de aprendizaje y `—` en métricas faltantes, sin bloquear ni fallar la pantalla.

### 3.3 Coherencia Multi-Idioma en la Move Detail Card (Track 2)
- **`flavor_text_entries` (descripción oficial):** PokéAPI la provee en los idiomas oficiales (`en`, `es`, `fr`, `de`, `it`, `ja`, `ja-Hrkt`, `ko`, `zh-Hans`, `zh-Hant`; respaldo `pt-br → pt → en` en portugués). Se selecciona la entrada **más reciente** (mayor ID de `version_group`) siguiendo `getPokeApiLanguageChain(language)`.
- **Mecánicas estructuradas (`meta`, `target`, `generation`, `stat_changes`):** Traducidas al **100%** en los **10 diccionarios JSON** (reutilizando `pokedex.generations.<n>.name` y `pokemonDetail.stats.*` ya existentes) y renderizadas **condicionalmente** (se omiten campos nulos o en `0`, evitando ruido visual en ataques simples):
  - **Objetivo (`target`)** y **Generación de debut** (`pokedex.generations.<n>.name`)
  - **Estado alterado (`ailment`)** + probabilidad (`ailmentChance > 0`) — solo si `ailment !== 'none'`
  - **Probabilidad de retroceso (`flinchChance > 0`)**
  - **Tasa de golpe crítico (`critRate > 0`)** → `+critRate`
  - **Drenaje / Daño de retroceso (`drain !== 0`)** → `drain > 0` como *Drenaje* (`+X%`), `drain < 0` como *Retroceso* (`X%`)
  - **Curación (`healing > 0`)** → `+X%`
  - **Golpes múltiples (`minHits`–`maxHits`)** y **Duración en turnos (`minTurns`–`maxTurns`)**
  - **Cambios de estadísticas (`statChanges`)** + `statChance` (reutilizando `pokemonDetail.stats.*` + `accuracy`/`evasion`)
- **`effect_entries` (`short_effect` con `$effect_chance` sustituido):** Dado que PokéAPI publica `effect_entries` casi exclusivamente en `en` (y parcialmente `de`), se muestra el bloque de efecto **únicamente cuando existe una entrada en el idioma activo** (o como respaldo último si `flavorText` faltara por completo), preservando coherencia lingüística total en los 10 idiomas.

---

## 4. Tickets Atómicos Priorizados — Ciclo 11

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    subgraph T1["Track 1 — Filas Enriquecidas y Filtros"]
        D1["B11-DATA-01<br/>(02-data — version_group_details + GraphQL catalog + detail-v6)"]
        P1["B11-PLAT-01<br/>(04-platform — ~20 llaves moves.* en 10 idiomas)"]
        U1["B11-UI-01<br/>(03-ui — tokens categoría + filtros wrap + filas + paginación 25)"]
        Q1["B11-QA-01<br/>(05-qa — Gate Track 1)"]
        D1 --> U1
        P1 --> U1
        U1 --> Q1
    end

    subgraph T2["Track 2 — Move Detail Card"]
        D2["B11-DATA-02<br/>(02-data — MoveDetailDto + apiToPokemonMoveDetail + useMoveDetail)"]
        P2["B11-PLAT-02<br/>(04-platform — llaves moveDetail.*, targets.*, ailments.* en 10 idiomas)"]
        U2["B11-UI-02<br/>(03-ui — formatMoveMechanics + MoveDetailCard + MoveDetailModal)"]
        Q2["B11-QA-02<br/>(05-qa — Gate Track 2 y Cierre Ciclo 11)"]
        D2 --> U2
        P2 --> U2
        U2 --> Q2
    end

    Q1 --> D2
    Q1 --> P2
```

*(Dentro de cada Track, los tickets de `02-data` y `04-platform` son 100% paralelizables.)*

---

## Track 1 — Filas Enriquecidas de Movimientos y Filtros Rápidos — ✅ COMPLETADO

> **Cierre de Track 1 (2026-12-18):** ✅ **COMPLETADO.** Los tickets `B11-PLAT-01` (`3fb2f2b`), `B11-DATA-01` (`289f8c4`) y `B11-UI-01` (`0abc6c3` + rediseño UX de filtros `2f48b6c` con único botón visible `All` en métodos + bandeja segmentada de 3 interruptores de categoría usando `colors.moveCategories.*` y `0` `<ScrollView horizontal>`) fueron integrados, aprobados por el Gate QA `B11-QA-01` en [15_CYCLE11_MOVES_LIST_QA.md](../audit/15_CYCLE11_MOVES_LIST_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas** desde `blueprint-10-complete`, paridad **241/241 × 10 idiomas** con `20/20` llaves nuevas consumidas, AST `57/57` `.tsx` con `0` textos hardcodeados, consulta única GraphQL `v1beta2` `movedamageclass` verificada en vivo sobre **938 movimientos × 5 idiomas** + REST Pikachu `110` / Mew `375`, paginación progresiva `25` en `25`, `includeMoveCatalog: false` en Quick Preview, todos los UI ≤ `164` LOC, **36/36 barrels `.ts` puros** y 100% comentarios EN/ES) y **validados manualmente por el usuario**.

### `B11-DATA-01` — [P0] Contexto de aprendizaje (`version_group_details`), catálogo GraphQL enriquecido (`move-catalog-v2`) y `enrichedMoves`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B11-PLAT-01`)
- **Archivos a modificar:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts`
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts`
  - `src/features/pokemon-detail/types/index.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.service.ts`
  - `src/features/pokemon-detail/services/index.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
- **Especificación técnica:**
  1. En `pokemonDetail.dto.ts`:
     - Añadir `PokemonMoveVersionGroupDetailDto` (`level_learned_at`, `move_learn_method`, `version_group`) y `version_group_details?: PokemonMoveVersionGroupDetailDto[]` en `PokemonMoveDto`.
     - Ampliar `MoveGraphQlRowDto` con `power: number | null`, `accuracy: number | null`, `pp: number | null`, `priority: number | null`, `type: { name: string } | null` y el campo de clase de daño de PokéAPI GraphQL `v1beta2` *(verificar en vivo contra `https://graphql.pokeapi.co/v1beta2` si la relación es `movedamageclass` o `move_damage_class` antes de commitear)*.
  2. En `pokemonDetail.types.ts` y `types/index.ts`:
     - Exportar `PokemonMoveDamageClass = 'physical' | 'special' | 'status'`, `PokemonMoveLearnMethod = 'level-up' | 'machine' | 'egg' | 'tutor' | 'other'`, `PokemonMoveLearnEntry`, `PokemonMoveCatalogEntry` y `PokemonMoveSummary` (`slug`, `name`, `type: PokemonTypeName | null`, `damageClass: PokemonMoveDamageClass | null`, `power: number | null`, `accuracy: number | null`, `pp: number | null`, `priority: number`, `learnMethod: PokemonMoveLearnMethod`, `learnMethods: readonly PokemonMoveLearnMethod[]`, `levelLearnedAt: number | null`).
     - Añadir `moveEntries: PokemonMoveLearnEntry[]` en `PokemonDetail` (conservando `moveSlugs` y `moves` retrocompatibles).
  3. En `pokemonDetail.adapter.ts` y `services/index.ts`:
     - Exportar `extractPokemonMoveEntries(detailDto)` (Sección 3.2: último `version_group` por ID numérico, deduplicado por slug).
     - Exportar `adaptGraphQlMoveCatalogToMap(rows, languageChain)` y `resolveEnrichedPokemonMoves(moveEntries, catalogMap)` (ordenando `level-up` ascendente por nivel → `machine` → `egg` → `tutor` → `other`, con fallback limpio sin catálogo).
  4. En `pokemonDetail.service.ts`:
     - Actualizar la consulta única a `LOCALIZED_MOVE_CATALOG_GRAPHQL_QUERY` y exportar `fetchLocalizedMoveCatalogMap(language)` (1 POST GraphQL por idioma, fallback silencioso `{}`; mantener alias/compatibilidad si es necesario).
  5. En `usePokemonDetail.ts`:
     - Elevar `DETAIL_QUERY_CACHE_SEGMENT` a **`'detail-v6'`** y `MOVE_CATALOG_QUERY_CACHE_SEGMENT` a **`'move-catalog-v2'`** (`staleTime: 24h`).
     - Añadir parámetro opcional `options?: { includeMoveCatalog?: boolean }` (default `true`; permite desactivar la consulta de catálogo en Quick Preview).
     - Exponer `enrichedMoves: readonly PokemonMoveSummary[]` (con constante estable `EMPTY_ENRICHED_MOVES`) e `isMovesCatalogLoading: boolean` en `UsePokemonDetailReturn`.
- **Criterios de aceptación:**
  - **1 solo POST GraphQL** por idioma para los ~938 movimientos (**0 llamadas N+1**), `0` imports de RN/Expo, `0` `any`, `npx tsc --noEmit` limpio, barrels `.ts` puros y 100% comentarios EN/ES.

---

### `B11-PLAT-01` — [P0] Diccionario Track 1 (`pokemonDetail.moves.*`) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B11-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Ampliar `pokemonDetail.moves` en los **10 archivos JSON** con paridad estricta 100% (`0` vacíos, placeholders idénticos):
    - `categories.{physical, special, status}` (ej. `Physical`/`Special`/`Status`, `Físico`/`Especial`/`Estado`, `物理`/`特殊`/`変化`, etc.)
    - `methods.{all, levelUp, machine, egg, tutor, other}` (etiquetas cortas y claras para chips/badges: `All`, `Level`, `TM/HM`, `Egg`, `Tutor`, `Other`)
    - `levelBadge`: `"Lv. {{level}}"` (y equivalente localizado, ej. `"Nv. {{level}}"`, `"Lv.{{level}}"`)
    - `initialLevel`: `"Lv. 1"` / `"—"` (para movimientos aprendidos al nivel 0/evolución/inicial)
    - `filters.{allCategories, count, emptyFiltered, reset, showMore}` (`"{{count}} moves"`, `"No moves match these filters."`, `"Reset filters"`, `"Show more ({{remaining}})"`)
    - `metrics.{power, accuracy, pp, notAvailable}` (`"PWR"`, `"ACC"`, `"PP"`, `"—"`)
- **Criterios de aceptación:**
  - Paridad estricta 100% entre los **10 diccionarios JSON** (`241 / 241` llaves hoja estimadas, `0` faltantes/sobrantes, `0` vacías, placeholders idénticos), `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B11-UI-01` — [P0] Filas enriquecidas, filtros rápidos sin conflicto de gestos y revelación progresiva
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B11-DATA-01`, `B11-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir `moveCategories: { physical, special, status }` en `ColorPalette`, `lightColors` y `darkColors`)*
  - `src/features/pokemon-detail/components/moveFilters.ts` *(nuevo, privado, ≤ 65 LOC — filtrado puro por método + categoría y métodos disponibles)*
  - `src/features/pokemon-detail/components/PokemonMovesFilterBar.styles.ts` *(nuevo, privado, ≤ 95 LOC)*
  - `src/features/pokemon-detail/components/PokemonMovesFilterBar.tsx` *(nuevo, privado, ≤ 155 LOC — 2 filas wrapping sin `ScrollView` horizontal + conteo + reset)*
  - `src/features/pokemon-detail/components/PokemonMoveRow.styles.ts` *(nuevo, privado, ≤ 105 LOC)*
  - `src/features/pokemon-detail/components/PokemonMoveRow.tsx` *(nuevo, privado, ≤ 145 LOC — `React.memo`, `TypeBadge` icon, nombre localizado, badge de aprendizaje, badge de categoría con ícono/color y `PWR`/`ACC`/`PP`)*
  - `src/features/pokemon-detail/components/PokemonMoves.tsx` *(actualizar, ≤ 165 LOC — sin truncamiento a 10, revelación progresiva de `25` en `25`, reset en `pokemonId`, estado vacío filtrado y prop `onSelectMove?: (move: PokemonMoveSummary) => void`)*
  - `src/features/pokemon-detail/components/PokemonDetailTabContent.tsx`, `PokemonDetailView.tsx`, `PokemonDetailContainer.tsx` *(pasar `enrichedMoves`, `isMovesCatalogLoading` y `pokemonId`)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewModal.tsx` *(pasar `{ includeMoveCatalog: false }` a `usePokemonDetail`)*
- **Especificación técnica:**
  - Chips de filtro con `flexDirection: 'row', flexWrap: 'wrap'` (0 `<ScrollView horizontal>` para evitar conflictos con el swipe horizontal de `PokemonDetailTabs`).
  - Reinicio automático de `selectedMethod = 'all'`, `selectedCategory = 'all'` y `visibleCount = 25` al cambiar `pokemonId` (ej. navegación desde *Evolution Chain*).
  - Sin truncar a 10: muestra los primeros `25` movimientos filtrados y botón compacto *Show more* (`+25`) hasta mostrar el 100% del repertorio.
  - Mantener `moveFilters.ts`, `PokemonMovesFilterBar`, `PokemonMoveRow` y `.styles.ts` estrictamente privados en los barrels `.ts`.
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports de `../services` en `03-ui`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B11-QA-01` — [P0] Gate QA del Track 1 — Filas Enriquecidas, Filtros y Rendimiento
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B11-UI-01`
- **Entregable:** `docs/audit/15_CYCLE11_MOVES_LIST_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff blueprint-10-complete..HEAD` (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **36/36 barrels `.ts` puros**, todos los UI ≤ 180 LOC, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y **100% llaves nuevas consumidas** (`0` huérfanas).
  4. Suite Node + Smoke test real:
     - GraphQL `v1beta2` `fetchLocalizedMoveCatalogMap` en `es`, `en`, `ja`, `zh-Hans`, `pt` (verificando ~938 movimientos con tipo, categoría, poder, precisión, PP y prioridad).
     - `extractPokemonMoveEntries` + `resolveEnrichedPokemonMoves` contra REST real `GET /pokemon/25` (Pikachu) y `GET /pokemon/151` (Mew — >100 movimientos, verificando orden `level-up` → `machine` → `egg` → `tutor`, sin truncar a 10).
     - `filterPokemonMoves` (combinaciones método × categoría, estado vacío y métodos disponibles).
  5. Matriz manual en emulador Android/iOS: lista enriquecida completa con *Ver más* en Pokémon de 100+ ataques, filtros fluidos sin interferir con swipe de pestañas ni parallax hero, reinicio desde *Evolution Chain* y prueba en varios idiomas.

---

## Track 2 — Tarjeta Detallada por Ataque (*Move Detail Card*) — ✅ COMPLETADO

> **Cierre de Track 2 y Ciclo 11 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B11-PLAT-02` (`7b6b5d7`), `B11-DATA-02` (`b16bd29`) y `B11-UI-02` (`9420526`) fueron integrados, aprobados por el Gate QA final `B11-QA-02` en [16_CYCLE11_MOVE_DETAIL_CARD_QA.md](../audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas** en ambos Tracks, **paridad estricta 295/295 en los 10 idiomas** con `54/54` llaves nuevas consumidas y `0` duplicación de generaciones/estadísticas, AST `59/59` `.tsx` en `173` archivos con `0` textos hardcodeados, carga 100% diferida de `useMoveDetail` + cabecera y 4 stats a 0 ms, scrim `<Pressable>` hermano externo para scroll en Android, **45/45 combinaciones reales PASS** en 9 smoke tests de PokéAPI × 5 idiomas sin filtración de inglés, todos los UI ≤ `173` LOC, **36/36 barrels `.ts` puros** y 100% comentarios EN/ES) y **validados manualmente por el usuario** sin regresiones en Track 1 (`2f48b6c`), Hero del Ciclo 10 (`1ea1dfa`) ni Quick Preview del Ciclo 9.

### `B11-DATA-02` — [P0] DTO/Modelo de Detalle de Movimiento, Adaptador y Hook Diferido `useMoveDetail`
- **Departamento dueño:** `02-data`
- **Dependencias:** `B11-DATA-01` (y cierre Track 1; paralelizable con `B11-PLAT-02`)
- **Archivos a crear/modificar:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts` *(añadir `MoveDetailDto`, `MoveMetaDto`, `MoveStatChangeDto`, `MoveFlavorTextEntryDto`, `MoveEffectEntryDto`)*
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts` y `types/index.ts` *(exportar `MoveStatChangeItem`, `MoveMechanicsDetail`, `PokemonMoveDetail`)*
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts` y `services/index.ts` *(implementar `apiToPokemonMoveDetail(dto, language)`)*
  - `src/features/pokemon-detail/services/pokemonDetail.service.ts` *(implementar `fetchMoveDetail(slug, language)` vía `pokeApiClient.get('/move/' + slug)`)*
  - `src/features/pokemon-detail/hooks/useMoveDetail.ts` *(nuevo — hook fachada TanStack Query diferido `move-detail-v1`, 24h `staleTime`)*
  - `src/features/pokemon-detail/hooks/index.ts` *(re-exportar `useMoveDetail` y `UseMoveDetailReturn`)*
- **Especificación técnica:**
  - `apiToPokemonMoveDetail(dto, language)`:
    - Resuelve `name` localizado (`dto.names` vía `getPokeApiLanguageChain(language)` con fallback `formatMoveFallbackLabel`).
    - Resuelve `description` desde `dto.flavor_text_entries` priorizando el **mayor ID de `version_group`** en el idioma preferido (cadena `getPokeApiLanguageChain(language)`), limpiando `\n\f\r`.
    - Resuelve `effectText` desde `dto.effect_entries` (`short_effect ?? effect`, reemplazando `$effect_chance` por `dto.effect_chance`) **únicamente cuando existe coincidencia en el idioma activo** (o como respaldo si `description` está vacía), garantizando coherencia multi-idioma.
    - Mapea `mechanics: MoveMechanicsDetail` normalizando `target` (slug), `generationNumber` (desde `dto.generation.url`), `ailment` (null si `'none'`), `ailmentChance`, `flinchChance`, `critRate`, `drain`, `healing`, `minHits`, `maxHits`, `minTurns`, `maxTurns`, `statChanges` (`statKey`, `change`) y `statChance`.
  - `useMoveDetail(moveSlug, language)`: `enabled: normalizedSlug.length > 0`, `staleTime: MOVE_NAMES_STALE_TIME_MS` (24h), `0` peticiones hasta que el usuario toca una fila.
- **Criterios de aceptación:**
  - Carga 100% diferida bajo demanda (`0` peticiones al abrir Detalle o la pestaña *Moves*), `0` imports de RN/Expo, `0` `any`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B11-PLAT-02` — [P0] Diccionario Track 2 (`pokemonDetail.moveDetail.*`) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B11-PLAT-01` (paralelizable con `B11-DATA-02`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir `pokemonDetail.moveDetail` en los **10 diccionarios JSON** con paridad estricta 100% (reutilizando `pokedex.generations.<n>.name` y `pokemonDetail.stats.*` sin duplicarlos):
    - Etiquetas: `priority`, `mechanicsTitle`, `effectTitle`, `noDescription`, `loadError`, `target`, `debutGeneration`, `ailment`, `flinchChance`, `critRate`, `drain`, `recoil`, `healing`, `hits`, `turns`, `statChanges`, `statAccuracy`, `statEvasion`, `percentValue`, `rangeValue`, `chanceSuffix`.
    - `targets.*`: los 14 objetivos canónicos de PokéAPI (`selected-pokemon`, `all-opponents`, `user`, `all-other-pokemon`, `entire-field`, `users-field`, `opponents-field`, `random-opponent`, `ally`, `user-or-ally`, `user-and-allies`, `all-pokemon`, `specific-move`, `fainting-pokemon`).
    - `ailments.*`: estados alterados canónicos (`paralysis`, `sleep`, `freeze`, `burn`, `poison`, `confusion`, `infatuation`, `trap`, `nightmare`, `torment`, `disable`, `yawn`, `heal-block`, `no-type-immunity`, `leech-seed`, `embargo`, `perish-song`, `ingrain`, `tar-shot`).
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON**, `0` cadenas vacías, placeholders idénticos, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B11-UI-02` — [P0] *Move Detail Card* modal bajo demanda y conexión en la pestaña *Moves*
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B11-DATA-02`, `B11-PLAT-02`, `B11-UI-01`
- **Archivos a crear/modificar:**
  - `src/features/pokemon-detail/components/formatMoveMechanics.ts` *(nuevo, privado, ≤ 130 LOC — construye solo las filas mecánicas aplicables usando `t(...)`)*
  - `src/features/pokemon-detail/components/MoveDetailCard.styles.ts` *(nuevo, privado, ≤ 150 LOC — 100% tokens `@/shared/theme`)*
  - `src/features/pokemon-detail/components/MoveDetailCard.tsx` *(nuevo, privado, ≤ 170 LOC — cabecera temática, 4 stats a 0ms, descripción localizada, efecto condicional y mecánicas aplicables en `<ScrollView>` acotado)*
  - `src/features/pokemon-detail/components/MoveDetailModal.tsx` *(nuevo, privado, ≤ 120 LOC — conecta `useMoveDetail`, `<Modal transparent animationType="fade" statusBarTranslucent onRequestClose>`, scrim `Pressable` hermano)*
  - `src/features/pokemon-detail/components/PokemonMoves.tsx` *(conectar `selectedMove` + `<MoveDetailModal>` manteniendo intactos el scroll vertical y los filtros al cerrar, y cerrando automáticamente si cambia `pokemonId`, ≤ 175 LOC)*
  - `src/features/pokemon-detail/components/index.ts` y `src/features/pokemon-detail/index.ts` *(confirmar privacidad de `MoveDetailModal`, `MoveDetailCard`, `.styles.ts` y `formatMoveMechanics.ts`)*
- **Especificación técnica:**
  - Renderizado inmediato a **0 ms** de cabecera temática (color del tipo del ataque, nombre localizado, `TypeBadge`, categoría Físico/Especial/Estado y contexto de aprendizaje del Pokémon actual) + bloque de 4 stats (`PWR`, `ACC`, `PP`, `PRI`) desde `PokemonMoveSummary`.
  - Cuerpo inferior con `<ScrollView showsVerticalScrollIndicator={false}>` (card acotada a `windowHeight * 0.82`) mostrando `<LoadingState fullScreen={false} />` mientras llega `useMoveDetail`, o `<EmptyState>` con botón *Reintentar* si falla la red.
  - Mecánicas estructuradas generadas por `formatMoveMechanics` omitiendo cualquier campo no aplicable (`0` / `null` / `'none'`).
  - Cierre por botón `X`, scrim exterior o botón Back de Android sin desmontar ni resetear la lista de `PokemonMoves` (scroll y filtros intactos).
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, submódulos privados en barrels `.ts` puros, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B11-QA-02` — [P0] Gate QA del Track 2 y Cierre del Ciclo 11
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B11-UI-02`
- **Entregable:** `docs/audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff blueprint-10-complete..HEAD` (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **36/36 barrels `.ts` puros**, todos los UI ≤ 180 LOC, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y verificación de consumo real (`0` llaves huérfanas).
  4. Suite Node + Smoke test real contra `GET /api/v2/move/{slug}` con ataques representativos:
     - `thunderbolt` (daño especial + `ailment: paralysis` 10%)
     - `swords-dance` (estado + `stat_changes: attack +2`, `power: null`)
     - `giga-drain` (`drain: +50`) y `flare-blitz` (`drain: -33` recoil + `burn` 10%)
     - `recover` (`healing: +50`)
     - `fury-swipes` (`min_hits: 2`, `max_hits: 5`) y `wrap` (`min_turns: 5`, `max_turns: 6`)
     - `bite` (`flinch_chance: 30`) y `slash` (`crit_rate: 1`)
     - Coherencia multi-idioma verificada (`es`, `pt` con respaldo limpio, `ja`, `zh-Hans`, `en`, confirmando que `effectText` en inglés no se inyecta en español/japonés/chino cuando existe `flavorText`).
  5. Matriz manual en emulador Android/iOS: toque en varios ataques de categorías/mecánicas distintas, aparición instantánea de cabecera+stats, mecánicas filtradas sin ruido, cierre por X/scrim/Back conservando scroll y filtros activos, y cero regresiones en hero del Ciclo 10 y Quick Preview del Ciclo 9.

---

## 5. Criterios de Cierre del Ciclo 11

El Ciclo 11 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Track 1 (`B11-DATA-01`, `B11-PLAT-01`, `B11-UI-01`) haya aprobado `B11-QA-01` (`docs/audit/15_CYCLE11_MOVES_LIST_QA.md`) y validación manual.
2. Track 2 (`B11-DATA-02`, `B11-PLAT-02`, `B11-UI-02`) haya aprobado `B11-QA-02` (`docs/audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md`) con paridad 100% en los 10 idiomas y smoke tests reales en verde.
3. El usuario confirme la validación manual integral en emulador Android/iOS (filas enriquecidas, filtros sin conflicto de gestos, rendimiento fluido en Pokémon con 100+ movimientos, Move Detail Card completa y cero regresiones).
