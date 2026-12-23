# 15 — Blueprint del Ciclo 15: Comparativa de Pokémon (2 a 5 Pokémon) (`B15-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-22 (Tracks 1 y 2 completados y validados manualmente en emulador)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) · [12_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/12_BLUEPRINT.md) · [13_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/13_BLUEPRINT.md) · [14_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/14_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 15:** Prefijo único **`B15-`** (`B15-DATA-XX`, `B15-PLAT-XX`, `B15-UI-XX`, `B15-QA-XX`)

---

## 1. Objetivo y Estrategia en 2 Tracks Ordenados

Incorporar en Dexter un nuevo feature independiente bajo arquitectura Feature-First —**`src/features/compare/`** con ruta ligera **`app/compare/index.tsx`** accesible desde el Home— que permita comparar de **2 a 5 Pokémon** de forma visual, rápida y táctica (Veredicto comparativo, Estadísticas base/BST, Perfil defensivo de tipos, Ventaja directa de tipos STAB e Identidad/Habilidades), manteniendo **0 dependencias npm nuevas**, **impacto cero fuera de `/compare`**, **reutilización máxima de cachés existentes** y **paridad estricta en los 10 idiomas oficiales**.

### Justificación de Estructura en 2 Tracks
Se estructura el Ciclo 15 en **2 Tracks ordenados con Gates QA independientes**:
1. **Entrega vertical usable desde el Track 1 y compilación verde por rama:** El **Track 1** crea el feature `src/features/compare/` (llevando Dexter de 8 a **9 features**, de 41 a **46 barrels `.ts` puros** y a **11 rutas wrapper**), equilibra el Home en una cuadrícula `3×2`, entrega la selección completa de 2 a 5 Pokémon (búsqueda reutilizada, slots fijos, reemplazo, borrado, antiduplicados y estados de 0/1/error), el **Veredicto comparativo** y la **Comparativa visual de Estadísticas Base + BST**, secuenciando `B15-PLAT-02` (`app/compare/index.tsx` ≤ 20 LOC) justo tras `B15-UI-01` para mantener `npx tsc --noEmit` en `0` errores en cada rama.
2. **Profundidad táctica limpia en el Track 2:** El **Track 2** añade encima el **Perfil defensivo por tipos**, la **Ventaja directa STAB entre Pokémon comparados**, la **Identidad de combate y habilidades localizadas** (normal vs oculta) y la **navegación directa a `/pokemon/[id]`** preservando intacto el estado de selección.
3. **Presupuesto estricto de LOC y 10 idiomas manejables:** Todos los componentes UI permanecen cómodamente **≤ 165 LOC**, con diffs de 10 idiomas revisables y **0 llaves huérfanas** en cada Gate.

### Índice de Tracks del Ciclo 15

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Home en cuadrícula simétrica `3×2` + ruta `/compare` + matriz compartida `18×18` en `src/shared/api/` + store de sesión (2–5 slots) + `useComparePokemon` (`useQueries` aislado por slot) + Picker reutilizando `usePokemonSearch` + **Veredicto comparativo** + **Estadísticas Base y BST** | **P0** | `B15-DATA-01`, `B15-PLAT-01`, `B15-UI-01`, `B15-PLAT-02`, `B15-QA-01` | ✅ **COMPLETADO** (`2026-12-22` · [23_CYCLE15_COMPARE_CORE_QA.md](../audit/23_CYCLE15_COMPARE_CORE_QA.md)) |
| **Track 2** | **Perfil defensivo por tipos** (`4×`/`2×`/`½×·¼×`/`0×` + solidez + desglose desplegable) + **Ventaja directa de tipos (STAB)** entre los Pokémon comparados + **Identidad, tipos y habilidades** (normal vs oculta) + **navegación a `/pokemon/[id]`** conservando la comparativa | **P0** | `B15-DATA-02`, `B15-PLAT-03`, `B15-UI-02`, `B15-QA-02` | ✅ **COMPLETADO** (`2026-12-22` · [24_CYCLE15_COMPARE_TACTICAL_QA.md](../audit/24_CYCLE15_COMPARE_TACTICAL_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Piezas Reutilizables y Diagnóstico)

Se auditaron `HomeView.tsx`, `HomeView.styles.ts`, `HomeContainer.tsx`, `src/shared/api/{queryClient,pokeApiHelpers,spriteUrls,index}.ts`, `src/shared/theme/colors.ts`, `src/shared/store/index.ts`, `src/features/pokedex/{index,hooks/index,hooks/usePokemonSearch,types/pokedex.types}.ts` y `src/features/pokemon-detail/{hooks/usePokemonDetail,services/pokemonDetail.adapter}.ts`:

1. **Simetría natural `3×2` en el Home (`HomeView.tsx:95-137`, `HomeView.styles.ts:90-108`):**
   - Actualmente el Home tiene Fila 1 (`Tipos` | `Generaciones`), Fila 2 (`Favoritos` | `TOP Tier`) y Fila 3 (`Objetos y Bayas` de ancho completo).
   - Colocar **Comparar** junto a **Objetos y Bayas** convierte el Home en una **cuadrícula `3×2` perfectamente equilibrada** con **`0 px` de altura vertical adicional**, sin tarjetas huérfanas y sin carga extra al arrancar.
   - Se añade el token `categories.compare` en tono **Índigo Cobalto (`#5B6BE1`)** con ícono `git-compare` (`Ionicons`), claramente diferenciado de Menta (`#48D0B0`), Azul Océano (`#58ABF6`), Coral (`#FC6C6D`), Púrpura Real (`#7C538C`) y Ámbar (`#E89B3C`).
2. **Reutilización directa de `usePokemonSearch` (`src/features/pokedex/index.ts`):**
   - `usePokemonSearch` y `PokemonSearchResult` ya se exportan públicamente en `@/features/pokedex` usando el índice cacheado `['pokedex', 'search-index']` (`staleTime: Infinity`). Reutilizarlo en `ComparePickerModal` ofrece búsqueda instantánea por nombre o `#ID` con **0 peticiones extra** si el usuario ya buscó desde el Home y **0 duplicación de código**.
3. **Promoción de la matriz defensiva `18×18` certificada (`pokemonDetail.adapter.ts:218`):**
   - `STATIC_TYPE_DEFENSE_CHART` y `calculateStaticTypeMatchups` ya están validados al `100%` (`324/324` celdas en vivo en Ciclo 12). Promoverlos junto a un helper puro `getTypeEffectivenessMultiplier(attackingType, defendingTypes)` a **`src/shared/api/pokemonTypeChart.ts`** (delegado por `pokemonDetail.adapter.ts` sin romper su API pública) permite calcular perfiles defensivos y **ventaja directa STAB** a **`0 ms` y `0` llamadas HTTP** en ambos features con fuente única de verdad.
4. **Caché de `detail-v7` reutilizable + peticiones atómicas por slot (`usePokemonDetail.ts:28`):**
   - TanStack Query v5 (`@tanstack/react-query`) ya incluye `useQueries` y persistencia en `AsyncStorage`. Hidratar `initialData` desde `queryClient.getQueryData(['pokemon-detail', 'detail-v7', String(id), normalizedLanguage])` cuando el usuario ya visitó esa ficha ahorra red al instante, mientras cada Pokémon nuevo dispara solo **1 consulta GraphQL mínima (`~1.5 KB`)** (con respaldo automático REST) de forma aislada para ese slot.
5. **Paridad de tema claro y oscuro (`src/shared/theme/colors.ts`):**
   - Todos los tokens nuevos (`categories.compare` y `compare.{winnerSurface, winnerAccent, tieAccent, slotEmptyBg, slotBorder}`) se incorporan con paridad completa en `ColorPalette`, `lightColors` y `darkColors` (`0` hex/rgba hardcodeados).

---

## 3. Diseño de Experiencia Móvil (2 a 5 Pokémon) y Arquitectura Técnica

### 3.1 Ergonomía Móvil para 2–5 Pokémon sin Aplastar Columnas

Un diseño clásico de 5 columnas verticales en pantallas de `360–412dp` reduce cada columna a `~64px`, recortando nombres largos y volviendo ilegibles habilidades y tipos en los 10 idiomas. Por ello se adopta una **arquitectura móvil de filas agrupadas + dock superior fijo**:

1. **Dock superior fijo de slots (`CompareSlotBar`):**
   - Siempre visible bajo `ScreenHeader` (con botón compacto *Limpiar* en `rightElement` cuando hay `≥ 1` Pokémon).
   - Muestra el contador (`"2 / 5"`) y hasta 5 píldoras compactas con aro del color del tipo primario + sprite + nombre truncado:
     - **Botón `×`** en esquina → quita ese Pokémon en **1 toque** sin afectar los demás.
     - **Toque en el slot** (con sutil indicador de intercambio) → abre `ComparePickerModal` en **modo reemplazo** para sustituir ese espacio sin perder el resto de la selección.
     - **Botón `+`** al final mientras `selected.length < 5` → añade un nuevo Pokémon; al llegar a `5`, muestra aviso claro de límite alcanzado.
   - En el Picker Modal, los Pokémon ya incluidos aparecen marcados con insignia *Incluido* y deshabilitados (y el store además bloquea duplicados como segunda barrera).
2. **Estados guiados (0 o 1 Pokémon):**
   - **0 Pokémon:** Estado de bienvenida claro con icono, explicación breve y botón CTA *"Añadir Pokémon"*.
   - **1 Pokémon:** Muestra la tarjeta del Pokémon elegido + tarjeta guía clara indicando que falta al menos 1 Pokémon más para activar la comparativa completa + CTA *"Añadir 2.º Pokémon"*.
3. **Veredicto Comparativo (`CompareVerdictCard`):**
   - Encabezado de **Líder general por Total (BST)** (o **Empate** explícito listando todos los empatados).
   - Cuadrícula `2×3` de **6 liderazgos objetivos**, mostrando ícono de rol, sprite(s) y nombre(s) ganador(es) y valor numérico, manejando empates múltiples con transparencia total:
     1. **Mayor Total (BST):** mayor `totalStats`.
     2. **Mejor At. Físico:** mayor `attack`.
     3. **Mejor At. Especial:** mayor `specialAttack`.
     4. **Mayor Resistencia (Bulk):** mayor `hp + defense + specialDefense`.
     5. **Más Rápido:** mayor `speed`.
     6. **Mejor Defensa de Tipos:** mayor **Puntaje de Solidez Defensiva** (ver Sección 3.3).
4. **Estadísticas Base y Total con Barras Agrupadas (`CompareStatsSection`):**
   - En lugar de 5 columnas estrechas, **cada estadística** (`PS`, `Ataque`, `Defensa`, `At. Esp.`, `Def. Esp.`, `Velocidad` y `Total`) muestra **una barra horizontal por cada Pokémon comparado** (`2` filas para 1v1 amplio, hasta `5` filas ordenadas): `[sprite 22px] [Nombre localizado] [Barra proporcional] [Valor] [Corona/destacado si lidera o empata]`.
   - Mantiene legibilidad perfecta en los 10 idiomas y comparación visual inmediata de diferencias reales sin scroll horizontal.
5. **Perfil Defensivo de Tipos (`CompareDefensesSection` — Track 2):**
   - Tarjeta compacta por Pokémon con `TypeBadge`s, 4 contadores semánticos (`4×`, `2×`, `½×/¼×`, `0×` usando `colors.matchupBadges.*`), insignia de **Solidez Defensiva** (destacando al líder o empatados) y un desplegable opcional (*Ver tipos*) para inspeccionar las insignias concretas sin saturar la vista por defecto.
6. **Ventaja Directa de Tipos STAB (`CompareHeadToHeadSection` — Track 2, aporte de alto valor):**
   - Calcula a `0 ms` el mejor multiplicador STAB que cada Pokémon aplica sobre los tipos de cada rival comparado (`4×`, `2×`, `1×`, `½×`, `¼×`, `0×`):
     - **En 2 Pokémon (`A vs B`):** Bloque directo 1v1 mostrando `A → B` vs `B → A` y quién tiene ventaja elemental (o *Empate / Neutral*).
     - **En 3–5 Pokémon:** Resumen limpio por Pokémon mostrando únicamente contra qué rivales tiene ventaja supereficaz (`2×` / `4×` con mini-sprite + multiplicador), omitiendo cruces neutrales para cero ruido visual (y mostrando mensaje limpio si todos los cruces son neutrales).
7. **Identidad de Combate, Habilidades y Acceso a Ficha (`CompareIdentitySection` — Track 2):**
   - Tarjeta por Pokémon con combinación de tipos (`TypeBadge`), habilidades localizadas diferenciando **Normal** vs **Habilidad Oculta** (`colors.abilityHidden`), categoría `genus` + distintivo Legendario/Singular/Bebé si aplica, altura/peso (`m`/`kg`) y botón directo para abrir **`/pokemon/[id]`** manteniendo intacta la comparativa al volver.

### 3.2 Flujo de Datos, `useQueries` Aislado por Slot y Persistencia de Sesión

```mermaid
flowchart TD
    Home["HomeView (Cuadrícula 3x2 · 0 carga extra)<br/>Items & Berries | Compare -> router.push('/compare')"]
    Store["useCompareStore (Zustand en memoria · 0..5 slots)<br/>add / remove / replace / clear · antiduplicados · sobrevive a /pokemon/[id] y back"]
    Picker["ComparePickerModal<br/>Reutiliza usePokemonSearch (@/features/pokedex) · 0 índice duplicado"]
    Queries["useComparePokemon (TanStack Query useQueries · 1 query independiente por ID)<br/>queryKey: ['compare', 'entry-v1', id, lang] · staleTime: 24h<br/>1) initialData desde caché detail-v7 si existe (0ms / 0 HTTP)<br/>2) 1 POST GraphQL mínimo (~1.5 KB): stats, types, localizedName, abilities, genus<br/>3) Respaldo automático REST (/pokemon/{id} + /pokemon-species/{speciesId})"]
    Chart["src/shared/api/pokemonTypeChart.ts (0ms · 0 HTTP · 324/324 verificado)<br/>calculateStaticTypeMatchups + getTypeEffectivenessMultiplier"]
    Engine["compare.engine.ts (puro TS · memoizado)<br/>Veredicto (con empates) · Ranking Stats · Solidez Defensiva · Ventaja STAB"]
    UI["CompareView (Dock fijo 2-5 slots + Secciones + reintento aislado por slot)"]

    Home --> Store
    Picker --> Store
    Store --> Queries
    Queries --> Engine
    Chart --> Engine
    Engine --> UI
    UI -. "ver ficha y volver" .-> Store
```

### 3.3 Fórmulas Deterministas y Reglas de Empate

- **Puntaje de Solidez Defensiva (entero, 100% transparente):**
  - `score = (immune.length * 3) + (superResistant.length * 2) + (resistant.length * 1) - (weak.length * 1) - (superWeak.length * 2)`
  - Ejemplos verificables: Acero/Hada (`+14`), Agua/Tierra (`+5`), Eléctrico (`+2`), Normal (`+2`), Hielo/Roca (`-4`).
- **Manejo estricto de empates:** Ningún cálculo elige un ganador arbitrario por orden de slot; cada líder devuelve `winnerIds: readonly number[]` e `isTie: boolean` (`winnerIds.length > 1`), permitiendo a la UI resaltar simultáneamente a todos los Pokémon empatados.
- **Resiliencia por slot:** Si 1 de los 3 Pokémon falla por red, los otros 2 continúan cargados y comparables (con los datos disponibles cuando haya `≥ 2` cargados), mientras el slot fallido exhibe un aviso compacto con botón *Reintentar* que ejecuta únicamente `refetch()` de ese ID sin borrar ni recargar el resto de la selección.

### 3.4 Árbol Objetivo del Nuevo Feature (`src/features/compare/`) y Ruta

```text
app/compare/index.tsx                                  # 04-platform (≤ 20 LOC · wrapper ligero)
src/shared/api/pokemonTypeChart.ts                     # 02-data (matriz 18x18 compartida + STAB multiplier)
src/shared/api/queryClient.ts                          # 02-data (+ queryKeys.compare)
src/shared/theme/colors.ts                             # 03-ui (+ categories.compare, compare.*)
src/features/compare/
├── index.ts                                           # 03-ui (barrel raíz .ts · solo components, hooks, types)
├── types/
│   ├── compare.dto.ts                                 # 02-data (DTOs GraphQL y REST privados)
│   ├── compare.types.ts                               # 02-data (modelos de dominio camelCase)
│   └── index.ts                                       # 02-data (barrel .ts)
├── services/
│   ├── compare.adapter.ts                             # 02-data (GraphQL/REST -> ComparePokemonEntry)
│   ├── compare.engine.ts                              # 02-data (veredicto, empates, solidez, STAB)
│   ├── compare.service.ts                             # 02-data (1 POST GraphQL ~1.5 KB + respaldo REST)
│   └── index.ts                                       # 02-data (barrel interno .ts)
├── hooks/
│   ├── useCompareStore.ts                             # 02-data (Zustand en memoria · 2–5 slots · antiduplicados)
│   ├── useComparePokemon.ts                           # 02-data (useQueries aislado + hidratación detail-v7)
│   └── index.ts                                       # 02-data (barrel .ts)
└── components/
    ├── CompareContainer.tsx                           # 03-ui (público · ≤ 125 LOC)
    ├── CompareView.tsx / .styles.ts                   # 03-ui (privados · ≤ 165 / ≤ 115 LOC)
    ├── CompareSlotBar.tsx / .styles.ts                # 03-ui (privados · ≤ 155 / ≤ 115 LOC)
    ├── ComparePickerModal.tsx / .styles.ts            # 03-ui (privados · ≤ 165 / ≤ 125 LOC)
    ├── CompareVerdictCard.tsx / .styles.ts            # 03-ui (privados · ≤ 155 / ≤ 115 LOC)
    ├── CompareStatsSection.tsx / .styles.ts           # 03-ui (privados · ≤ 150 / ≤ 105 LOC)
    ├── CompareDefensesSection.tsx / .styles.ts        # 03-ui (privados · ≤ 160 / ≤ 115 LOC · Track 2)
    ├── CompareHeadToHeadSection.tsx / .styles.ts      # 03-ui (privados · ≤ 145 / ≤ 105 LOC · Track 2)
    ├── CompareIdentitySection.tsx / .styles.ts        # 03-ui (privados · ≤ 160 / ≤ 115 LOC · Track 2)
    └── index.ts                                       # 03-ui (barrel .ts · expone solo CompareContainer)
```

*(Con estos 5 barrels nuevos, Dexter pasará de 41 a **46 barrels `.ts` puros**, 9 features y 11 rutas wrapper.)*

---

## 4. Tickets Atómicos Priorizados — Ciclo 15

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    subgraph T1["Track 1 — Home 3x2, Selección 2-5, Veredicto y Stats"]
        D1["B15-DATA-01<br/>(02-data — pokemonTypeChart compartido + store + useQueries + veredicto/stats)"]
        P1["B15-PLAT-01<br/>(04-platform — llaves Track 1 en 10 idiomas)"]
        U1["B15-UI-01<br/>(03-ui — Home 3x2 + Dock + Picker + Verdict + Stats + barrel raíz)"]
        P2["B15-PLAT-02<br/>(04-platform — app/compare/index.tsx <= 20 LOC)"]
        Q1["B15-QA-01<br/>(05-qa — Gate Track 1)"]
        D1 --> U1
        P1 --> U1
        U1 --> P2
        P2 --> Q1
    end

    subgraph T2["Track 2 — Defensas, Ventaja STAB, Identidad/Habilidades y Ficha"]
        D2["B15-DATA-02<br/>(02-data — motor defensas + ventaja directa STAB + habilidades)"]
        P3["B15-PLAT-03<br/>(04-platform — llaves Track 2 en 10 idiomas)"]
        U2["B15-UI-02<br/>(03-ui — Defenses + HeadToHead + Identity + enlace /pokemon/[id])"]
        Q2["B15-QA-02<br/>(05-qa — Gate Track 2 y Cierre Ciclo 15)"]
        D2 --> U2
        P3 --> U2
        U2 --> Q2
    end

    Q1 --> D2
    Q1 --> P3
```

*(Dentro de cada Track, los tickets de `02-data` y `04-platform` de diccionarios son 100% paralelizables.)*

---

## Track 1 — Acceso Home `3×2`, Ruta `/compare`, Selección (2–5), Veredicto y Estadísticas

### `B15-DATA-01` — [P0] Matriz compartida `18×18`, store de selección (2–5), `useComparePokemon` (`useQueries`) y motor de Veredicto/Stats
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B15-PLAT-01`)
- **Archivos a crear/modificar:**
  - `src/shared/api/pokemonTypeChart.ts` *(nuevo — promueve `ALL_POKEMON_TYPES`, `isCanonicalPokemonType`, `STATIC_TYPE_DEFENSE_CHART`, `createEmptyTypeMatchups`, `calculateStaticTypeMatchups` y añade `getTypeEffectivenessMultiplier` y `computeDefensiveSolidityScore`)*
  - `src/shared/api/queryClient.ts` *(añadir `compare: ['compare'] as const` en `queryKeys`)*
  - `src/shared/api/index.ts` *(re-exportar `pokemonTypeChart.ts`)*
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts` *(delegar `STATIC_TYPE_DEFENSE_CHART` y `calculateStaticTypeMatchups` a `@/shared/api` preservando 100% las exportaciones existentes)*
  - `src/features/compare/types/{compare.dto.ts, compare.types.ts, index.ts}` *(nuevos)*
  - `src/features/compare/services/{compare.adapter.ts, compare.engine.ts, compare.service.ts, index.ts}` *(nuevos)*
  - `src/features/compare/hooks/{useCompareStore.ts, useComparePokemon.ts, index.ts}` *(nuevos)*
- **Especificación técnica:**
  1. `useCompareStore`: estado Zustand en memoria con `MIN_COMPARE_SLOTS = 2`, `MAX_COMPARE_SLOTS = 5`, `selectedPokemon`, `addPokemon` (retorna `'added' | 'duplicate' | 'full'`), `removePokemon`, `replacePokemon` (rechaza duplicados sin sobrescribir), `clearAll`.
  2. `fetchComparePokemonEntry(id, language)`:
     - **Nivel 1 (Primario):** 1 POST GraphQL `v1beta2` mínimo (`~1.5 KB`) para `pokemon(where: { id: { _eq: $id } })` trayendo `id`, `name`, `height`, `weight`, `pokemontypes`, `pokemonstats`, `pokemonabilities -> ability { name abilitynames($languages) }` y `pokemonspecy { is_legendary is_mythical is_baby pokemonspeciesnames($languages) pokemonspeciesgenera($languages) }` *(verificar en vivo los nombres exactos de relaciones contra `https://graphql.pokeapi.co/v1beta2` antes de commitear)*.
     - **Nivel 2 (Respaldo automático):** Si GraphQL falla, ejecutar `GET /pokemon/{id}` + `GET /pokemon-species/{speciesId}` (con manejo seguro para formas alternas `>= 10000`) y adaptar al mismo modelo `ComparePokemonEntry`.
  3. `useComparePokemon(language)`:
     - Usa `useQueries` (TanStack Query v5) con **1 query independiente por `pokemon.id`** (`queryKey: [...queryKeys.compare, 'entry-v1', pokemon.id, normalizedLanguage]`, `staleTime: 24h`).
     - Antes de disparar red, intenta hidratar `initialData` desde `queryClient.getQueryData(['pokemon-detail', 'detail-v7', String(pokemon.id), normalizedLanguage])` si coincide en caché (ahorrando la petición por completo).
     - Expone `slots: readonly ComparePokemonSlotState[]` (cada slot con `summary`, `entry`, `isLoading`, `isError`, `refetchSlot`), `readyEntries`, `canCompare` (`readyEntries.length >= 2`), `verdict` y `statComparisons`.
  4. `compare.engine.ts`:
     - `buildCompareVerdict(entries)`: calcula `overallWinner` (BST) y los 6 liderazgos (`bst`, `physicalAttack`, `specialAttack`, `bulk`, `speed`, `typeDefense`) con `winnerIds` e `isTie` estrictos.
     - `buildCompareStatRows(entries)`: genera las 7 filas (`hp`, `attack`, `defense`, `specialAttack`, `specialDefense`, `speed`, `total`) con valores por Pokémon, `maxValue`, `winnerIds` e `isTie`.
- **Criterios de aceptación:**
  - **1 solo POST GraphQL mínimo por Pokémon nuevo** (`0` llamadas para Pokémon ya elegidos o presentes en `detail-v7`), reintento aislado por slot, `0` regresiones en `pokemon-detail`, `0` imports RN/Expo, `0` `any`, `npx tsc --noEmit` limpio, barrels `.ts` puros (sin crear `src/features/compare/index.ts`) y 100% EN/ES.

---

### `B15-PLAT-01` — [P0] Diccionario Track 1 (Home, pantalla, selección 2–5, Veredicto y Stats) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B15-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir con paridad estricta 100% en los **10 diccionarios JSON** (reutilizando `pokemonDetail.stats.*`, `common.loading`, `common.retry`, `common.close`, `common.cancel`, `pokedex.searchPlaceholder`, `pokedex.searchHint` sin duplicar):
    - `screens.compare` y `home.categories.compare` (etiqueta corta y clara: EN `"Compare"`, ES `"Comparar"`, PT `"Comparar"`, FR `"Comparer"`, DE `"Vergleich"`, IT `"Confronta"`, JA `"比較"`, KO `"비교"`, ZH-HANS `"对比"`, ZH-HANT `"對比"`).
    - `compare`:
      - `title`, `clearAll`, `slotsCount` (`"{{count}} / {{max}}"`), `addSlot`, `replaceSlotHint`, `removeSlotHint`, `limitReached` (`"Max 5 Pokémon reached — tap any slot to replace"`).
      - `empty.{zeroTitle, zeroSubtitle, oneTitle, oneSubtitle, addCta, addSecondCta}`.
      - `picker.{titleAdd, titleReplace, alreadyAdded, duplicateNotice, searchError}`.
      - `states.{slotLoadError, partialErrorNotice}`.
      - `verdict.{title, overallLeader, overallTie, tieLabel, bst, physicalAttack, specialAttack, bulk, speed, typeDefense, solidityValue}`.
      - `stats.{title, winnerBadge, tieBadge}`.
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON**, `0` vacías, placeholders idénticos, etiquetas concisas para `360dp`, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B15-UI-01` — [P0] Home `3×2`, tokens de tema, Dock 2–5, Picker reutilizado, Veredicto, Stats y barrel raíz `src/features/compare/index.ts`
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B15-DATA-01`, `B15-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir `categories.compare` `#5B6BE1` y bloque `compare: { winnerSurface, winnerAccent, tieAccent, slotEmptyBg, slotBorder }` en `ColorPalette`, `lightColors` y `darkColors`)*
  - `src/features/home/components/{HomeContainer.tsx, HomeView.tsx, HomeView.styles.ts}` *(reorganizar Fila 3 en `Items & Berries` `leftCard` + `Compare` `rightCard` formando cuadrícula `3×2` simétrica sin altura extra, `onOpenCompare` → `router.push('/compare')`)*
  - `src/features/compare/components/CompareSlotBar.tsx` y `.styles.ts` *(nuevos, privados, ≤ 155 / ≤ 115 LOC — dock superior fijo de 2–5 slots con sprite, aro de color, `×` para quitar, toque para reemplazar, `+` hasta 5 y aviso claro de límite)*
  - `src/features/compare/components/ComparePickerModal.tsx` y `.styles.ts` *(nuevos, privados, ≤ 165 / ≤ 125 LOC — reutiliza `usePokemonSearch` de `@/features/pokedex`, marca Pokémon ya incluidos como deshabilitados, soporta modo añadir y modo reemplazar, scrim `<Pressable>` hermano Android-safe)*
  - `src/features/compare/components/CompareVerdictCard.tsx` y `.styles.ts` *(nuevos, privados, ≤ 155 / ≤ 115 LOC — líder BST / empate + cuadrícula `2×3` de 6 liderazgos con manejo explícito de empates)*
  - `src/features/compare/components/CompareStatsSection.tsx` y `.styles.ts` *(nuevos, privados, ≤ 150 / ≤ 105 LOC — 7 filas de barras horizontales agrupadas para 2–5 Pokémon resaltando ganadores y empates)*
  - `src/features/compare/components/CompareView.tsx` y `.styles.ts` *(nuevos, privados, ≤ 165 / ≤ 115 LOC — `ScreenHeader` con botón *Limpiar*, `CompareSlotBar` fijo, estados 0/1 guiados, banners de carga/error por slot con reintento individual y `<ScrollView>` principal)*
  - `src/features/compare/components/CompareContainer.tsx` *(nuevo, público, ≤ 125 LOC)*
  - `src/features/compare/components/index.ts` *(nuevo barrel `.ts`, expone solo `CompareContainer` y `CompareContainerProps`)*
  - `src/features/compare/index.ts` *(nuevo barrel raíz `.ts`, re-exporta solo `./components`, `./hooks`, `./types`)*
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `expo-image` exclusivo, `0` imports `../services` en `03-ui`, `0` *deep imports* hacia `pokedex`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B15-PLAT-02` — [P0] Ruta ligera `app/compare/index.tsx`
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B15-UI-01`
- **Archivos a crear:**
  - `app/compare/index.tsx` *(≤ 20 LOC — importa únicamente `CompareContainer` desde `@/features/compare`, `Stack.Screen` con `title: t('screens.compare'), headerShown: false`, sin `StyleSheet` ni lógica de negocio)*
- **Criterios de aceptación:**
  - Ruta ≤ 20 LOC, `0` *deep imports*, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y 100% EN/ES.

---

### `B15-QA-01` — [P0] Gate QA del Track 1 — Home `3×2`, Selección 2–5, `useQueries`, Veredicto y Stats
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B15-PLAT-02`
- **Entregable:** `docs/audit/23_CYCLE15_COMPARE_CORE_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff` contra el cierre del Ciclo 14 (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **46/46 barrels `.ts` puros**, `app/compare/index.tsx` ≤ 20 LOC, todos los UI ≤ 180 LOC, `0` llamadas de `useComparePokemon` fuera de `compare/`, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y **100% llaves nuevas consumidas** (`0` huérfanas).
  4. **Suite Node offline + Smoke tests reales PokéAPI:**
     - Verificar que `src/shared/api/pokemonTypeChart.ts` mantiene `324/324` coincidencia con `pokemon-detail` (`0` regresiones).
     - `useCompareStore`: límites `0..5`, rechazo de duplicados en `addPokemon` y `replacePokemon`, `removePokemon` y `clearAll`.
     - `buildCompareVerdict` y `buildCompareStatRows`: ganador único, empate entre 2 Pokémon (ej. estadísticas iguales) y empate triple entre 3+ Pokémon.
     - Smoke test en vivo `fetchComparePokemonEntry` (GraphQL + respaldo REST) en `es`, `en`, `pt`, `ja`, `zh-Hans` sobre `#25` Pikachu, `#6` Charizard, `#150` Mewtwo, `#445` Garchomp y `#10034` Mega Charizard X (forma alterna).
  5. Matriz manual en emulador Android/iOS: Home `3×2` equilibrado, selección de 0 → 1 → 2 → 5 Pokémon, bloqueo de duplicados, reemplazo de slot, borrado en 1 toque, Veredicto con empates, barras agrupadas legibles en `360dp`, error/reintento aislado por slot y cero regresiones.

---

## Track 2 — Perfil Defensivo, Ventaja Directa STAB, Identidad/Habilidades y Navegación a Ficha

### `B15-DATA-02` — [P0] Motor táctico de Perfil Defensivo y Ventaja Directa de Tipos (STAB)
- **Departamento dueño:** `02-data`
- **Dependencias:** `B15-DATA-01` (y cierre Track 1; paralelizable con `B15-PLAT-03`)
- **Archivos a modificar:**
  - `src/features/compare/types/compare.types.ts` y `types/index.ts` *(exportar `CompareDefensiveProfile`, `CompareDirectMatchupEdge`, `CompareHeadToHeadSummary`)*
  - `src/features/compare/services/compare.engine.ts` y `services/index.ts` *(implementar `buildCompareDefensiveProfiles(entries)` y `buildCompareHeadToHeadSummary(entries)` usando `calculateStaticTypeMatchups`, `computeDefensiveSolidityScore` y `getTypeEffectivenessMultiplier` desde `@/shared/api` a `0 ms`)*
  - `src/features/compare/hooks/useComparePokemon.ts` *(exponer `defensiveProfiles` y `headToHeadSummary` memoizados con constantes vacías estables)*
- **Especificación técnica:**
  1. `buildCompareDefensiveProfiles(entries)`: produce por cada Pokémon sus grupos `superWeak`, `weak`, `resistant`, `superResistant`, `immune`, conteos rápidos, `solidityScore` entero e indicador `isTopDefender` (incluyendo empates).
  2. `buildCompareHeadToHeadSummary(entries)`:
     - Para cada par ordenado `(attacker, defender)` (`attacker.id !== defender.id`), calcula `bestMultiplier = Math.max(...attacker.types.map(t => getTypeEffectivenessMultiplier(t, defender.types)))` y el `bestAttackingType` correspondiente.
     - Expone modo `pair` (cuando `entries.length === 2`: ventaja directa bidireccional `A → B` vs `B → A` y lado aventajado `'first' | 'second' | 'even'`) y lista `advantagesByPokemon` (para 2–5 Pokémon: solo rivales frente a los cuales `bestMultiplier >= 2`, ordenados por multiplicador desc).
- **Criterios de aceptación:**
  - Cálculo `0 ms` / `0` HTTP, cobertura exacta para mono-tipo vs doble-tipo (incluyendo `4×`, `2×`, `1×`, `½×`, `¼×`, `0×`), `0` imports RN/Expo, `0` `any`, `npx tsc --noEmit` limpio y 100% EN/ES.

---

### `B15-PLAT-03` — [P0] Diccionario Track 2 (Defensas, Ventaja Directa STAB e Identidad/Habilidades) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B15-PLAT-01` (paralelizable con `B15-DATA-02`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir bajo `compare` en los **10 diccionarios JSON** (reutilizando `pokedex.types.*`, `pokemonDetail.matchups.multipliers.*`, `pokemonDetail.about.special.*`, `pokemonDetail.abilities.{title, hiddenBadge}`, `pokemonDetail.about.{height, weight}`, `common.units.*` sin duplicar):
    - `compare.defenses`: `title`, `solidityLabel`, `bestDefenseBadge`, `showTypes`, `hideTypes`, `weaknessesCount`, `resistancesCount`, `immunitiesCount`, `criticalCount`.
    - `compare.matchups`: `title`, `strongAgainst`, `noAdvantage`, `pairAdvantage` (`"{{name}} has the type edge"`), `pairEven` (`"Even type matchup"`), `hitsFor` (`"{{multiplier}}"`).
    - `compare.identity`: `title`, `viewDetail`, `noAbilities`.
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON**, `0` vacías, placeholders idénticos, `0` duplicación de tipos/unidades/etiquetas existentes, `npx tsc --noEmit` limpio y **0 dependencias npm nuevas**.

---

### `B15-UI-02` — [P0] Secciones de Defensas, Ventaja STAB, Identidad/Habilidades y Navegación a `/pokemon/[id]`
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B15-DATA-02`, `B15-PLAT-03`, `B15-UI-01`
- **Archivos a crear/modificar:**
  - `src/features/compare/components/CompareDefensesSection.tsx` y `.styles.ts` *(nuevos, privados, ≤ 160 / ≤ 115 LOC — tarjetas por Pokémon con contadores `4×`/`2×`/`½×·¼×`/`0×`, puntaje de solidez, badge de líder/empate y toggle desplegable de `TypeBadge`s)*
  - `src/features/compare/components/CompareHeadToHeadSection.tsx` y `.styles.ts` *(nuevos, privados, ≤ 145 / ≤ 105 LOC — bloque 1v1 directo cuando hay 2 Pokémon; resumen limpio de ventajas supereficaces `2×`/`4×` cuando hay 3–5 Pokémon; estado neutral claro)*
  - `src/features/compare/components/CompareIdentitySection.tsx` y `.styles.ts` *(nuevos, privados, ≤ 160 / ≤ 115 LOC — tipos, habilidades localizadas normal vs oculta con `colors.abilityHidden`, `genus` + distintivo Legendario/Singular/Bebé, altura/peso y botón *Ver ficha* hacia `/pokemon/[id]`)*
  - `src/features/compare/components/CompareView.tsx` y `CompareContainer.tsx` *(integrar las 3 secciones y conectar `onOpenPokemonDetail` → `router.push({ pathname: '/pokemon/[id]', params: { id, name, color } })` manteniendo `useCompareStore` intacto al regresar)*
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, **46/46 barrels `.ts` puros**, navegación a `/pokemon/[id]` y regreso preservando exactamente los Pokémon elegidos, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B15-QA-02` — [P0] Gate QA Final del Track 2 y Cierre del Ciclo 15
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B15-UI-02`
- **Entregable:** `docs/audit/24_CYCLE15_COMPARE_TACTICAL_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff` contra el cierre del Ciclo 14 (**0 dependencias npm nuevas** en ambos Tracks).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **46/46 barrels `.ts` puros**, todos los UI ≤ 180 LOC, `0` carga de `compare/` desde Home/Pokédex/Detalle, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y **100% llaves nuevas consumidas** (`0` huérfanas, `0` duplicación).
  4. **Suite Node offline + Smoke tests reales PokéAPI:**
     - `buildCompareDefensiveProfiles`: verificar puntajes y desgloses en mono-tipo (`#25` Pikachu `+2`, `#143` Snorlax `+2`) vs doble-tipo (`#6` Charizard `+7`, `#260` Swampert `+5`, `#303` Mawile Acero/Hada `+14`, `#699` Aurorus Hielo/Roca `-4`) y empates defensivos.
     - `buildCompareHeadToHeadSummary`: verificar 1v1 (`Charizard vs Blastoise` → Blastoise `2×` Agua vs Charizard `½×`; `Charizard vs Swampert` → `2×` Agua/Roca; `Snorlax vs Snorlax/Blissey` → neutral; `Garchomp vs Charizard vs Pikachu vs Mewtwo vs Tyranitar` en grupo de 5).
     - Habilidades localizadas (`static` / `lightning-rod` oculta, `blaze` / `solar-power` oculta) en `es`, `en`, `pt`, `ja`, `zh-Hans`.
  5. **Matriz de validación manual en emulador Android / iOS:**
     - **Caso 1 (Flujo completo 2 → 5 Pokémon):** Comparar 2 (1v1 directo) y escalar a 3, 4 y 5 Pokémon confirmando legibilidad en `360dp`, dock fijo siempre visible y sin recargas de slots previos.
     - **Caso 2 (Perfil defensivo y ventaja STAB):** Desplegar tipos en `CompareDefensesSection`, comprobar ventaja 1v1 y resumen supereficaz de 3–5 Pokémon (y caso neutral).
     - **Caso 3 (Identidad, habilidades y viaje a `/pokemon/[id]`):** Abrir la ficha de un Pokémon comparado, navegar en sus pestañas y pulsar Back confirmando que la comparativa regresa con los mismos Pokémon al instante.
     - **Caso 4 (Empates, modo oscuro/tokens y 10 idiomas):** Verificar empates reales en Veredicto/Stats, nombres largos en `es`/`de`/`ja`/`zh-Hans`, y **cero regresiones** en Home, Pokédex, Quick Preview, Detalle (Ciclos 10–14) e Items (Ciclo 13).

---

## 5. Criterios de Cierre del Ciclo 15

El Ciclo 15 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Track 1 (`B15-DATA-01`, `B15-PLAT-01`, `B15-UI-01`, `B15-PLAT-02`) haya aprobado `B15-QA-01` (`docs/audit/23_CYCLE15_COMPARE_CORE_QA.md`).
2. Track 2 (`B15-DATA-02`, `B15-PLAT-03`, `B15-UI-02`) haya aprobado `B15-QA-02` (`docs/audit/24_CYCLE15_COMPARE_TACTICAL_QA.md`) con **46/46 barrels `.ts` puros**, paridad 100% en los **10 idiomas** y **0 dependencias npm nuevas**.
3. El usuario confirme la validación manual integral en emulador Android/iOS (Home `3×2`, selección fluida de 2 a 5 Pokémon, Veredicto, Stats, Defensas, Ventaja STAB, Identidad/Habilidades, navegación ida/vuelta a `/pokemon/[id]` y cero regresiones).
