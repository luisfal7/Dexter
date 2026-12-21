# 14 — Blueprint del Ciclo 14: "Dónde capturarlo" (Encuentros por Edición en `/pokemon/[id]`) (`B14-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-20 (Track 1 completado y validado manualmente en emulador)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) · [12_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/12_BLUEPRINT.md) · [13_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/13_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 14:** Prefijo único **`B14-`** (`B14-DATA-XX`, `B14-PLAT-XX`, `B14-UI-XX`, `B14-QA-XX`)

---

## 1. Objetivo y Estrategia del Ciclo 14

Incorporar en la pantalla de detalle del Pokémon (`/pokemon/[id]`) la experiencia **"Dónde capturarlo"** mostrando ubicaciones legibles, métodos de captura, rangos de nivel, probabilidades (`%`) y condiciones especiales agrupadas por **edición del juego**, con **impacto cero en la carga inicial**, **0 peticiones N+1**, **0 dependencias npm nuevas** y **paridad estricta en los 10 idiomas oficiales**.

### Decisión de Integración en UI: 4.ª Pestaña Dedicada (`encounters`) vs Subsección en *About* / *Stats*

| Criterio | Subsección en *About* / *Stats* | 4.ª Pestaña dedicada (`encounters`) en `PokemonDetailTabs` **(Elegida)** |
|---|---|---|
| **Densidad visual actual** | *About* ya tiene 4 bloques (Identidad/Desc, Habilidades, Crianza, Evolución) y *Stats* tiene 3 (Stats, Defensas, Entrenamiento); añadir encuentros recargaría la pantalla | Mantiene las 3 pestañas actuales limpias y ofrece espacio completo dedicado a ediciones y zonas |
| **Impacto cero en carga inicial** | Si vive en *About* (pestaña inicial), obligaría a ocultar el contenido tras un botón "Cargar ubicaciones" o dispararía red al abrir `/pokemon/[id]` | **`0` peticiones HTTP y `0` RAM** hasta que el usuario toca o desliza hacia la 4.ª pestaña (`enabled` por montaje) |
| **Riesgo de regresiones** | Modifica layout/altura de *About* | **`0` cambios** en `PokemonDetailView.tsx` (`166` LOC) y `PokemonDetailContainer.tsx` (`134` LOC); hero parallax y Ciclos 10–12 100% intactos |
| **Ergonomía en pantallas estrechas** | Requiere scroll largo hasta el fondo | 4 pestañas con etiquetas cortas (`≤ 9` caracteres) y `numberOfLines={1}` caben holgadas incluso en `360dp` |

### Estructura en 1 Track Cohesivo
Al tratarse de un corte vertical autocontenido dentro del feature `pokemon-detail` con presupuesto acotado (`≤ 165` LOC por archivo UI y `~40` llaves i18n), se ejecuta en **1 solo Track** con `B14-DATA-01` y `B14-PLAT-01` 100% paralelizables:

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | 4.ª pestaña **"Dónde capturarlo"** (`encounters`): 1 POST GraphQL `v1beta2` diferido + respaldo REST `/pokemon/{id}/encounters`, consolidación de slots, filtrado de condiciones centinela, tarjetas acordeón por edición, estados completos y paridad 10 idiomas | **P0** | `B14-DATA-01`, `B14-PLAT-01`, `B14-UI-01`, `B14-QA-01` | ✅ **COMPLETADO** (`2026-12-20` · [22_CYCLE14_ENCOUNTERS_QA.md](../audit/22_CYCLE14_ENCOUNTERS_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Diagnóstico Exacto) — ✅ TRACK 1 COMPLETADO

> **Cierre oficial del Ciclo 14 (2026-12-20):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B14-PLAT-01` (`2185ad3`), `B14-DATA-01` (`87ae5c5`) y `B14-UI-01` (`fa15bf9`) fueron integrados y aprobados en verde por el Gate QA `B14-QA-01` en [22_CYCLE14_ENCOUNTERS_QA.md](../audit/22_CYCLE14_ENCOUNTERS_QA.md) sobre la versión base `v2.0.0`:
> - **Impacto cero y rendimiento:** `0` líneas tocadas en `PokemonDetailView.tsx`, `PokemonDetailContainer.tsx`, `PokemonQuickPreviewModal.tsx` y `usePokemonDetail.ts`; `usePokemonEncounters` (`encounters-v1`, 24h) montado solo en `activeTab === 'encounters'`; acordeones colapsables con paginación `8` ediciones / `10` zonas y `0` `FlatList`/`ScrollView horizontal` anidados.
> - **Consolidación y smoke tests reales:** `#25` Pikachu consolidado `244 → 200` zonas en `33` ediciones (`5` idiomas) con **paridad `100%` GraphQL ↔ respaldo REST**; prueba de estrés `#129` Magikarp `4,400 → 2,468` filas en `38` ediciones en **`218 ms`**; condiciones activas sin centinelas negativos en `#163` Hoothoot / `#19` Rattata; vacíos genuinos verificados en `#906` Sprigatito y `#10034` Mega Charizard X.
> - **Calidad certificada y validación manual:** `npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas**, **paridad estricta `454/454` en los 10 idiomas** (`41/41` llaves consumidas, etiquetas de pestaña `3–8` chars para `360dp`), **41/41 barrels `.ts` puros**, AST limpio en `220` archivos (`76` `.tsx`), máximo UI `164` LOC ≤ 180, `100%` EN/ES y **validación manual confirmada por el usuario en emulador** con funcionamiento fluido y cero regresiones en Ciclos 9–13.

Se auditaron `PokemonDetailTabs.tsx`, `PokemonDetailTabContent.tsx`, `PokemonDetailView.tsx`, `PokemonDetailContainer.tsx`, `PokemonMoves.tsx`, `PokemonMovesFilterBar.tsx`, `src/shared/api/pokeApiHelpers.ts`, `src/shared/theme/colors.ts` y los esquemas de encuentros en PokéAPI:

1. **Aislamiento de pestañas y convivencia de gestos (`PokemonDetailTabs.tsx:10-108`, `PokemonDetailView.tsx:117-160`):**
   - `PokemonDetailTabs` define `ORDERED_TABS = ['about', 'stats', 'moves']` con gesto horizontal `<GestureDetector gesture={panGesture}>` (`activeOffsetX: ±20`, `failOffsetY: ±20`) dentro del `Animated.ScrollView` vertical de `PokemonDetailView`.
   - **Reglas obligatorias heredadas del Ciclo 11:** No anidar `FlatList` vertical dentro de `Animated.ScrollView` ni `<ScrollView horizontal>` dentro de `PokemonDetailTabs`. Los acordeones por edición + revelación progresiva garantizan `0` conflictos de gestos en Android/iOS.
2. **Mantenimiento limpio por SRP (`pokemonDetail.adapter.ts` > 1,700 LOC):**
   - En lugar de inflar `pokemonDetail.adapter.ts` y `pokemonDetail.service.ts`, la lógica de encuentros se aísla en módulos hermanos dedicados dentro de `src/features/pokemon-detail/services/`: **`pokemonEncounters.adapter.ts`** y **`pokemonEncounters.service.ts`**, reutilizando `pokeApiHelpers.ts` de `@/shared/api` (`getPokeApiLanguageChain`, `buildCaseTolerantGraphQlLanguages`, `extractPokeApiResourceId`, `formatPokeApiSlugToTitleCase`).
3. **Realidad técnica de PokéAPI en encuentros (3 hallazgos críticos):**
   - **Hallazgo #1 (REST `/pokemon/{id}/encounters` no devuelve traducciones):** El endpoint REST entrega únicamente slugs en inglés (`kanto-route-2-south-towards-viridian-city`, `walk`, `time-morning`, `heartgold`). Localizar `location_area` vía REST requeriría `N+1` peticiones adicionales a `/location-area/` y `/location/`. En cambio, **1 solo POST GraphQL `v1beta2`** filtrado por `pokemon_id` trae en una petición los encuentros junto con `versionnames`, `locationnames` y `locationareanames` localizados.
   - **Hallazgo #2 (Huecos de idioma upstream en métodos y condiciones):** En PokéAPI, `encounter_method_names` y `encounter_condition_value_names` solo cuentan con traducciones en inglés y alemán (no en `es`, `pt`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`). Por ello, los **métodos de captura** y las **condiciones especiales activas** más frecuentes se localizan en los **10 diccionarios JSON de Dexter**, usando el nombre de GraphQL o Title Case únicamente como respaldo para slugs raros.
   - **Hallazgo #3 (Fragmentación de slots y condiciones negativas centinela):** PokéAPI devuelve múltiples slots separados para la misma zona/método (ej. Pikachu en Bosque Verde: `Lv. 3 · 4%` + `Lv. 5 · 1%`) y adjunta condiciones negativas por defecto (`swarm-no`, `radar-off`, `radio-off`, `slot2-none`) a encuentros normales. Sin consolidación ni filtrado, la UI resulta repetitiva y ruidosa.

---

## 3. Arquitectura Técnica y Decisiones de Ingeniería

### 3.1 Estrategia Híbrida de Red y Caché (`0` Impacto en Carga Inicial)

```mermaid
flowchart TD
    OpenDetail["Abrir /pokemon/[id] o Quick Preview<br/>(0 llamadas de encuentros · 0 RAM · 0ms añadidos)"]
    TabSelect["Usuario selecciona o desliza a 4.ª pestaña 'encounters'<br/>PokemonEncounters monta -> usePokemonEncounters(pokemonId, lang, true)"]
    CacheCheck["TanStack Query + AsyncStorage<br/>queryKey: ['pokemon-detail', 'encounters-v1', id, lang] · staleTime: 24h"]
    GqlPrimary["Nivel 1 (Primario): 1 POST GraphQL v1beta2<br/>encounter(pokemon_id == id) + versionnames + locationnames + locationareanames"]
    RestFallback["Nivel 2 (Respaldo automático si falla GraphQL):<br/>1 GET REST /pokemon/{id}/encounters (0 cascadas N+1)"]
    Pipeline["pokemonEncounters.adapter.ts<br/>1) Filtra condiciones centinela (*-no/*-off/*-none)<br/>2) Consolida slots duplicados (min/max Lv + suma % <= 100)<br/>3) Agrupa por edición (Gen desc) y ordena zonas por % desc"]
    AccordionUI["PokemonEncounters (Acordeón por edición · 0 FlatList/ScrollView horizontal)<br/>1.ª edición expandida (lote 10 zonas + Ver más) · resto colapsadas (lote 8 ediciones)"]

    OpenDetail -. "no consulta" .-> TabSelect
    TabSelect --> CacheCheck
    CacheCheck --> GqlPrimary
    GqlPrimary -. "error/timeout" .-> RestFallback
    GqlPrimary --> Pipeline
    RestFallback --> Pipeline
    Pipeline --> AccordionUI
```

### 3.2 Algoritmo Determinista de Limpieza y Consolidación (`consolidatePokemonEncounters`)

1. **Filtrado de condiciones centinela negativas:**
   - Se descartan los valores que indican ausencia de condición (`swarm-no`, `radar-off`, `radio-off`, `slot2-none`, `other-none`, `story-progress-none`, `tv-option-none`, y en general cualquier slug terminado en `-no`, `-off` o `-none`).
   - Las condiciones activas restantes se deduplican y ordenan alfabéticamente por slug.
2. **Consolidación de slots fragmentados:**
   - Se agrupan todas las entradas crudas por clave compuesta:
     `versionSlug :: locationAreaSlug :: methodSlug :: sortedActiveConditionSlugs.join('|')`
   - Para cada clave consolidada:
     - `minLevel = Math.min(...slots.minLevel)`
     - `maxLevel = Math.max(...slots.maxLevel)`
     - `chance = Math.min(100, sum(slot.chance))` *(la suma de pesos de slots refleja la probabilidad real en las tablas de 100 puntos de Pokémon, acotada defensivamente a `100%`; si una fila tuviera `chance <= 0`, se preserva `max_chance` de respaldo o `null` cuando no aplique)*.
   - **Ejemplo real:** Pikachu `#25` en Bosque Verde (Rojo) consolida `Lv. 3 (4%)` + `Lv. 5 (1%)` en **1 sola fila clara:** `Bosque Verde · Hierba / Cueva · Nv. 3–5 · 5%`.
3. **Nombres legibles de ubicación (`formatEncounterLocationName`):**
   - Prioriza `locationName` localizado desde GraphQL (`locationnames`) combinándolo con el sub-área localizada (`locationareanames`) solo cuando aporta información distinta al nombre de la ubicación principal.
   - En respaldo REST (o cuando falte traducción de sub-área), formatea el slug retirando el prefijo redundante de región cuando ya aparece y el sufijo técnico `-area` (ej. `viridian-forest-area` → `Viridian Forest`, evitando `"Viridian Forest Area"`).
4. **Agrupación y ordenamiento por edición del juego:**
   - Agrupa en `PokemonVersionEncounterGroup[]` por `versionSlug` (`versionId`, `versionName`, `generationNumber`, `entries`).
   - **Orden de ediciones:** Generación más reciente primero (`generationNumber` descendente; desempate por `versionId` ascendente; ediciones sin generación al final por `versionId` desc).
   - **Orden dentro de cada edición:** Mayor probabilidad primero (`chance` descendente) y desempate alfabético por `locationName` ascendente — respondiendo de inmediato *"¿dónde es más fácil capturarlo?"*.

### 3.3 Estrategia Híbrida Multi-Idioma (10 Locales Livianos)

- **Ubicaciones y Ediciones del juego:** Localizadas dinámicamente por PokéAPI GraphQL `v1beta2` usando `getPokeApiLanguageChain(language)` (10 idiomas; respaldo limpio a inglés y Title Case legible en fallback REST), evitando añadir >1,000 cadenas estáticas al bundle.
- **Métodos de captura (16 canónicos en los 10 JSON bajo `pokemonDetail.encounters.methods.*`):** `walk`, `oldRod`, `goodRod`, `superRod`, `surf`, `rockSmash`, `headbutt`, `darkGrass`, `grassSpots`, `caveSpots`, `bridgeSpots`, `surfSpots`, `superRodSpots`, `gift`, `giftEgg`, `onlyOne`. Cualquier método raro adicional cae al nombre de GraphQL o `formatPokeApiSlugToTitleCase(slug)`.
- **Condiciones especiales activas (11 canónicas en los 10 JSON bajo `pokemonDetail.encounters.conditions.*`):** `timeMorning`, `timeDay`, `timeNight`, `seasonSpring`, `seasonSummer`, `seasonAutumn`, `seasonWinter`, `swarmYes`, `radarOn`, `radioHoenn`, `radioSinnoh`. Cualquier condición especial poco común (ej. `slot2-emerald`) cae al nombre de GraphQL o Title Case limpio.

### 3.4 Rendimiento en Pokémon Omnipresentes (ej. Magikarp `#129`, Zubat `#41`)

- **Acordeón colapsable por edición (`PokemonEncounterVersionGroup`):**
  - Al abrir la pestaña, **solo la 1.ª edición** se renderiza expandida por defecto (si hay `≤ 2` ediciones, se expanden ambas); el resto aparecen como cabeceras compactas de 1 línea con el conteo de ubicaciones (`"6 zonas"`).
  - Dentro de cada edición expandida, se revelan **`10` zonas inicialmente** con botón local *"Ver más (+N)"* (`+10`).
  - Cuando un Pokémon aparece en muchas ediciones (`> 8`), se muestran las **`8` ediciones más recientes** con botón *"Ver más ediciones (+N)"* (`+8`).
  - Resultado: montaje inicial `< 16 ms` incluso para Magikarp (`25+` ediciones / `200+` áreas), memoria acotada, `0` `FlatList` anidada, `0` `<ScrollView horizontal>`, y reinicio automático limpio en `useEffect([pokemonId])` al navegar desde *Evolution Chain*.

---

## 4. Tickets Atómicos Priorizados — Ciclo 14

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B14-DATA-01<br/>(02-data — GraphQL + REST fallback + consolidación + usePokemonEncounters)"]
    P1["B14-PLAT-01<br/>(04-platform — tab + ~40 llaves encounters/methods/conditions en 10 JSON)"]
    U1["B14-UI-01<br/>(03-ui — tokens + 4.ª pestaña + acordeones + filas + estados completos)"]
    Q1["B14-QA-01<br/>(05-qa — Gate QA Ciclo 14 y validación en vivo)"]

    D1 --> U1
    P1 --> U1
    U1 --> Q1
```

*(Los tickets `B14-DATA-01` y `B14-PLAT-01` son 100% paralelizables.)*

---

### `B14-DATA-01` — [P0] Servicio híbrido de encuentros (1 POST GraphQL + respaldo REST), consolidación y hook diferido `usePokemonEncounters`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B14-PLAT-01`)
- **Archivos a crear/modificar:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts` *(añadir DTOs GraphQL y REST de encuentros: `EncounterGraphQlRowDto`, `PokemonEncountersGraphQlResponseDto`, `PokemonRestEncounterDto`, `PokemonRestEncounterVersionDetailDto`, `PokemonRestEncounterDetailDto`)*
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts` y `types/index.ts` *(exportar `PokemonEncounterMethodKey`, `PokemonEncounterConditionKey`, `PokemonEncounterCondition`, `PokemonEncounterEntry`, `PokemonVersionEncounterGroup`, `PokemonEncountersSource`, `PokemonEncountersResult`)*
  - `src/features/pokemon-detail/services/pokemonEncounters.adapter.ts` *(nuevo — puro TS: filtrado de condiciones centinela, consolidación determinista de slots, formato legible de ubicación, agrupación por edición ordenada por generación desc y chance desc)*
  - `src/features/pokemon-detail/services/pokemonEncounters.service.ts` *(nuevo — 1 POST GraphQL `v1beta2` + respaldo automático REST `GET /pokemon/{id}/encounters`)*
  - `src/features/pokemon-detail/services/index.ts` *(re-exportar nuevos servicios y adaptadores internamente)*
  - `src/features/pokemon-detail/hooks/usePokemonEncounters.ts` *(nuevo — hook fachada diferido `encounters-v1`, 24h `staleTime`, `enabled: enabled && numericPokemonId > 0`)*
  - `src/features/pokemon-detail/hooks/index.ts` *(re-exportar `usePokemonEncounters` y `UsePokemonEncountersReturn`)*
- **Especificación técnica:**
  1. **Verificación en vivo del esquema GraphQL `v1beta2`:** Antes de commitear, verificar contra `https://graphql.pokeapi.co/v1beta2` los nombres exactos de tablas y relaciones para encuentros (`encounter` filtrado por `pokemon_id`, `version`/`versionnames`/`versiongroup`, `locationarea`/`locationareanames`/`location`/`locationnames`, `encounterslot`/`encountermethod`/`encountermethodnames`, `encounterconditionvaluemaps`/`encounterconditionvalue`/`encounterconditionvaluenames`), usando `buildCaseTolerantGraphQlLanguages(languageChain)` de `@/shared/api`.
  2. **Respaldo automático REST:** Si GraphQL falla o devuelve errores, ejecutar `GET /pokemon/${pokemonId}/encounters` (`pokeApiClient`) y adaptar mediante el mismo pipeline de consolidación (marcando `source: 'rest-fallback'`). Si ambos fallan por red, propagar el error a TanStack Query para renderizar el estado de error con botón *Reintentar*.
  3. **Consolidación y limpieza:**
     - Descartar condiciones negativas centinela (`*-no`, `*-off`, `*-none`).
     - Fusionar slots con igual `(versionSlug, locationAreaSlug, methodSlug, sortedActiveConditionSlugs)` tomando `min(minLevel)`, `max(maxLevel)` y `Math.min(100, sum(chance))`.
     - Normalizar métodos conocidos a `PokemonEncounterMethodKey | null` (conservando `methodFallbackLabel`) y condiciones conocidas a `PokemonEncounterConditionKey | null` (conservando `fallbackLabel`).
     - Exponer `EMPTY_ENCOUNTER_GROUPS` estable para evitar nuevas asignaciones durante carga o vacío.
  4. **Hook `usePokemonEncounters(pokemonId, language, enabled = true)`:**
     - `queryKey: [...queryKeys.pokemonDetail, 'encounters-v1', numericId, normalizedLanguage]`, `staleTime: MOVE_NAMES_STALE_TIME_MS` (24h), `enabled: enabled && numericId > 0`.
     - No modificar `usePokemonDetail.ts` (garantizando impacto cero en la carga inicial de `/pokemon/[id]` y Quick Preview).
- **Criterios de aceptación:**
  - **1 solo POST GraphQL** por Pokémon/idioma (con respaldo REST de 1 GET), **0 llamadas N+1**, **0 llamadas en `usePokemonDetail`**, consolidación determinista verificable, **0 imports RN/Expo**, **0 `any`**, `npx tsc --noEmit` limpio, barrels `.ts` puros y 100% comentarios EN/ES.

---

### `B14-PLAT-01` — [P0] Diccionario del Ciclo 14 (`tabs.encounters` y `pokemonDetail.encounters.*`) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B14-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir con paridad estricta 100% en los **10 diccionarios JSON** (`0` vacías, placeholders idénticos, etiquetas concisas aptas para pantallas estrechas `360dp`, reutilizando `common.loading`, `common.retry` y `pokedex.generations.*` sin duplicar):
    1. `pokemonDetail.tabs.encounters`: etiqueta corta de pestaña (ej. EN `"Catch"`, ES `"Captura"`, PT `"Captura"`, FR `"Capture"`, DE `"Fundorte"`, IT `"Cattura"`, JA `"生息地"`, KO `"서식지"`, ZH-HANS `"捕获地"`, ZH-HANT `"捕獲地"`).
    2. `pokemonDetail.encounters`:
       - `title`, `summaryCount` (`"{{editions}} games · {{locations}} locations"`), `locationsCount` (`"{{count}} locations"`), `levelSingle` (`"Lv. {{level}}"`), `levelRange` (`"Lv. {{min}}–{{max}}"`), `chanceValue` (`"{{chance}}%"`), `showMoreLocations` (`"Show more ({{remaining}})"`), `showMoreEditions` (`"Show more games ({{remaining}})"`), `emptyTitle`, `emptySubtitle`, `loadError`, `expandHint`, `collapseHint`.
       - `methods.{walk, oldRod, goodRod, superRod, surf, rockSmash, headbutt, darkGrass, grassSpots, caveSpots, bridgeSpots, surfSpots, superRodSpots, gift, giftEgg, onlyOne}` (`16` llaves).
       - `conditions.{timeMorning, timeDay, timeNight, seasonSpring, seasonSummer, seasonAutumn, seasonWinter, swarmYes, radarOn, radioHoenn, radioSinnoh}` (`11` llaves).
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON** (`413 + 41 = 454` llaves hoja exactas), `0` vacías, placeholders idénticos, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B14-UI-01` — [P0] 4.ª pestaña `encounters`, acordeones por edición, filas consolidadas y estados completos
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B14-DATA-01`, `B14-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir `encounterChance: { high, medium, low }` en `ColorPalette`, `lightColors` y `darkColors`)*
  - `src/features/pokemon-detail/components/PokemonDetailTabs.tsx` *(añadir `'encounters'` a `PokemonDetailTab` y `ORDERED_TABS`; añadir `numberOfLines={1}` en `tabLabel` y espaciado cómodo para 4 pestañas en pantallas estrechas, ≤ 155 LOC)*
  - `src/features/pokemon-detail/components/PokemonDetailTabContent.tsx` *(despachar `activeTab === 'encounters'` hacia `<PokemonEncounters pokemonId={pokemon.id} accentColor={accentColor} />`, ≤ 150 LOC)*
  - `src/features/pokemon-detail/components/PokemonEncounterRow.styles.ts` *(nuevo, privado, ≤ 105 LOC)*
  - `src/features/pokemon-detail/components/PokemonEncounterRow.tsx` *(nuevo, privado, ≤ 140 LOC — `React.memo`, ubicación, píldora de `%` con color semántico `colors.encounterChance.*`, método con ícono vectorial `MaterialCommunityIcons`, rango de nivel `Lv. X–Y` / `Lv. X` y chips de condiciones activas condicionales)*
  - `src/features/pokemon-detail/components/PokemonEncounterVersionGroup.styles.ts` *(nuevo, privado, ≤ 95 LOC)*
  - `src/features/pokemon-detail/components/PokemonEncounterVersionGroup.tsx` *(nuevo, privado, ≤ 135 LOC — `React.memo`, tarjeta acordeón por edición del juego con conteo de ubicaciones, generación opcional y revelación progresiva local `10` en `10`)*
  - `src/features/pokemon-detail/components/PokemonEncounters.styles.ts` *(nuevo, privado, ≤ 80 LOC)*
  - `src/features/pokemon-detail/components/PokemonEncounters.tsx` *(nuevo, privado, ≤ 165 LOC — invoca `usePokemonEncounters(pokemonId, activeLanguage, true)` solo al montarse, maneja carga, error con botón *Reintentar*, estado vacío con `emptyTitle`/`emptySubtitle`, estado de ediciones expandidas reiniciado en `useEffect([pokemonId])` y revelación progresiva `8` en `8`)*
- **Especificación técnica:**
  1. **Impacto cero en carga inicial:** `PokemonEncounters` solo se monta cuando `activeTab === 'encounters'`, manteniendo `PokemonDetailView.tsx` y `PokemonDetailContainer.tsx` **intactos (0 líneas modificadas)**.
  2. **Convivencia estricta de gestos:** `0` `FlatList` anidada y `0` `<ScrollView horizontal>` dentro de `PokemonEncounters`.
  3. **Consumo real de i18n (`0` huérfanas):** Conectar los mapas literales `METHOD_LABEL_KEYS` (`16/16`) y `CONDITION_LABEL_KEYS` (`11/11`) con respaldo limpio a `entry.methodFallbackLabel` / `condition.fallbackLabel`, además de todas las llaves de estado y accesibilidad (`expandHint`/`collapseHint`).
  4. **Privacidad en barrels:** Mantener `PokemonEncounters`, `PokemonEncounterVersionGroup`, `PokemonEncounterRow` y `.styles.ts` estrictamente privados en `components/index.ts` y `pokemon-detail/index.ts`.
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, **41/41 barrels `.ts` puros**, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B14-QA-01` — [P0] Gate QA del Ciclo 14 — Encuentros, Consolidación, Rendimiento y Multi-Idioma
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B14-UI-01`
- **Entregable:** `docs/audit/22_CYCLE14_ENCOUNTERS_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff blueprint-13-complete..HEAD` (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, `0` `FlatList`/`ScrollView horizontal` anidados en `PokemonEncounters*`, **41/41 barrels `.ts` puros**, todos los UI ≤ 180 LOC, `0` cambios en `PokemonDetailView.tsx`/`PokemonDetailContainer.tsx`/`PokemonQuickPreviewModal.tsx`, `usePokemonEncounters` invocado únicamente desde `PokemonEncounters.tsx`, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** (**454/454** llaves hoja, `0` vacías, placeholders idénticos) y **100% llaves nuevas consumidas literalmente** (`41/41`, `0` huérfanas).
  4. **Suite Node offline + Smoke tests reales contra PokéAPI:**
     - **Suite offline:** consolidación de slots duplicados (`min`/`max` nivel + suma de `%` acotada a `100`), descarte de condiciones centinela (`swarm-no`, `radar-off`, `slot2-none`), limpieza de sufijo `-area`, ordenamiento de ediciones y zonas, y conmutación automática al respaldo REST ante error `503` de GraphQL.
     - **Smoke tests en vivo (`fetchPokemonEncounters` en `es`, `en`, `pt`, `ja`, `zh-Hans`):**
       - **`#25` Pikachu** (encuentros clásicos con consolidación de Bosque Verde, múltiples ediciones y métodos).
       - **`#129` Magikarp** (prueba de estrés: 20+ ediciones, pesca con `old-rod`/`good-rod`/`super-rod` + `surf`, verificando consolidación compacta y ausencia de duplicados).
       - **`#163` Hoothoot** o **`#19` Rattata** (verificación de condiciones activas de hora del día `time-morning`/`time-day`/`time-night` sin condiciones centinela negativas).
       - **`#6` Charizard** (evolución sin encuentros salvajes → `groups: []` disparando estado vacío limpio).
       - **`#151` Mew** (singular/evento sin encuentros salvajes → `groups: []`).
       - **`#906` Sprigatito** (inicial Gen IX sin registros en PokéAPI → `groups: []` sin errores ni crashes).
     - **Smoke test en vivo del respaldo REST:** ejecutar `fetchPokemonEncountersFallbackViaRest(25)` y verificar `source: 'rest-fallback'`, `groups.length > 0` y consolidación coherente.
  5. **Matriz de validación manual en emulador Android / iOS:**
     - **Caso 1 (Impacto cero en arranque):** Abrir `/pokemon/25` y Quick Preview confirmando que no hay lentitud ni llamadas de encuentros hasta tocar/deslizar a la 4.ª pestaña.
     - **Caso 2 (Consolidación, niveles, `%` y condiciones):** Inspeccionar `#25` Pikachu y `#163` Hoothoot verificando ubicaciones legibles, rango de nivel, probabilidad coloreada, método con ícono y chips de hora/condición sin ruido negativo.
     - **Caso 3 (Estrés y acordeones en Magikarp `#129`):** Expandir/colapsar ediciones, usar *Ver más* de zonas y ediciones, y comprobar scroll fluido + convivencia con parallax de 3 estados y swipe horizontal entre las 4 pestañas.
     - **Caso 4 (Estados vacío, error+reintento y evolución):** Abrir `#6` Charizard / `#151` Mew / `#906` Sprigatito para estado vacío; simular modo avión para error + *Reintentar*; navegar en *Evolution Chain* (ej. `#172` Pichu → `#25` Pikachu → `#26` Raichu) verificando reinicio limpio.
     - **Caso 5 (10 idiomas en pantallas estrechas y cero regresiones):** Probar `es`, `en`, `de`, `ja`, `zh-Hans` en `360dp` confirmando que las 4 pestañas no se recortan y que Ciclos 9–13 permanecen 100% intactos.

---

## 5. Criterios de Cierre del Ciclo 14

El Ciclo 14 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. `B14-DATA-01`, `B14-PLAT-01` y `B14-UI-01` hayan aprobado el Gate QA `B14-QA-01` (`docs/audit/22_CYCLE14_ENCOUNTERS_QA.md`) con `0` errores TS, `18/18` `expo-doctor`, **0 dependencias npm nuevas**, **41/41 barrels `.ts` puros**, **454/454 llaves × 10 idiomas** (`0` huérfanas) y smoke tests reales en verde.
2. El usuario confirme la validación manual en emulador Android/iOS (4.ª pestaña fluida en pantallas estrechas, consolidación clara, casos vacíos/error y cero regresiones en Ciclos 9–13).
