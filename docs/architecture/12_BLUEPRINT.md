# 12 — Blueprint del Ciclo 12: Detalle del Pokémon v2 — Defensas de Tipo, Habilidades Interactivas y Perfil de Entrenamiento y Crianza (`B12-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-19 (Track 1 y Track 2 completados y validados manualmente)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 12:** Prefijo único **`B12-`** (`B12-DATA-XX`, `B12-PLAT-XX`, `B12-UI-XX`, `B12-QA-XX`)

---

## 1. Objetivo y Estrategia en 2 Tracks Ordenados

Evolucionar la pantalla de **Detalle del Pokémon** hacia un panel táctico y biológico completo —con **Defensas de Tipo instantáneas**, **Perfil de Entrenamiento, Crianza e Identidad de Especie** y **Habilidades Interactivas con Tarjeta Detallada bajo demanda**— manteniendo **0 dependencias npm nuevas**, **reducción neta de peticiones HTTP** al abrir cada Pokémon, una jerarquía móvil limpia y **paridad estricta en los 10 idiomas oficiales**.

### Justificación de Estructura en 2 Tracks
Se estructura el Ciclo 12 en **2 Tracks ordenados con Gates QA independientes**:
1. **Aislamiento de riesgo y un único bump de caché (`detail-v7`):** El **Track 1** entrega Defensas de Tipo a `0 ms` (eliminando llamadas a `/type/{name}`), Identidad de Especie, Crianza y Entrenamiento con **0 peticiones HTTP nuevas**, dejando ya extraído el campo `abilities[]` dentro de `detail-v7` para evitar un segundo bump de caché en Track 2. El **Track 2** construye encima los nombres localizados de habilidades (1 POST GraphQL liviano cacheado 24h) y la tarjeta modal diferida bajo demanda (`GET /ability/{slug}`).
2. **Gobernanza escalable de 10 idiomas:** Dividir las nuevas llaves entre Track 1 (matchups rediseñados, identidad, 6 ritmos de crecimiento y 15 grupos huevo) y Track 2 (etiquetas y estados de habilidades) mantiene diffs revisables y garantiza **0 llaves huérfanas** en cada Gate.
3. **Commits atómicos y presupuesto estricto de LOC:** Cada departamento entrega módulos enfocados que permanecen cómodamente **≤ 180 LOC** con validación incremental en emulador Android/iOS.

### Índice de Tracks del Ciclo 12

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Defensas de Tipo instantáneas (`0 ms` / matriz estática `18×18`, agrupadas sin `1×` ni grupos vacíos, contraste visual `4×`/`¼×`/`0×`) + Identidad de Especie (`genus` + distintivo Legendario/Singular/Bebé) + Perfil de Entrenamiento y Crianza + reequilibrio de pestañas *About* / *Stats* | **P0** | `B12-DATA-01`, `B12-PLAT-01`, `B12-UI-01`, `B12-QA-01` | ✅ **COMPLETADO** (`2026-12-19` · [17_CYCLE12_DEFENSES_BREEDING_QA.md](../audit/17_CYCLE12_DEFENSES_BREEDING_QA.md)) |
| **Track 2** | Habilidades Interactivas localizadas en los 10 idiomas (diferenciando Normal vs Oculta) + Tarjeta Detallada de Habilidad (*Ability Detail Card*) con carga diferida bajo demanda (`GET /ability/{slug}`) y Quick Preview intacto sin GraphQL | **P0** | `B12-DATA-02`, `B12-PLAT-02`, `B12-UI-02`, `B12-QA-02` | ✅ **COMPLETADO** (`2026-12-19` · [18_CYCLE12_ABILITIES_QA.md](../audit/18_CYCLE12_ABILITIES_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Diagnóstico Exacto)

Se auditaron `PokemonAbout.tsx`, `PokemonStats.tsx`, `PokemonTypeMatchups.tsx`, `PokemonDetailTabContent.tsx`, `PokemonDetailView.tsx`, `PokemonDetailContainer.tsx`, `PokemonDetailTabs.tsx`, `PokemonQuickPreviewModal.tsx`, `usePokemonTypeMatchups.ts`, `usePokemonDetail.ts`, `useMoveDetail.ts`, `MoveDetailModal.tsx`, `MoveDetailCard.tsx`, `pokemonDetail.{dto,types,adapter,service}.ts`, `src/shared/theme/colors.ts`, `TypeBadge.tsx` y `src/shared/i18n/locales/en.json`:

1. **Defensas de Tipo existentes con latencia innecesaria y ruido visual (`usePokemonTypeMatchups.ts:39-48`, `PokemonTypeMatchups.tsx:29-78`):**
   - `usePokemonTypeMatchups` dispara **1–2 peticiones HTTP extra** (`GET /type/{name}`) al abrir cada Pokémon y pinta un spinner `<LoadingState />`, a pesar de que la tabla defensiva oficial `18×18` es **100% estática e inmutable desde la Generación VI**.
   - `PokemonTypeMatchups.tsx` renderiza **6 listas planas incluyendo `1x Normal`** (10–14 íconos neutros que saturan la lectura), muestra solo círculos sin nombre de tipo ni multiplicador en cada ficha y carece de diferenciación visual entre multiplicadores extremos (`4×`, `¼×`, `0×`) y estándar (`2×`, `½×`).
   - El rastreo global (`grep "matchups" src/`) confirmó que únicamente `PokemonTypeMatchups.tsx` consume `pokemonDetail.matchups.*`, permitiendo renovar esas llaves de forma limpia sin dejar huérfanas.
2. **Datos de Entrenamiento, Crianza, Especie y Habilidades ya presentes en las 2 llamadas actuales (`pokemonDetail.dto.ts:136-174`):**
   - `GET /pokemon/{id}` ya incluye `base_experience`, `stats[].effort` *(ya tipado en `PokemonStatDto:14`)* y `abilities[]` (`is_hidden`, `slot`, `ability`).
   - `GET /pokemon-species/{speciesId}` ya incluye `genera[]` (categoría localizada en los 10 idiomas), `is_legendary`, `is_mythical`, `is_baby`, `capture_rate`, `base_happiness`, `growth_rate`, `gender_rate`, `egg_groups[]` y `hatch_counter`.
   - **Impacto directo:** Todo el Track 1 se alimenta con **0 peticiones HTTP adicionales** (y ahorra 1–2 llamadas al eliminar `/type/{name}`).
3. **Desequilibrio actual entre las pestañas *About* y *Stats* (`PokemonDetailTabContent.tsx:72-113`):**
   - `About` concentra descripción, altura/peso, evolución y tabla de tipos, mientras `Stats` solo pinta 6 barras cortas dejando media pantalla vacía.
   - Reorganizar por afinidad semántica (**About = identidad biológica, habilidades, crianza y evolución**; **Stats = estadísticas base, defensas de tipo y entrenamiento**) equilibra la densidad vertical de ambas pestañas y mejora la lectura de un vistazo.
4. **Patrón probado para Habilidades localizadas + Tarjeta Detallada (`pokemonDetail.service.ts:48-70`, `useMoveDetail.ts`, `MoveDetailModal.tsx`):**
   - Los ~367 nombres localizados de habilidades pueden cargarse en **1 solo POST GraphQL `v1beta2` liviano** (~5 KB gzipped, cacheado 24h por idioma, desactivado en `PokemonQuickPreviewModal`), resolviendo las etiquetas en los 10 idiomas sin N+1 y sin esperar al catálogo más pesado de 938 movimientos.
   - El detalle completo de cada habilidad (`GET /api/v2/ability/{slug}`) seguirá exactamente el patrón diferido y Android-safe probado en `useMoveDetail` + `MoveDetailModal` (`enabled: normalizedSlug.length > 0`, scrim `<Pressable>` hermano externo, cabecera a `0 ms`, coherencia estricta de `effectText`).
5. **Tokens de color (`src/shared/theme/colors.ts`):**
   - Existen tokens para tipos (`colors.types.*`) y categorías de movimientos (`colors.moveCategories.*`), pero faltan tokens semánticos dedicados para multiplicadores defensivos (`matchupBadges`), barra de género (`gender`), distintivos de especie (`specialBadges`) e insignia de habilidad oculta (`abilityHidden`).

---

## 3. Arquitectura de Información y Decisiones Técnicas

### 3.1 Ubicación Equilibrada en las Pestañas de Detalle (*About* / *Stats* / *Moves*)

| Pestaña | Orden de Bloques (de arriba a abajo) | Rol cognitivo para el usuario |
|---|---|---|
| **About** | 1. **Identidad + Descripción + Medidas** (`PokemonAbout`: categoría `genus` + distintivo sutil Legendario/Singular/Bebé si aplica, texto Pokédex, tarjeta Altura/Peso)<br/>2. **Habilidades Interactivas** (`PokemonAbilities` — Track 2: chips tocables Normal vs Oculta → abre *Ability Detail Card*)<br/>3. **Crianza** (`PokemonBreeding` — Track 1: barra visual de género o *Sin género*, grupos huevo localizados / *No puede criar*, ciclos y pasos de eclosión)<br/>4. **Cadena Evolutiva** (`PokemonEvolution` — existente) | *¿Qué Pokémon es, cómo vive, qué habilidades posee y cómo cría/evoluciona?* |
| **Stats** | 1. **Estadísticas Base** (`PokemonStats` — existente)<br/>2. **Defensas de Tipo** (`PokemonTypeMatchups` — Track 1: movido aquí, `0 ms`, Debilidades `4×`/`2×`, Resistencias `¼×`/`½×`, Inmunidades `0×`, sin `1×`)<br/>3. **Entrenamiento** (`PokemonTraining` — Track 1: EVs otorgados, ratio de captura comprensible, Exp. base, Amistad base, Ritmo de crecimiento) | *¿Cómo combate, qué resiste y cómo se entrena/captura?* |
| **Moves** | Barra de filtros + filas enriquecidas + *Move Detail Card* (Ciclo 11 intacto) | *¿Qué ataques aprende?* |

### 3.2 Flujo de Datos Liviano y Presupuesto de Red

```mermaid
flowchart TD
    PokeRest["GET /pokemon/{id} + GET /pokemon-species/{speciesId} (ya existentes · detail-v7)<br/>Extrae: genus, specialKind, training, breeding, abilities[] (0 requests nuevos)"]
    StaticChart["Matriz estática 18x18 Gen VI-IX (0ms · 0 HTTP · 100% offline)<br/>usePokemonTypeMatchups -> superWeak / weak / resistant / superResistant / immune"]
    GqlAbility["1 POST GraphQL v1beta2 (ability-names-v1 · 24h · ~5 KB gzip)<br/>~367 habilidades localizadas (desactivado en Quick Preview)"]
    DetailUI["Tabs About y Stats (render inmediato · 0 bloqueos · 0 conflictos de gestos)"]
    TapAbility["Toque en chip de habilidad -> AbilityDetailModal (Track 2)<br/>Cabecera 0ms: nombre localizado + Normal/Oculta + botón cerrar"]
    LazyAbility["useAbilityDetail(slug, lang) · GET /ability/{slug} (ability-detail-v1 · 24h)<br/>Carga 100% diferida solo al tocar: flavorText reciente + debut + effectText coherente"]

    PokeRest --> DetailUI
    StaticChart --> DetailUI
    GqlAbility --> DetailUI
    DetailUI --> TapAbility
    TapAbility --> LazyAbility
```

### 3.3 Reglas de Ingeniería Clave y Casos de Borde

1. **Motor Estático de Defensas (`calculateStaticTypeMatchups`):**
   - Tabla inmutable `STATIC_TYPE_DEFENSE_CHART` con las relaciones defensivas oficiales Gen VI–IX para los 18 tipos canónicos (`normal` a `fairy`), incluyendo el ajuste Gen VI de Acero (sin resistencia a Fantasma/Siniestro) y Hada.
   - Combina hasta 2 tipos (o N tipos deduplicados) en `< 0.05 ms` retornando `TypeMatchupGroups`.
   - En `PokemonTypeMatchups`: se muestran **3 grupos** (`Debilidades` ordenando `4×` → `2×`, `Resistencias` ordenando `¼×` → `½×`, `Inmunidades` `0×`), se omiten `1×` y cualquier grupo vacío, y los multiplicadores extremos (`4×`, `¼×`, `0×`) destacan con píldora sólida de alto contraste y borde acentuado frente a los estándar (`2×`, `½×`).
2. **Normalización Robusta de Entrenamiento, Crianza y Especie:**
   - **EV Yield (`evYields`):** Extraído de `detailDto.stats` filtrando estrictamente `effort > 0` (ej. Venusaur `+2 At. Esp.`, `+1 Def. Esp.`; si no hay EVs > 0, muestra `—`). Reutiliza `pokemonDetail.stats.<statKey>` sin duplicar llaves.
   - **Ratio de Captura (`captureRate` + `captureRatePercent`):** Muestra `{{rate}} / 255 ({{percent}}%)` con `captureRatePercent = Math.round((rate / 255) * 1000) / 10` (ej. Pikachu `190 / 255 (74.5%)`, Mewtwo `3 / 255 (1.2%)`), comprensible de inmediato sin depender de fórmulas variables por Poké Ball o PS.
   - **Género (`gender_rate`):** `-1` → `isGenderless: true` (muestra insignia *Sin género*); `0..8` → `femalePercent = (rate / 8) * 100`, `malePercent = 100 - femalePercent`. Casos `100% ♂` (`rate === 0`) y `100% ♀` (`rate === 8`) llenan la barra al `100%` sin artefactos visuales de `0%`.
   - **Grupos Huevo y Eclosión (`egg_groups`, `hatch_counter`):** Los 15 slugs canónicos de PokéAPI (`monster`, `water1`, `bug`, `flying`, `ground`, `fairy`, `plant`, `humanshape`, `water3`, `mineral`, `indeterminate`, `water2`, `ditto`, `dragon`, `no-eggs`) y los 6 ritmos de crecimiento (`slow`, `medium`, `fast`, `medium-slow`, `slow-then-very-fast`, `fast-then-very-slow`) se traducen 100% en los 10 diccionarios JSON (**0 peticiones HTTP**). Cuando `egg_groups` contiene `'no-eggs'` o está vacío (`canBreed = false`, ej. Mewtwo, Mew, Pichu), se indica claramente *No puede criar* / *Desconocido* y se anulan `hatchCycles` / `hatchSteps` (`null` → `—`) para no mostrar pasos engañosos. Cuando `canBreed === true` y `hatch_counter` es finito `>= 0`, se calcula `hatchSteps = (hatchCycles + 1) * 255`.
   - **Identidad de Especie:** `genus` se resuelve desde `speciesDto.genera` siguiendo `getPokeApiLanguageChain(language)` (limpiando espacios), y `specialKind` sigue precedencia `is_mythical → 'mythical'`, `is_legendary → 'legendary'`, `is_baby → 'baby'`, o `null`.
3. **Coherencia Multi-Idioma y Carga Diferida de Habilidades (Track 2):**
   - `apiToPokemonAbilityDetail` selecciona el `flavor_text_entries` más reciente por mayor ID numérico de `version_group` siguiendo `getPokeApiLanguageChain(language)`.
   - `effectText` (desde `effect_entries`, priorizando `short_effect` sobre `effect`) aplica la **misma regla estricta del Ciclo 11**: se incluye **solo si existe entrada en los códigos del idioma activo** (o como respaldo último cuando `description` esté completamente vacía), evitando inyectar texto en inglés dentro de ES/FR/DE/IT/JA/KO/ZH/PT.
   - `PokemonQuickPreviewModal` pasa `{ includeMoveCatalog: false, includeAbilityNames: false } as const` para mantener **0 peticiones GraphQL** en la vista rápida.
4. **Convivencia de Gestos y Scroll (Android e iOS):**
   - Ningún componente nuevo introduce `<ScrollView horizontal>` ni `FlatList` vertical anidada dentro de `Animated.ScrollView` / `PokemonDetailTabs`, evitando conflictos por construcción con el parallax de 3 estados, el swipe entre pestañas y el carrusel hero del Ciclo 10.
   - `AbilityDetailModal` usa scrim `<Pressable>` **hermano externo** y `maxHeight: windowHeight * 0.78` con cabecera fija (botón cerrar siempre visible), idéntico a `MoveDetailModal`.

---

## 4. Tickets Atómicos Priorizados — Ciclo 12

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    subgraph T1["Track 1 — Defensas 0ms + Entrenamiento, Crianza e Identidad"]
        D1["B12-DATA-01<br/>(02-data — matriz 18x18 + DTOs/modelo + detail-v7)"]
        P1["B12-PLAT-01<br/>(04-platform — matchups, training, breeding, special en 10 langs)"]
        U1["B12-UI-01<br/>(03-ui — tokens + Matchups + About + Breeding + Training + Stats)"]
        Q1["B12-QA-01<br/>(05-qa — Gate Track 1 + verificacion 324 celdas en vivo)"]
        D1 --> U1
        P1 --> U1
        U1 --> Q1
    end

    subgraph T2["Track 2 — Habilidades Interactivas + Ability Detail Card"]
        D2["B12-DATA-02<br/>(02-data — GraphQL ability-names-v1 + useAbilityDetail diferido)"]
        P2["B12-PLAT-02<br/>(04-platform — pokemonDetail.abilities.* en 10 langs)"]
        U2["B12-UI-02<br/>(03-ui — PokemonAbilities + AbilityDetailCard + Modal + QuickPreview)"]
        Q2["B12-QA-02<br/>(05-qa — Gate Track 2 y Cierre Ciclo 12)"]
        D2 --> U2
        P2 --> U2
        U2 --> Q2
    end

    Q1 --> D2
    Q1 --> P2
```

*(Dentro de cada Track, los tickets de `02-data` y `04-platform` son 100% paralelizables.)*

---

## Track 1 — Defensas de Tipo Instantáneas + Perfil de Entrenamiento, Crianza e Identidad de Especie — ✅ COMPLETADO

> **Cierre de Track 1 (2026-12-19):** ✅ **COMPLETADO.** Los tickets `B12-PLAT-01` (`aed43ed`), `B12-DATA-01` (`d7184c9`) y `B12-UI-01` (`6eeb788`) fueron integrados, aprobados por el Gate QA `B12-QA-01` en [17_CYCLE12_DEFENSES_BREEDING_QA.md](../audit/17_CYCLE12_DEFENSES_BREEDING_QA.md) (`716bdae`: `npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas** desde `blueprint-11-complete`, **matriz defensiva `18×18` validada en vivo `324/324` celdas** + 5 duales contra los 18 endpoints `/api/v2/type/{name}` con **`0` llamadas HTTP a `/type/`** en runtime, 10 Pokémon de borde verificados en vivo en `detail-v7`, paridad **340/340 × 10 idiomas** con 6/6 llaves legacy eliminadas y `51/51` llaves nuevas consumidas, AST `61/61` `.tsx` en `178` archivos con `0` textos hardcodeados, reequilibrio *About*/*Stats*, todos los UI ≤ `156` LOC, **36/36 barrels `.ts` puros** y 100% comentarios EN/ES) y **validados manualmente por el usuario**.

### `B12-DATA-01` — [P0] Motor estático de defensas `18×18` (`0 ms`), perfil de Entrenamiento/Crianza/Especie y caché `detail-v7`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B12-PLAT-01`)
- **Archivos a modificar:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts`
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts`
  - `src/features/pokemon-detail/types/index.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`
  - `src/features/pokemon-detail/services/index.ts`
  - `src/features/pokemon-detail/hooks/usePokemonTypeMatchups.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
- **Especificación técnica:**
  1. En `pokemonDetail.dto.ts`:
     - Añadir `PokemonAbilitySlotDto` (`is_hidden`, `slot`, `ability: NamedApiResource`) y `base_experience?: number | null`, `abilities?: PokemonAbilitySlotDto[]` en `PokemonDetailDto`.
     - Añadir `PokemonSpeciesGenusDto` (`genus: string`, `language: NamedApiResource`) y los campos `genera`, `is_legendary`, `is_mythical`, `is_baby`, `capture_rate`, `base_happiness`, `growth_rate`, `gender_rate`, `egg_groups`, `hatch_counter` en `PokemonSpeciesDto`.
  2. En `pokemonDetail.types.ts` y `types/index.ts`:
     - Exportar `PokemonEvYieldItem`, `PokemonGrowthRateKey`, `PokemonEggGroupKey`, `PokemonSpeciesSpecialKind`, `PokemonTrainingProfile`, `PokemonBreedingProfile` y `PokemonAbilitySlot`.
     - Extender `PokemonDetail` con `genus: string`, `specialKind: PokemonSpeciesSpecialKind | null`, `training: PokemonTrainingProfile`, `breeding: PokemonBreedingProfile` y `abilities: readonly PokemonAbilitySlot[]`.
  3. En `pokemonDetail.adapter.ts` y `services/index.ts`:
     - Definir `STATIC_TYPE_DEFENSE_CHART` (tabla defensiva Gen VI–IX de los 18 tipos canónicos) y exportar `calculateStaticTypeMatchups(types: readonly PokemonTypeName[]): TypeMatchupGroups` (manteniendo `calculateTypeMatchups` exportado por retrocompatibilidad).
     - Exportar `resolveSpeciesGenus`, `resolveSpeciesSpecialKind`, `extractPokemonTrainingProfile`, `extractPokemonBreedingProfile` y `extractPokemonAbilities` (ordenando normales antes que oculta, luego `slot` ascendente, deduplicado por `slug`), e integrarlos en `apiToPokemonDetail`.
     - Aplicar estrictamente las reglas de casos de borde de la Sección 3.3 (`gender_rate === -1`, `canBreed = false` anulando `hatchCycles`/`hatchSteps`, EVs > 0, `captureRatePercent` redondeado a 1 decimal, valores nulos/no finitos saneados).
  4. En `usePokemonTypeMatchups.ts`:
     - Reemplazar `useQuery` de red por cálculo síncrono en `useMemo` usando `calculateStaticTypeMatchups(normalizedTypes)` (**0 peticiones HTTP**, `isLoading: false`, `isError: false`, `error: null`, `refetch` estable no-op), preservando intacto el contrato `UsePokemonTypeMatchupsReturn`.
  5. En `usePokemonDetail.ts`:
     - Elevar `DETAIL_QUERY_CACHE_SEGMENT` a **`'detail-v7'`** (único bump de caché para todo el Ciclo 12).
- **Criterios de aceptación:**
  - **0 peticiones HTTP a `/type/{name}`** y **0 peticiones extra** para entrenamiento/crianza/especie; `0` imports de RN/Expo, `0` `any`, `npx tsc --noEmit` limpio, barrels `.ts` puros y 100% comentarios EN/ES.

---

### `B12-PLAT-01` — [P0] Diccionario Track 1 (Matchups v2, Identidad, Entrenamiento y Crianza) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B12-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Actualizar con paridad estricta 100% en los **10 diccionarios JSON** (`0` cadenas vacías, placeholders idénticos, sin duplicar `pokedex.types.*` ni `pokemonDetail.stats.*`):
    1. `pokemonDetail.matchups`: conservar `title`, reemplazar las 6 llaves obsoletas (`superWeak`, `weak`, `normal`, `resistant`, `superResistant`, `immune`) por `weaknesses`, `resistances`, `immunities` y `multipliers.{x4, x2, xHalf, xQuarter, x0}` (`"4×"`, `"2×"`, `"½×"`, `"¼×"`, `"0×"`).
    2. `pokemonDetail.about.special`: `legendary`, `mythical`, `baby`.
    3. `pokemonDetail.training`: `title`, `evYield`, `evItem` (`"+{{value}} {{stat}}"`), `catchRate`, `catchRateFormat` (`"{{rate}} / 255 ({{percent}}%)"`), `baseExp`, `baseFriendship`, `growthRate`, y `growthRates.{slow, medium, fast, mediumSlow, slowThenVeryFast, fastThenVerySlow}` (los 6 ritmos canónicos de PokéAPI).
    4. `pokemonDetail.breeding`: `title`, `gender`, `genderless`, `maleRatio` (`"♂ {{percent}}%"`), `femaleRatio` (`"♀ {{percent}}%"`), `maleLabel`, `femaleLabel` *(para accesibilidad)*, `eggGroups`, `cannotBreed`, `hatchTime`, `hatchCyclesFormat` (`"{{cycles}} cycles (~{{steps}} steps)"` localizado y conciso), y `eggGroupNames.{monster, water1, bug, flying, ground, fairy, plant, humanshape, water3, mineral, indeterminate, water2, ditto, dragon, noEggs}` (los 15 grupos huevo oficiales).
- **Criterios de aceptación:**
  - Paridad estricta 100% entre los **10 diccionarios JSON** (`0` faltantes/sobrantes, `0` vacías, placeholders idénticos, etiquetas concisas aptas para pantallas estrechas), `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B12-UI-01` — [P0] Defensas de Tipo rediseñadas, Identidad de Especie y Tarjetas de Entrenamiento y Crianza
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B12-DATA-01`, `B12-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir `matchupBadges`, `gender`, `specialBadges` y `abilityHidden` en `ColorPalette`, `lightColors` y `darkColors`)*
  - `src/features/pokemon-detail/components/PokemonTypeMatchups.styles.ts` *(nuevo, privado, ≤ 115 LOC)*
  - `src/features/pokemon-detail/components/PokemonTypeMatchups.tsx` *(reescribir, privado, ≤ 155 LOC)*
  - `src/features/pokemon-detail/components/PokemonAbout.tsx` *(actualizar, privado, ≤ 140 LOC)*
  - `src/features/pokemon-detail/components/PokemonBreeding.styles.ts` *(nuevo, privado, ≤ 125 LOC)*
  - `src/features/pokemon-detail/components/PokemonBreeding.tsx` *(nuevo, privado, ≤ 155 LOC)*
  - `src/features/pokemon-detail/components/PokemonTraining.styles.ts` *(nuevo, privado, ≤ 115 LOC)*
  - `src/features/pokemon-detail/components/PokemonTraining.tsx` *(nuevo, privado, ≤ 155 LOC)*
  - `src/features/pokemon-detail/components/PokemonDetailTabContent.tsx` *(actualizar, privado, ≤ 145 LOC)*
- **Especificación técnica:**
  1. `PokemonTypeMatchups`: renderiza únicamente **Debilidades** (`4×` → `2×`), **Resistencias** (`¼×` → `½×`) e **Inmunidades** (`0×`), omitiendo `1×` y grupos vacíos. Cada chip muestra `TypeBadge` (`variant="icon"`, `size="sm"`) + nombre localizado del tipo + píldora de multiplicador, destacando visualmente `4×`, `¼×` y `0×` con tokens `colors.matchupBadges.*` y borde enfatizado.
  2. `PokemonAbout`: muestra opcionalmente una cabecera compacta con la categoría `genus` y, si `specialKind !== null`, una píldora sutil (`Legendary`/`Mythical`/`Baby` con `colors.specialBadges.*`) sobre la descripción y la tarjeta de Altura/Peso.
  3. `PokemonBreeding`: tarjeta escaneable con barra visual bipartita de género (`colors.gender.male`/`female`, manejando limpiamente `0%`/`100%` y *Sin género*), píldoras de grupos huevo localizados (o *No puede criar*) y ciclos/pasos de eclosión (`—` cuando `hatchCycles === null`).
  4. `PokemonTraining`: tarjeta compacta con EVs otorgados como píldoras (`+2 Vel.` reutilizando `pokemonDetail.stats.*`, o `—`), ratio de captura comprensible, Exp. base, Amistad base y ritmo de crecimiento localizado.
  5. `PokemonDetailTabContent`: ubica `PokemonAbout` → `PokemonBreeding` → `PokemonEvolution` en **About**, y `PokemonStats` → `PokemonTypeMatchups` → `PokemonTraining` en **Stats**.
  6. Mantener todos los nuevos componentes y `.styles.ts` estrictamente privados en los barrels `.ts`.
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` `<ScrollView horizontal>`, `0` imports de `../services` en `03-ui`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B12-QA-01` — [P0] Gate QA del Track 1 — Verificación de Matriz `18×18`, Entrenamiento, Crianza y Rendimiento
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B12-UI-01`
- **Entregable:** `docs/audit/17_CYCLE12_DEFENSES_BREEDING_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff` contra el cierre del Ciclo 11 (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **36/36 barrels `.ts` puros**, todos los UI ≤ 180 LOC, `0` peticiones a `/type/{name}` en `usePokemonTypeMatchups`, 100% comentarios EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y **100% llaves nuevas consumidas** (`0` huérfanas, confirmando eliminación limpia de las 6 llaves legacy de `matchups`).
  4. Suite Node + Smoke tests reales contra PokéAPI:
     - **Auditoría matemática `18 × 18 = 324` celdas:** comparar `calculateStaticTypeMatchups([type])` frente a los **18 endpoints vivos `GET /api/v2/type/{name}`** (`100%` coincidencia exacta) más combinaciones duales clave (`fire/flying`, `steel/fairy`, `ghost/normal`, `grass/poison`, `water/ground`).
     - Smoke test real `fetchPokemonDetail` contra casos de borde: `#25` Pikachu, `#6` Charizard, `#3` Venusaur (EVs multi-stat), `#150` Mewtwo (Legendario, sin género, `no-eggs`, `capture_rate: 3`), `#151` Mew (Singular), `#172` Pichu (Bebé, `no-eggs`), `#132` Ditto (sin género, `ditto`, `canBreed: true`), `#32` Nidoran♂ (`100% ♂`), `#113` Chansey (`100% ♀`) y `#10034` Mega Charizard X (forma alterna).
  5. Matriz manual en emulador Android/iOS: apertura instantánea (`0 ms`) de Defensas de Tipo en *Stats*, contraste visual `4×`/`¼×`/`0×`, actualización limpia desde *Evolution Chain*, casos especiales en *Breeding*/*Training*, convivencia parallax/swipe y verificación multi-idioma en pantallas estrechas.

---

## Track 2 — Habilidades Interactivas y Tarjeta Detallada de Habilidad (*Ability Detail Card*) — ✅ COMPLETADO

> **Cierre de Track 2 y Ciclo 12 (2026-12-19):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B12-PLAT-02` (`bdd0746`), `B12-DATA-02` (`5bf4940`) y `B12-UI-02` (`b7834e6`) fueron integrados, aprobados por el Gate QA final `B12-QA-02` en [18_CYCLE12_ABILITIES_QA.md](../audit/18_CYCLE12_ABILITIES_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas** en todo el Ciclo 12, **catálogo GraphQL `ability-names-v1` de `375/375` habilidades** verificado en 5 idiomas, carga 100% diferida de `useAbilityDetail` + Quick Preview con **0 consultas GraphQL**, **45/45 combinaciones REST PASS** sobre 9 habilidades × 5 idiomas con **0 filtraciones** de `effectText` en inglés, **paridad estricta 348/348 en los 10 idiomas** con `8/8` llaves nuevas consumidas y `0` duplicación de generaciones/comunes, AST `64/64` `.tsx` en `184` archivos con `0` textos hardcodeados, scrim `<Pressable>` hermano externo Android-safe, todos los UI ≤ `167` LOC, **36/36 barrels `.ts` puros** y 100% comentarios EN/ES) y **validados manualmente por el usuario** sin regresiones en Track 1 ni en los Ciclos 9–11.

### `B12-DATA-02` — [P0] Catálogo GraphQL `ability-names-v1`, Adaptador y Hook Diferido `useAbilityDetail`
- **Departamento dueño:** `02-data`
- **Dependencias:** `B12-DATA-01` (y cierre Track 1; paralelizable con `B12-PLAT-02`)
- **Archivos a crear/modificar:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts` *(añadir `AbilityLocalizedNameDto`, `AbilityGraphQlRowDto`, `AbilityNamesGraphQlResponseDto`, `AbilityEffectEntryDto`, `AbilityFlavorTextEntryDto`, `AbilityDetailDto`)*
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts` y `types/index.ts` *(exportar `PokemonAbilitySummary`, `PokemonAbilityDetail`)*
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts` y `services/index.ts` *(implementar `adaptGraphQlAbilityNamesToMap`, `resolveEnrichedPokemonAbilities`, `apiToPokemonAbilityDetail`)*
  - `src/features/pokemon-detail/services/pokemonDetail.service.ts` *(añadir `LOCALIZED_ABILITY_NAMES_GRAPHQL_QUERY`, `fetchLocalizedAbilityNamesMap`, `fetchAbilityDetailDto`, `fetchAbilityDetail`)*
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts` *(añadir `includeAbilityNames?: boolean` en `UsePokemonDetailOptions` default `true`, consulta paralela `ability-names-v1` 24h y exponer `enrichedAbilities` con `EMPTY_ENRICHED_ABILITIES`)*
  - `src/features/pokemon-detail/hooks/useAbilityDetail.ts` *(nuevo — hook fachada diferido `ability-detail-v1`, 24h `staleTime`)*
  - `src/features/pokemon-detail/hooks/index.ts` *(re-exportar `useAbilityDetail` y `UseAbilityDetailReturn`)*
- **Especificación técnica:**
  1. En `pokemonDetail.service.ts`:
     - Implementar `LOCALIZED_ABILITY_NAMES_GRAPHQL_QUERY` contra `https://graphql.pokeapi.co/v1beta2` *(verificar en vivo antes de commitear si la relación en `ability` es `abilitynames` o `ability_names`)* filtrando por `buildCaseTolerantGraphQlLanguages(languageChain)`, con fallback silencioso `{}` ante fallo de red.
     - Implementar `fetchAbilityDetailDto(slug)` (`GET /ability/${encodeURIComponent(normalizedSlug)}`) y `fetchAbilityDetail(slug, language)`.
  2. En `pokemonDetail.adapter.ts`:
     - `resolveEnrichedPokemonAbilities(slots, namesMap)` combina cada `PokemonAbilitySlot` con su nombre localizado (o `formatSlugToLabel(slot.slug)` si aún carga o está offline).
     - `apiToPokemonAbilityDetail(dto, preferredLanguage)` resuelve `name` desde `dto.names`, `generationNumber` desde `dto.generation.url`, `description` desde el `flavor_text_entries` con **mayor ID numérico de `version_group`** en `getPokeApiLanguageChain(language)` y `effectText` aplicando la regla estricta de idioma activo (sin inyectar inglés sobre otros idiomas cuando existe `description`).
  3. En `useAbilityDetail.ts`:
     - `enabled: normalizedSlug.length > 0`, `staleTime: MOVE_NAMES_STALE_TIME_MS` (24h), **0 peticiones HTTP** hasta que el usuario toca una habilidad.
- **Criterios de aceptación:**
  - **1 solo POST GraphQL** (~5 KB) por idioma para todas las habilidades (desactivable vía `includeAbilityNames: false`), **0 llamadas a `/ability/{slug}`** hasta tocar un chip, `0` imports de RN/Expo, `0` `any`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B12-PLAT-02` — [P0] Diccionario Track 2 (`pokemonDetail.abilities.*`) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B12-PLAT-01` (paralelizable con `B12-DATA-02`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir `pokemonDetail.abilities` en los **10 diccionarios JSON** con paridad estricta 100% (reutilizando `pokedex.generations.<n>.name`, `common.loading`, `common.retry` y `common.close` sin duplicarlos):
    - `title` (ej. `"Abilities"` / `"Habilidades"`), `normalBadge` (ej. `"Normal"` / `"Estándar"`), `hiddenBadge` (ej. `"Hidden"` / `"Oculta"`), `tapHint` (`"Tap to view ability details"`), `debutGeneration` (`"Debut"`), `effectTitle` (`"Effect"` / `"Efecto"`), `noDescription` (`"No description available for this ability."`), `loadError` (`"Could not load ability details."`).
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON**, `0` cadenas vacías, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B12-UI-02` — [P0] Habilidades Interactivas en *About*, *Ability Detail Card* modal y Quick Preview ligero
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B12-DATA-02`, `B12-PLAT-02`, `B12-UI-01`
- **Archivos a crear/modificar:**
  - `src/features/pokemon-detail/components/PokemonAbilities.styles.ts` *(nuevo, privado, ≤ 95 LOC)*
  - `src/features/pokemon-detail/components/PokemonAbilities.tsx` *(nuevo, privado, ≤ 135 LOC)*
  - `src/features/pokemon-detail/components/AbilityDetailCard.styles.ts` *(nuevo, privado, ≤ 130 LOC)*
  - `src/features/pokemon-detail/components/AbilityDetailCard.tsx` *(nuevo, privado, ≤ 160 LOC)*
  - `src/features/pokemon-detail/components/AbilityDetailModal.tsx` *(nuevo, privado, ≤ 90 LOC)*
  - `src/features/pokemon-detail/components/PokemonDetailContainer.tsx`, `PokemonDetailView.tsx`, `PokemonDetailTabContent.tsx` *(conectar `enrichedAbilities` hacia `PokemonAbilities` dentro de la pestaña About)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewModal.tsx` *(actualizar `QUICK_PREVIEW_DETAIL_OPTIONS` a `{ includeMoveCatalog: false, includeAbilityNames: false } as const`)*
- **Especificación técnica:**
  1. `PokemonAbilities`: renderiza cada habilidad como chip interactivo claro con nombre localizado, insignia diferenciada para **Habilidad Oculta** (`colors.abilityHidden`) e indicador sutil (`chevron-forward`) de que se puede tocar. Administra `selectedAbility` internamente, cierra automáticamente el modal si cambia `pokemonId` (`useEffect([pokemonId])`) y preserva intactos scroll y pestaña activa al cerrar.
  2. `AbilityDetailModal`: patrón Android-safe de `MoveDetailModal` (`<Modal transparent animationType="fade" statusBarTranslucent onRequestClose>`, scrim `<Pressable>` hermano externo, invoca `useAbilityDetail` solo cuando hay habilidad seleccionada).
  3. `AbilityDetailCard`: cabecera inmediata a **0 ms** (nombre localizado, píldora Normal vs Oculta y botón cerrar fijo), cuerpo `<ScrollView>` acotado (`maxHeight: Math.round(windowHeight * 0.78)`), `<LoadingState fullScreen={false} />` durante carga, `<EmptyState>` con botón *Reintentar* en error, descripción oficial localizada, fila compacta de generación de debut (`pokedex.generations.<n>.name`) y bloque de efecto detallado únicamente cuando `detail.effectText` exista para el idioma activo.
  4. Mantener todos los submódulos de habilidades estrictamente privados en `components/index.ts` y `pokemon-detail/index.ts`.
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, Quick Preview sin consultas GraphQL, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B12-QA-02` — [P0] Gate QA del Track 2 y Cierre del Ciclo 12
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B12-UI-02`
- **Entregable:** `docs/audit/18_CYCLE12_ABILITIES_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff` contra el cierre del Ciclo 11 (**0 dependencias npm nuevas** en ambos Tracks).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **36/36 barrels `.ts` puros**, todos los UI ≤ 180 LOC, `includeAbilityNames: false` en Quick Preview, `0` llamadas a `/ability/{slug}` antes de tocar, integridad Android de `AbilityDetailModal`, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y verificación de consumo real (**0 llaves huérfanas**).
  4. Suite Node + Smoke tests reales contra PokéAPI:
     - GraphQL `v1beta2` `fetchLocalizedAbilityNamesMap` en `es`, `en`, `pt`, `ja`, `zh-Hans` (verificando ~367 habilidades localizadas y respaldo limpio en `pt`).
     - REST `GET /api/v2/ability/{slug}` sobre habilidades representativas (`static`, `lightning-rod`, `overgrow`, `chlorophyll`, `pressure`, `intimidate`, `levitate`, `wonder-guard`, `protean`) × 5 idiomas (`es`, `en`, `pt`, `ja`, `zh-Hans`), confirmando `generationNumber`, `flavorText` reciente y `0` filtraciones de `effectText` en inglés sobre idiomas no-inglés con descripción oficial.
  5. Matriz manual en emulador Android/iOS: chips de habilidades normales vs oculta, apertura a `0 ms` + carga diferida + reintento en error, scroll interno Android sin cierre accidental por scrim, cierre por `X`/scrim/Back conservando scroll y pestaña, autocierre al navegar en *Evolution Chain*, y cero regresiones en Track 1, Quick Preview (Ciclo 9), Hero circular (Ciclo 10) y *Moves* + *Move Detail Card* (Ciclo 11).

---

## 5. Criterios de Cierre del Ciclo 12

El Ciclo 12 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Track 1 (`B12-DATA-01`, `B12-PLAT-01`, `B12-UI-01`) haya aprobado `B12-QA-01` (`docs/audit/17_CYCLE12_DEFENSES_BREEDING_QA.md`) con las `324/324` celdas defensivas verificadas contra PokéAPI.
2. Track 2 (`B12-DATA-02`, `B12-PLAT-02`, `B12-UI-02`) haya aprobado `B12-QA-02` (`docs/audit/18_CYCLE12_ABILITIES_QA.md`) con paridad 100% en los 10 idiomas y smoke tests reales en verde.
3. El usuario confirme la validación manual integral en emulador Android/iOS (Defensas de Tipo a `0 ms`, Entrenamiento y Crianza con casos especiales, Habilidades Interactivas + *Ability Detail Card* y cero regresiones).
