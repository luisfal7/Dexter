# 13 — Blueprint del Ciclo 13: Enciclopedia de Objetos, MTs y Bayas (`B13-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-19 (Tracks 1, 2 y 3 completados y validados manualmente)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) · [12_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/12_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 13:** Prefijo único **`B13-`** (`B13-DATA-XX`, `B13-PLAT-XX`, `B13-UI-XX`, `B13-QA-XX`)

---

## 1. Objetivo y Estrategia en 3 Tracks Ordenados

Incorporar en Dexter un nuevo feature independiente bajo arquitectura Feature-First —**`src/features/items/`** con ruta ligera **`app/items/index.tsx`** accesible desde el Home— que ofrezca una **Enciclopedia de Objetos, MTs/MOs y Bayas** rápida, filtrable y sin ruido, manteniendo **0 dependencias npm nuevas**, **0 impacto en el arranque del Home/Pokédex**, **0 peticiones N+1** y **paridad estricta en los 10 idiomas oficiales**.

### Justificación de Estructura en 3 Tracks
Se divide el Ciclo 13 en **3 Tracks ordenados con Gates QA independientes** por cuatro razones de ingeniería:
1. **Aislamiento de riesgo y compilación verde por rama:** El **Track 1** crea el nuevo feature `src/features/items/` (llevando Dexter de 7 a **8 features** y de 36 a **41 barrels `.ts` puros**), el acceso equilibrado en Home, la ruta `app/items/index.tsx` y el catálogo virtualizado a `60fps` con búsqueda y 8 categorías curadas. El **Track 2** incorpora el detalle bajo demanda de Objetos, MTs/MOs y Pokémon portadores salvajes. El **Track 3** cierra el ciclo entregando el perfil exclusivo de las bayas (cultivo, Don Natural y 5 sabores) junto con el enriquecimiento visual y de datos de MTs/MOs en el catálogo y cabecera de detalle (`items-catalog-v2`, nombre completo localizado del movimiento, búsqueda por ataque, disco coloreado por tipo y eliminación de badges duplicados) sin abrir un Track 4 adicional.
2. **Secuenciación libre de errores TS en `app/items/index.tsx`:** En Track 1, `B13-PLAT-01` (diccionarios) corre en paralelo con `B13-DATA-01`; luego `B13-UI-01` ensambla `src/features/items/index.ts`; y finalmente `B13-PLAT-02` (≤ 20 LOC) crea `app/items/index.tsx` importando el barrel ya existente, manteniendo `npx tsc --noEmit` con `0` errores en cada rama individual.
3. **Presupuesto estricto de LOC y 10 idiomas manejables:** Cada Track acota sus llaves i18n (`0` huérfanas en cada Gate) y mantiene todos los componentes UI cómodamente **≤ 180 LOC** dividiendo `ItemDetailCard`, `ItemDetailExtras` y `BerryProfileSection` por responsabilidad única.
4. **Validación incremental en emulador Android/iOS:** Permite verificar primero Home + fluidez de lista sobre ~2,000 objetos, después el modal de detalle de Objetos/MTs/portadores y por último el perfil visual de Bayas.

### Índice de Tracks del Ciclo 13

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Botón de ancho completo en Home + ruta `/items` + catálogo GraphQL `v1beta2` (1 POST + respaldo REST) + higiene de ruido + 8 categorías curadas (con sección **Bayas**) + búsqueda sin acentos + `FlatList` `O(1)` a `60fps` | **P0** | `B13-DATA-01`, `B13-PLAT-01`, `B13-UI-01`, `B13-PLAT-02`, `B13-QA-01` | ✅ **COMPLETADO** (`2026-12-19` · [19_CYCLE13_ITEMS_CATALOG_QA.md](../audit/19_CYCLE13_ITEMS_CATALOG_QA.md)) |
| **Track 2** | Detalle bajo demanda de Objeto y MT/MO (*Item Detail Card*): descripción localizada (`entry.text`), `effectText` estricto por idioma, 8 atributos, precio/*No a la venta*, movimiento enseñado en MTs/MOs, Pokémon portadores salvajes navegables y modal Android-safe conservando estado | **P0** | `B13-DATA-02`, `B13-PLAT-03`, `B13-UI-02`, `B13-QA-02` | ✅ **COMPLETADO** (`2026-12-19` · [20_CYCLE13_ITEM_DETAIL_QA.md](../audit/20_CYCLE13_ITEM_DETAIL_QA.md)) |
| **Track 3** | Perfil Enriquecido de Bayas (*Berry Profile*: cultivo, Don Natural con `TypeBadge` y 5 sabores sin ruido en ceros) **+** Enriquecimiento de MTs/MOs en catálogo y cabecera (`items-catalog-v2`, nombre completo del movimiento en 10 idiomas, búsqueda por ataque, disco coloreado por tipo y eliminación de badge `TM/HM` duplicado) | **P0** | `B13-DATA-03`, `B13-PLAT-04`, `B13-UI-03`, `B13-QA-03` | ✅ **COMPLETADO** (`2026-12-19` · [21_CYCLE13_BERRIES_PROFILE_QA.md](../audit/21_CYCLE13_BERRIES_PROFILE_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Diagnóstico Exacto)

Se auditaron `AGENTS.md`, `docs/STATUS.md`, `docs/architecture/{11,12}_BLUEPRINT.md`, `HomeView.tsx`, `HomeView.styles.ts`, `HomeContainer.tsx`, `CategoryCard.tsx`, `PokemonNewsSheet.tsx`, `app/{_layout,top-tier,favorites/index}.tsx`, `src/shared/api/{queryClient,spriteUrls,index}.ts`, `src/shared/theme/{colors,spacing,index}.ts`, `TopTierService`, `TopTierView.tsx`, `ScreenHeader.tsx`, `package.json`, `app.json` y `tsconfig.json`:

1. **Equilibrio espacial del Home (`HomeView.tsx:95-138`, `HomeView.styles.ts:49-115`, `PokemonNewsSheet.tsx:22`):**
   - El Home muestra 4 tarjetas `CategoryCard` (`height: 65`, `radii.lg`, motivo circular superior izquierdo y Pokéball sutil) en cuadrícula `2×2` (*Tipos* `#48D0B0`, *Generaciones* `#58ABF6`, *Favoritos* `#FC6C6D`, *TOP Tier* `#7C538C`), seguidas de *Política de Privacidad*, con `PokemonNewsSheet` anclado al `25%` inferior (`SHEET_SNAP_POINTS = ['25%', '90%']`).
   - Añadir una 5.ª tarjeta en media columna dejaría un hueco asimétrico. **Solución:** colocar **Objetos** como una **tarjeta destacada de ancho completo (`100%`)** directamente debajo del bloque `2×2` reutilizando `CategoryCard` sin inflar sus `189` LOC actuales, en tono **Ámbar Cálido (`#E89B3C`)** vía `colors.categories.items` (contraste nítido con texto blanco y perfectamente diferenciado de menta, azul, coral y púrpura), ajustando el margen inferior de `scrollContent` para despejar el News sheet en pantallas pequeñas.
2. **Infraestructura compartida lista para reutilizar (`src/shared/api/` y `src/shared/theme/`):**
   - `getItemSpriteUrl(itemName)` y `getSpriteUrl(id)` ya existen en `src/shared/api/spriteUrls.ts`.
   - `queryKeys` en `src/shared/api/queryClient.ts` solo necesita añadir `items: ['items'] as const`.
   - `getPokeApiLanguageChain` y `buildCaseTolerantGraphQlLanguages` hoy viven privados en `pokemon-detail/services/`; crear un helper puro compartido `src/shared/api/pokeApiHelpers.ts` (bajo jurisdicción de `02-data`, `0` imports RN/Expo) permite a `src/features/items/` soportar los 10 idiomas sin duplicación ni *deep imports* entre features.
   - `src/shared/theme/colors.ts` mantiene contrato estricto `ColorPalette` con paridad entre `lightColors` y `darkColors`; todos los tokens nuevos (`categories.items`, `itemCategories`, `berryFlavors`) se añadirán en ambos esquemas sin colores hardcodeados.
3. **Trampas reales de PokéAPI identificadas antes de codificar:**
   - **Trampa #1 (`flavor_text_entries` en `/api/v2/item/{slug}`):** A diferencia de Pokémon, Movimientos y Habilidades (que usan `flavor_text`), en Items la propiedad oficial de PokéAPI es **`text`** (`entry.text`). Documentarlo evita descripciones vacías silenciosas.
   - **Trampa #2 (Sprites de MTs y objetos modernos):** Algunos objetos Gen VIII–IX tienen `sprites.default: null` y las MTs comparten sprites por tipo (ej. `tm-electric.png` en lugar de `tm24.png`). Leer `itemsprites` en el catálogo GraphQL resuelve sprites reales de MTs y detecta `null` de antemano para pintar un respaldo vectorial sin disparar 404s, manteniendo `getItemSpriteUrl` + `onError` como red de seguridad.
   - **Trampa #3 (Ruido de ~2,100 registros en PokéAPI):** Categorías internas como `unused`, `data-cards` y `miracle-shooter` contienen entradas rotas sin sprite ni descripción. Filtrarlas en el adaptador y agrupar las categorías útiles en **8 bloques claros** hace la enciclopedia práctica y ágil.
   - **Trampa #4 (`berry.growth_time`):** PokéAPI devuelve horas **por etapa** (4 etapas en total), de modo que el tiempo total de maduración es `growth_time * 4` horas (ej. Baya Zreza: `3 h/etapa` = `12 h` totales).

---

## 3. Arquitectura Objetivo y Decisiones Técnicas

### 3.1 Árbol de Archivos del Nuevo Feature (`src/features/items/`) y Ruta

```text
app/items/index.tsx                                    # 04-platform (≤ 20 LOC · wrapper ligero)
src/shared/api/pokeApiHelpers.ts                       # 02-data (puro TS · cadena 10 idiomas + ID URL)
src/shared/api/queryClient.ts                          # 02-data (+ queryKeys.items)
src/shared/theme/colors.ts                             # 03-ui (+ categories.items, itemCategories, berryFlavors)
src/features/items/
├── index.ts                                           # 03-ui (barrel raíz .ts · solo components, hooks, types)
├── types/
│   ├── items.dto.ts                                   # 02-data (DTOs GraphQL y REST privados)
│   ├── items.types.ts                                 # 02-data (modelos de dominio camelCase)
│   └── index.ts                                       # 02-data (barrel .ts)
├── services/
│   ├── items.adapter.ts                               # 02-data (mapeo, taxonomía 8 buckets, búsqueda, TM, baya)
│   ├── items.service.ts                               # 02-data (GraphQL catalog + REST fallback + REST detail)
│   └── index.ts                                       # 02-data (barrel interno .ts)
├── hooks/
│   ├── useItemsCatalog.ts                             # 02-data (catálogo 24h + filtrado/búsqueda memoizado)
│   ├── useItemDetail.ts                               # 02-data (detalle 100% diferido bajo demanda 24h)
│   └── index.ts                                       # 02-data (barrel .ts)
└── components/
    ├── ItemsCatalogContainer.tsx                      # 03-ui (público · ≤ 115 LOC)
    ├── ItemsCatalogView.tsx / .styles.ts              # 03-ui (privados · ≤ 170 / ≤ 115 LOC · FlatList O(1))
    ├── ItemsCategoryBar.tsx / .styles.ts              # 03-ui (privados · ≤ 115 / ≤ 75 LOC)
    ├── ItemCatalogRow.tsx / .styles.ts                # 03-ui (privados · ≤ 135 / ≤ 105 LOC · React.memo)
    ├── ItemDetailModal.tsx                            # 03-ui (privado · ≤ 105 LOC · Android-safe)
    ├── ItemDetailCard.tsx / .styles.ts                # 03-ui (privados · ≤ 165 / ≤ 140 LOC)
    ├── ItemDetailExtras.tsx / .styles.ts              # 03-ui (privados · ≤ 155 / ≤ 115 LOC · TM + Held-by)
    ├── BerryProfileSection.tsx / .styles.ts           # 03-ui (privados · ≤ 165 / ≤ 125 LOC)
    └── index.ts                                       # 03-ui (barrel .ts · expone solo ItemsCatalogContainer)
```

*(Con estos 5 barrels nuevos, Dexter pasará de 36 a **41 barrels `.ts` puros**, manteniendo `0` `index.tsx` y `0` fugas de submódulos privados.)*

### 3.2 Flujo de Datos y Presupuesto de Red

```mermaid
flowchart TD
    Home["HomeView (0 llamadas de Items al arrancar)<br/>Tarjeta destacada ancho completo -> router.push('/items')"]
    GqlCat["1 POST GraphQL v1beta2 (items-catalog-v2 · 24h · persistido AsyncStorage)<br/>~2,050 objetos: id, slug, prices, category/pocket, itemnames, itemsprites, berries<br/>+ machines(version_group_id desc, limit 1) -> move(name, type, movenames)"]
    RestFb["Respaldo REST acotado (solo si falla GraphQL)<br/>GET /berry?limit=100 + GET /item?limit=200 (isPartial: true)"]
    CatalogUI["ItemsCatalogView (FlatList O(1) getItemLayout a 60fps)<br/>8 categorías curadas + búsqueda NFD sin acentos < 1 ms"]
    TapItem["Toque en fila -> ItemDetailModal (Track 2 y 3)<br/>Cabecera 0ms: sprite, nombre localizado, categoría y botón cerrar"]
    LazyRest["useItemDetail (item-detail-v2 · 24h · 0 HTTP hasta tocar)<br/>GET /item/{slug} + paralelo GET /berry/{berryId} (si baya)<br/>+ condicional GET /machine/{id} -> GET /move/{moveSlug} (si MT/MO)"]
    NavPoke["Toque en Pokémon portador -> cierra modal y navega a /pokemon/[id]"]

    Home --> GqlCat
    GqlCat -. fallo de red .-> RestFb
    GqlCat --> CatalogUI
    RestFb --> CatalogUI
    CatalogUI --> TapItem
    TapItem --> LazyRest
    LazyRest --> NavPoke
```

### 3.3 Taxonomía Curada (8 Categorías), Higiene de Ruido y Búsqueda

1. **Exclusión estricta de ruido interno:** Se descartan únicamente categorías rotas/internas (`unused`, `data-cards`, `miracle-shooter`) que carecen de utilidad jugable y suelen no tener sprites ni descripciones.
2. **Mapeo determinista a 8 categorías (`ItemCategoryFilter = 'all' | ItemCategoryBucket`):**
   - **`berries` (*Bayas*):** `berryId !== null` (las ~64 bayas canónicas con enlace a `/berry/{id}`).
   - **`pokeballs` (*Poké Balls*):** `pocket === 'pokeballs'` o categorías `standard-balls`, `special-balls`, `apricorn-balls`.
   - **`evolution` (*Evolución*):** categoría `evolution` (piedras y objetos evolutivos).
   - **`medicine` (*Medicina*):** `pocket === 'medicine'` o categorías `healing`, `status-cures`, `revival`, `pp-recovery`, `vitamins`, `nature-mints`.
   - **`machines` (*MT / MO*):** `pocket === 'machines'` o categoría `all-machines`.
   - **`heldBattle` (*Combate / Equipables*):** `pocket === 'battle'` o categorías `held-items`, `choice`, `bad-held-items`, `effort-training`, `training`, `type-enhancement`, `species-specific`, `plates`, `memories`, `jewels`, `z-crystals`, `mega-stones`, `stat-boosts`, `flutes`.
   - **`other` (*Otros*):** resto de categorías legítimas (objetos clave, fósiles, tesoros/loot, cuerdas/repelentes, cartas, teralitos, etc.) para que permanezcan encontrables sin saturar los filtros principales.
3. **Ordenamiento determinista:**
   - En `berries`: por `berryId` ascendente (`#1` a `#64`).
   - En `machines`: orden natural por prefijo (`TM` → `HM` → `TR`) y número entero (`TM01`, `TM02`, …, `TM100`, evitando `TM10` antes que `TM2`).
   - En el resto: por `id` ascendente; cuando hay consulta de búsqueda activa, ordena por relevancia (**coincidencia exacta → prefijo → inicio de palabra → subcadena**) y desempate por `id`.
4. **Búsqueda instantánea sin acentos (`< 1 ms`):** `normalizeSearchText` aplica `.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')` **una sola vez al adaptar el catálogo** (precomputando `searchNormalizedName` y `searchNormalizedSlug`), de modo que cada pulsación filtra `2,000+` registros en `< 1 ms` en los 10 idiomas (incluidos acentos ES/PT/FR/DE/IT y escritura CJK).
5. **Coherencia multi-idioma estricta (Track 2 y 3):**
   - En `apiToItemDetail`, `description` se extrae de `dto.flavor_text_entries` leyendo **`entry.text`** del **mayor ID numérico de `version_group`** según `getPokeApiLanguageChain(language)`.
   - `effectText` (desde `dto.effect_entries`, priorizando `short_effect` sobre `effect`) sigue la regla certificada en Ciclos 11–12: solo se incluye si existe entrada en los códigos del idioma activo (o como último respaldo si `description` está vacía), garantizando **0 filtraciones de inglés** sobre idiomas no-inglés con descripción oficial.
   - Los 8 atributos canónicos de PokéAPI (`countable`, `consumable`, `usable-overworld`, `usable-in-battle`, `holdable`, `holdable-passive`, `holdable-active`, `underground`), las 5 firmezas de bayas (`very-soft`, `soft`, `hard`, `very-hard`, `super-hard`) y los 5 sabores (`spicy`, `dry`, `sweet`, `bitter`, `sour`) se traducen al 100% en los 10 JSON (**0 llamadas HTTP extra**).

---

## 4. Tickets Atómicos Priorizados — Ciclo 13

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    subgraph T1["Track 1 — Home, Ruta /items y Catálogo 60fps"]
        D1["B13-DATA-01<br/>(02-data — shared helpers + GraphQL catalog + REST fallback)"]
        P1["B13-PLAT-01<br/>(04-platform — llaves Track 1 en 10 idiomas)"]
        U1["B13-UI-01<br/>(03-ui — tokens + botón Home + Catálogo FlatList + barrel raíz)"]
        P2["B13-PLAT-02<br/>(04-platform — app/items/index.tsx <= 20 LOC)"]
        Q1["B13-QA-01<br/>(05-qa — Gate Track 1)"]
        D1 --> U1
        P1 --> U1
        U1 --> P2
        P2 --> Q1
    end

    subgraph T2["Track 2 — Detalle de Objeto, MT/MO y Portadores"]
        D2["B13-DATA-02<br/>(02-data — useItemDetail diferido + TM/MO + held_by)"]
        P3["B13-PLAT-03<br/>(04-platform — llaves detail y 8 attributes en 10 idiomas)"]
        U2["B13-UI-02<br/>(03-ui — ItemDetailModal + Card + Extras navegables)"]
        Q2["B13-QA-02<br/>(05-qa — Gate Track 2)"]
        D2 --> U2
        P3 --> U2
        U2 --> Q2
    end

    subgraph T3["Track 3 — Perfil de Bayas + Enriquecimiento MTs/MOs"]
        D3["B13-DATA-03<br/>(02-data — paralelo /berry/{id} + item-detail-v2 + items-catalog-v2 MTs)"]
        P4["B13-PLAT-04<br/>(04-platform — llaves berry, 5 firmezas y 5 sabores en 10 idiomas)"]
        U3["B13-UI-03<br/>(03-ui — BerryProfileSection + filas/cabecera MT coloreadas sin duplicado)"]
        Q3["B13-QA-03<br/>(05-qa — Gate Track 3 y Cierre Ciclo 13)"]
        D3 --> U3
        P4 --> U3
        U3 --> Q3
    end

    Q1 --> D2
    Q1 --> P3
    Q2 --> D3
    Q2 --> P4
```

*(Dentro de cada Track, los tickets de `02-data` y `04-platform` de diccionarios son 100% paralelizables.)*

---

## Track 1 — Acceso desde Home, Ruta `/items` y Catálogo de Objetos, MTs y Bayas — ✅ COMPLETADO

> **Cierre de Track 1 (2026-12-19):** ✅ **COMPLETADO.** Los tickets `B13-PLAT-01` (`adc053c`), `B13-DATA-01` (`d2d4bde`), `B13-UI-01` (`755080c`) y `B13-PLAT-02` (`8f57021`) fueron integrados y aprobados por el Gate QA `B13-QA-01` en [19_CYCLE13_ITEMS_CATALOG_QA.md](../audit/19_CYCLE13_ITEMS_CATALOG_QA.md) (`4d2d807`: `npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas** desde `blueprint-12-complete`, **41/41 barrels `.ts` puros**, `app/items/index.tsx` de `17` LOC, paridad **371/371 × 10 idiomas** con `23/23` llaves consumidas, **2,050** objetos útiles en 5 idiomas con **68** bayas y `0` ruido, búsqueda NFD en `0.09–0.26 ms`, respaldo REST verificado, máximo UI `165` LOC y 100% EN/ES).

### `B13-DATA-01` — [P0] Helpers compartidos de PokéAPI, catálogo único GraphQL (`items-catalog-v1`), respaldo REST y `useItemsCatalog`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B13-PLAT-01`)
- **Archivos a crear/modificar:**
  - `src/shared/api/pokeApiHelpers.ts` *(nuevo — `getPokeApiLanguageChain`, `buildCaseTolerantGraphQlLanguages`, `extractPokeApiResourceId`, `sanitizePokeApiText`, `normalizeSearchText`)*
  - `src/shared/api/queryClient.ts` *(añadir `items: ['items'] as const` en `queryKeys`)*
  - `src/shared/api/index.ts` *(re-exportar helpers de `pokeApiHelpers.ts`)*
  - `src/features/items/types/items.dto.ts`, `items.types.ts`, `index.ts` *(nuevos)*
  - `src/features/items/services/items.adapter.ts`, `items.service.ts`, `index.ts` *(nuevos)*
  - `src/features/items/hooks/useItemsCatalog.ts`, `index.ts` *(nuevos)*
- **Especificación técnica:**
  1. En `items.types.ts`: exportar `ItemCategoryBucket` (`'berries' | 'pokeballs' | 'heldBattle' | 'evolution' | 'medicine' | 'machines' | 'other'`), `ItemCategoryFilter = 'all' | ItemCategoryBucket`, `ItemCatalogEntry` (`id`, `slug`, `name`, `categoryBucket`, `rawCategory`, `cost`, `spriteUrl: string | null`, `isBerry`, `berryId: number | null`, `berrySlug: string | null`, `isMachine`, `searchNormalizedName`, `searchNormalizedSlug`), `ItemsCatalogResult` (`items`, `totalCount`, `isPartial`, `source: 'graphql' | 'rest-fallback'`).
  2. En `items.service.ts`:
     - Implementar `ITEMS_CATALOG_GRAPHQL_QUERY` contra `https://graphql.pokeapi.co/v1beta2` *(verificar en vivo antes de commitear los nombres exactos de relaciones en `item`: `itemnames`, `itemcategory`, `itempocket`, `itemsprites` y `berries` / `berry`, así como la estructura del campo `sprites`)* trayendo los ~2,000+ registros en **1 solo POST por idioma**.
     - Implementar respaldo automático REST `fetchItemsCatalogFallbackViaRest()` (`GET /berry?limit=100` + `GET /item?limit=200&offset=0`, `isPartial: true`) si GraphQL falla o devuelve errores.
  3. En `items.adapter.ts`:
     - Excluir categorías internas de ruido (`unused`, `data-cards`, `miracle-shooter`), clasificar en los 7 buckets curados, extraer `spriteUrl` válida (sin URLs vacías ni rotas), precomputar `searchNormalizedName`/`searchNormalizedSlug`, aplicar orden determinista (`berryId` asc en `berries`, orden natural `TM`/`HM`/`TR` en `machines`, `id` asc en el resto) y exportar `filterAndSearchItems(items, category, query)` y `countItemsByCategory(items)`.
  4. En `useItemsCatalog.ts`:
     - `queryKey: [...queryKeys.items, 'items-catalog-v1', normalizedLanguage]`, `staleTime: 24h`, invocado **únicamente al montar la pantalla `/items`** (**0 llamadas en Home/Pokédex**).
     - Exponer `items` filtrados, `totalCatalogCount`, `categoryCounts`, `isPartial`, `isLoading`, `isRefetching`, `isError`, `error` y `refetch`.
- **Criterios de aceptación:**
  - **1 solo POST GraphQL** por idioma (~2,000+ objetos + ~64 bayas detectadas con `berryId`), respaldo REST funcional, filtrado en `< 1 ms` tolerante a acentos/mayúsculas, **0 imports RN/Expo**, **0 `any`**, `npx tsc --noEmit` limpio, barrels `.ts` puros (sin crear `src/features/items/index.ts`) y 100% comentarios EN/ES.

---

### `B13-PLAT-01` — [P0] Diccionario Track 1 (Home, pantalla y categorías de Objetos y Bayas) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B13-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir con paridad estricta 100% en los **10 diccionarios JSON** (`0` cadenas vacías, placeholders idénticos, etiquetas concisas para chips móviles):
    - `screens.items` (ej. `"Items & Berries"` / `"Objetos y Bayas"`).
    - `home.categories.items` (ej. `"Items & Berries"` / `"Objetos y Bayas"`).
    - `items`: `title`, `searchPlaceholder`, `searchClear`, `resultsCount` (`"{{count}} items"`), `emptyFiltered`, `emptyCatalog`, `resetFilters`, `loadError`, `partialNotice` (`"Showing {{loaded}} of {{total}} items. Pull down to retry."`), `priceFormat` (`"₽ {{cost}}"`), `notForSale`, `berryTag`, `machineTag`, y `categories.{all, berries, pokeballs, heldBattle, evolution, medicine, machines, other}`.
- **Criterios de aceptación:**
  - Paridad estricta 100% entre los **10 diccionarios JSON**, `0` vacías, placeholders idénticos, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B13-UI-01` — [P0] Botón equilibrado en Home, tokens de tema, Catálogo virtualizado `60fps` y barrel raíz `src/features/items/index.ts`
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B13-DATA-01`, `B13-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir `categories.items`, `itemCategories: Record<ItemCategoryBucket, string>` y `berryFlavors: { spicy, dry, sweet, bitter, sour }` en `ColorPalette`, `lightColors` y `darkColors`)*
  - `src/features/home/components/HomeContainer.tsx`, `HomeView.tsx`, `HomeView.styles.ts` *(añadir `onOpenItems` → `router.push('/items')`, tarjeta `CategoryCard` destacada de ancho completo bajo la cuadrícula `2×2` con color `colors.categories.items` e ícono `bag-handle`, y holgura inferior adecuada para `PokemonNewsSheet`)*
  - `src/features/items/components/ItemsCategoryBar.tsx`, `ItemsCategoryBar.styles.ts` *(nuevos, privados, ≤ 115 / ≤ 75 LOC)*
  - `src/features/items/components/ItemCatalogRow.tsx`, `ItemCatalogRow.styles.ts` *(nuevos, privados, ≤ 135 / ≤ 105 LOC — `React.memo`, altura fija `ITEM_ROW_STRIDE`, `expo-image` con `recyclingKey` + respaldo vectorial limpio si `spriteUrl === null` o falla la carga, nombre localizado, badge de categoría y dato rápido de precio / etiqueta Baya o MT)*
  - `src/features/items/components/ItemsCatalogView.tsx`, `ItemsCatalogView.styles.ts` *(nuevos, privados, ≤ 170 / ≤ 115 LOC — `ScreenHeader`, barra de búsqueda con botón limpiar, `ItemsCategoryBar` horizontal, contador de resultados, `FlatList` con `getItemLayout` `O(1)`, pull-to-refresh y `EmptyState` con acción para limpiar búsqueda/filtros)*
  - `src/features/items/components/ItemsCatalogContainer.tsx` *(nuevo, público, ≤ 115 LOC)*
  - `src/features/items/components/index.ts` *(nuevo barrel `.ts`, expone únicamente `ItemsCatalogContainer` y `ItemsCatalogContainerProps`)*
  - `src/features/items/index.ts` *(nuevo barrel raíz `.ts`, re-exporta solo `./components`, `./hooks`, `./types`)*
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `expo-image` exclusivo con respaldo visual ante sprites nulos/rotos, `0` imports `../services` en `03-ui`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B13-PLAT-02` — [P0] Ruta ligera `app/items/index.tsx`
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B13-UI-01`
- **Archivos a crear:**
  - `app/items/index.tsx` *(≤ 20 LOC — importa únicamente `ItemsCatalogContainer` desde `@/features/items`, `Stack.Screen` con `title: t('screens.items'), headerShown: false`, sin `StyleSheet` ni lógica de negocio)*
- **Criterios de aceptación:**
  - Ruta ≤ 20 LOC, `0` imports profundos, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y 100% comentarios EN/ES.

---

### `B13-QA-01` — [P0] Gate QA del Track 1 — Home, Catálogo GraphQL, Búsqueda y `FlatList` `60fps`
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B13-PLAT-02`
- **Entregable:** `docs/audit/19_CYCLE13_ITEMS_CATALOG_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff` contra el cierre del Ciclo 12 (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **41/41 barrels `.ts` puros**, todos los UI ≤ 180 LOC, `0` llamadas de `useItemsCatalog` desde Home/Pokédex, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y **100% llaves nuevas consumidas** (`0` huérfanas).
  4. Suite Node + Smoke tests reales PokéAPI:
     - GraphQL `v1beta2` `fetchItemsCatalogViaGraphQl` en `es`, `en`, `pt`, `ja`, `zh-Hans`: verificar `~2,000+` objetos útiles (sin `unused`/`data-cards`/`miracle-shooter`), **64 bayas** exactas en categoría `berries`, `pokeballs`, `evolution`, `medicine`, `machines` (orden natural `TM01` < `TM02` < `TM10`), `heldBattle` y `other`.
     - Búsqueda insensible a mayúsculas/acentos (`"pocion"` → `"Poción"`, `"poke ball"` → `"Poké Ball"`, `"baya aranja"` → `"Baya Aranja"`, `"モンスターボール"`).
     - Respaldo REST offline/simulado en Node verificando `isPartial: true` y 64 bayas cargadas.
  5. Matriz manual en emulador Android/iOS: equilibrio visual del Home con el botón ancho de **Objetos** sobre el News sheet en pantalla estándar y pequeña, apertura de `/items`, filtrado por las 8 categorías, búsqueda instantánea combinada, scroll fluido `60fps`, sprites con fallback limpio y cero regresiones.

---

## Track 2 — Detalle Bajo Demanda de Objeto, MT/MO y Pokémon Portadores Salvajes — ✅ COMPLETADO

> **Cierre de Track 2 (2026-12-19):** ✅ **COMPLETADO.** Los tickets `B13-PLAT-03` (`89aa88c`), `B13-DATA-02` (`fefcd9e`) y `B13-UI-02` (`1b8afb1`) fueron integrados y aprobados por el Gate QA `B13-QA-02` en [20_CYCLE13_ITEM_DETAIL_QA.md](../audit/20_CYCLE13_ITEM_DETAIL_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **0 dependencias npm nuevas**, carga 100% diferida `item-detail-v1`, paridad **389/389 × 10 idiomas** con `18/18` llaves nuevas consumidas y `0` huérfanas, `35/35` combinaciones reales REST PASS con `0` filtraciones de `effectText` en inglés y `0` placeholders `"N/A"`, soporte dual `cost`/`prices[]`, modal Android-safe conservando estado de lista, **41/41 barrels `.ts` puros**, máximo UI `165` LOC y 100% EN/ES).

### `B13-DATA-02` — [P0] DTOs/Adaptador de detalle de Objeto/MT (`apiToItemDetail`) y hook diferido `useItemDetail`
- **Departamento dueño:** `02-data`
- **Dependencias:** `B13-DATA-01` (y cierre Track 1; paralelizable con `B13-PLAT-03`)
- **Archivos a crear/modificar:**
  - `src/features/items/types/items.dto.ts` *(añadir `ItemFlavorTextEntryDto` usando **`text`**, `ItemEffectEntryDto`, `ItemHeldByPokemonDto`, `ItemMachineRefDto`, `ItemDetailDto`, `MachineDetailDto`, `MoveDetailSummaryDto`)*
  - `src/features/items/types/items.types.ts` y `types/index.ts` *(exportar `ItemAttributeKey`, `ItemMachineInfo`, `ItemHeldByPokemon`, `ItemDetail`)*
  - `src/features/items/services/items.adapter.ts` y `services/index.ts` *(implementar `apiToItemDetail`)*
  - `src/features/items/services/items.service.ts` *(implementar `fetchItemDetailDto`, `fetchLatestMachineMoveInfo`, `fetchItemDetail`)*
  - `src/features/items/hooks/useItemDetail.ts` *(nuevo — hook diferido `item-detail-v1`, 24h `staleTime`, `enabled: normalizedSlug.length > 0`)*
  - `src/features/items/hooks/index.ts` *(re-exportar `useItemDetail` y `UseItemDetailReturn`)*
- **Especificación técnica:**
  1. `apiToItemDetail(dto, language, machineInfo?)`:
     - Resuelve `name` desde `dto.names` vía `getPokeApiLanguageChain(language)`.
     - Resuelve `description` desde `dto.flavor_text_entries` leyendo **`entry.text`** del **mayor ID numérico de `version_group`** en `getPokeApiLanguageChain(language)`.
     - Resuelve `effectText` desde `dto.effect_entries` estrictamente en códigos del idioma activo cuando `description.length > 0` (sin mezclar inglés sobre otros idiomas; respaldo último solo si `description` está vacía).
     - Normaliza los 8 `attributes` canónicos (`ItemAttributeKey[]`), `cost` (`number`, `0` = no a la venta), `spriteUrl` (`dto.sprites?.default ?? null`), `machineInfo: ItemMachineInfo | null` (nombre localizado del movimiento enseñado, `type: PokemonTypeName | null`, `damageClass`, `power`, `accuracy`, `pp`) y `heldByPokemon: readonly ItemHeldByPokemon[]` (deduplicado por `pokemonId`, `maxRarity`, `spriteUrl: getSpriteUrl(id)`, ordenado por `maxRarity` desc y `id` asc).
  2. En `fetchItemDetail`: para MTs/MOs (`dto.machines.length > 0`), selecciona el `version_group` más reciente y consulta `GET /machine/{id}` → `GET /move/{moveSlug}` con `.catch(() => undefined)` defensivo para nunca fallar el detalle del objeto si falla la máquina.
  3. `useItemDetail(itemSlug, language)`: **0 peticiones HTTP** mientras no haya objeto seleccionado.
- **Criterios de aceptación:**
  - Carga 100% diferida bajo demanda (`0` llamadas al entrar al catálogo), coherencia multi-idioma estricta en `flavor_text_entries[].text` y `effect_entries`, `0` imports RN/Expo, `0` `any`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B13-PLAT-03` — [P0] Diccionario Track 2 (Detalle de Objeto, MTs y 8 Atributos) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B13-PLAT-01` (paralelizable con `B13-DATA-02`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir bajo `items` en los **10 diccionarios JSON** (reutilizando `pokedex.types.*`, `pokemonDetail.moves.categories.*`, `pokemonDetail.moves.metrics.*`, `common.loading`, `common.retry`, `common.close` sin duplicar):
    - `items.detail`: `price`, `attributesTitle`, `effectTitle`, `tmSectionTitle`, `teachesMove`, `heldByTitle`, `heldByRarity` (`"{{rarity}}%"`), `heldByTapHint`, `noDescription`, `loadError`.
    - `items.attributes`: `countable`, `consumable`, `usableOverworld`, `usableInBattle`, `holdable`, `holdablePassive`, `holdableActive`, `underground` (los 8 atributos canónicos).
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON**, `0` vacías, placeholders idénticos, `0` duplicación, `npx tsc --noEmit` limpio y **0 dependencias npm nuevas**.

---

### `B13-UI-02` — [P0] *Item Detail Card* modal Android-safe, bloque MT/MO y Pokémon portadores navegables
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B13-DATA-02`, `B13-PLAT-03`, `B13-UI-01`
- **Archivos a crear/modificar:**
  - `src/features/items/components/ItemDetailExtras.tsx`, `ItemDetailExtras.styles.ts` *(nuevos, privados, ≤ 155 / ≤ 115 LOC — renderiza bloque condicional de MT/MO con `TypeBadge` + categoría + `PWR`/`ACC`/`PP`, y bloque condicional de Pokémon portadores salvajes con `expo-image`, rareza `%` y toque navegable a `/pokemon/[id]`)*
  - `src/features/items/components/ItemDetailCard.tsx`, `ItemDetailCard.styles.ts` *(nuevos, privados, ≤ 165 / ≤ 140 LOC — cabecera temática a `0 ms` con sprite/fallback, nombre localizado, categoría y botón cerrar fijo; cuerpo `<ScrollView>` acotado `maxHeight: windowHeight * 0.84` con carga, error+reintento, precio/*No a la venta*, descripción oficial, efecto condicional, chips de atributos y `ItemDetailExtras`)*
  - `src/features/items/components/ItemDetailModal.tsx` *(nuevo, privado, ≤ 105 LOC — `<Modal transparent animationType="fade" statusBarTranslucent onRequestClose>`, scrim `<Pressable>` hermano externo para Android, conecta `useItemDetail`)*
  - `src/features/items/components/ItemsCatalogContainer.tsx` y `ItemsCatalogView.tsx` *(gestionar `selectedItem`, abrir `ItemDetailModal` al tocar fila, navegar a `/pokemon/[id]` al tocar un Pokémon portador cerrando el modal, y conservar intactos búsqueda, categoría y posición de scroll al cerrar)*
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, submódulos privados en barrels `.ts` puros, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B13-QA-02` — [P0] Gate QA del Track 2 — Detalle de Objeto, MTs/MOs y Portadores Salvajes
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B13-UI-02`
- **Entregable:** `docs/audit/20_CYCLE13_ITEM_DETAIL_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff` (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global, **41/41 barrels `.ts` puros**, todos los UI ≤ 180 LOC, `0` llamadas a `/item/{slug}` antes de tocar, integridad scrim Android-safe, 100% EN/ES y paridad estricta 10 idiomas (`0` huérfanas).
  3. Suite Node + Smoke tests reales contra PokéAPI (`5` idiomas: `es`, `en`, `pt`, `ja`, `zh-Hans`):
     - `master-ball` (`cost: 0` → no a la venta, sin portadores salvajes).
     - `potion` (`cost: 200`, `consumable`/`usable-in-battle`/`usable-overworld`).
     - `leftovers` (`holdable-passive`, portadores salvajes como Snorlax/Munchlax).
     - `light-ball` (portador salvaje Pikachu con rareza `%`).
     - `fire-stone` (evolución).
     - `tm24` o `tm01` (MT con resolución de movimiento localizado + tipo + categoría + stats).
     - Verificar `0` filtraciones de `effectText` en inglés sobre idiomas no-inglés cuando existe `flavor_text_entries[].text`.
  4. Matriz manual en emulador Android/iOS: cabecera a `0 ms`, carga/reintento, scroll interno Android sin cierre accidental por scrim, cierre conservando búsqueda/categoría/scroll exactos y navegación desde Pokémon portador hacia `/pokemon/[id]`.

---

## Track 3 — Perfil Enriquecido de Bayas (*Berry Profile*), Enriquecimiento de MTs/MOs y Cierre del Ciclo 13 — ✅ COMPLETADO

> **Cierre de Track 3 y Ciclo 13 (2026-12-19):** ✅ **COMPLETADO Y ARCHIVADO.** Los commits `2712aaf` (`01-architect`), `f202442` (`B13-PLAT-04`), `cf498f5` (`B13-DATA-03`) y `2baf271` (`B13-UI-03`) fueron integrados y aprobados por el Gate QA final `B13-QA-03` en [21_CYCLE13_BERRIES_PROFILE_QA.md](../audit/21_CYCLE13_BERRIES_PROFILE_QA.md) (`c2a433e`):
> - **Perfil de Bayas (`item-detail-v2`):** Hidratación paralela `/berry/{id}` con **`0` llamadas a `/berry/` en objetos normales**, captura defensiva verificada, `6/6` bayas reales validadas en vivo (`cheri`, `oran`, `sitrus`, `lum`, `liechi`, `enigma`) más el caso borde de `0` sabores activos (`noActiveFlavors`) en `BerryProfileSection` (`152` LOC).
> - **Enriquecimiento de MTs/MOs (`items-catalog-v2`):** `338/338` MTs/MOs enriquecidas en un único POST GraphQL con nombre localizado `código · movimiento` en 5 idiomas, **coherencia `100%` lista ↔ detalle** (`tm00`/`tm01`/`tm24`/`hm01`/`tr00`), búsqueda instantánea por movimiento en **`0.15–0.30 ms`**, **`22/22` discos coloreados CDN en HTTP `200 OK`** (`18` `tm-*` + `4` `hm-*`, `0` 404s) y eliminación del badge `TM/HM` duplicado en `ItemCatalogRow` (`141` LOC) mostrando `TypeBadge` mientras se mantiene activa `items.machineTag`.
> - **Calidad integral certificada:** `npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, **paridad estricta `413/413` en los 10 idiomas** (`24/24` llaves `items.berry.*` + `items.machineTag` consumidas, `0` huérfanas), **41/41 barrels `.ts` puros**, máximo UI `166` LOC ≤ 180 en `211` archivos (`73` `.tsx`), **0 dependencias npm nuevas** en todo el Ciclo 13, `100%` comentarios EN/ES y **validación manual confirmada por el usuario sin regresiones** en Home, Pokédex, Quick Preview (Ciclo 9) ni Detalle (Ciclos 10–12).

### `B13-DATA-03` — [P0] Carga paralela `/berry/{berryId}` (`item-detail-v2`) + Enriquecimiento de MTs/MOs en catálogo único (`items-catalog-v2`)
- **Departamento dueño:** `02-data`
- **Dependencias:** `B13-DATA-02` (y cierre Track 2; paralelizable con `B13-PLAT-04`)
- **Archivos a modificar:**
  - `src/features/items/types/items.dto.ts` *(añadir `BerryFlavorMapDto`, `BerryDetailDto`, y `ItemGraphQlMachineRefDto` en `ItemGraphQlRowDto`)*
  - `src/features/items/types/items.types.ts` y `types/index.ts` *(exportar `BerryFirmnessKey`, `BerryFlavorKey`, `BerryFlavorItem`, `BerryProfile`; añadir `berryProfile: BerryProfile | null` en `ItemDetail`; añadir `machineMoveSlug: string | null`, `machineMoveName: string | null` y `machineMoveType: PokemonTypeName | null` en `ItemCatalogEntry`)*
  - `src/features/items/services/items.adapter.ts` y `services/index.ts` *(implementar `apiToBerryProfile`, `formatMachineDisplayName` y `resolveMachineDiskSpriteUrl`; actualizar `adaptGraphQlItemsCatalog`, `adaptRestFallbackItemsCatalog` y `apiToItemDetail`)*
  - `src/features/items/services/items.service.ts` *(ampliar `ITEMS_CATALOG_GRAPHQL_QUERY` en el mismo único POST y añadir carga paralela `GET /berry/${berryId}` en `fetchItemDetail`)*
  - `src/features/items/hooks/useItemsCatalog.ts` *(elevar caché de catálogo de `items-catalog-v1` a **`items-catalog-v2`**)*
  - `src/features/items/hooks/useItemDetail.ts` *(aceptar `berryId?: number | null`, elevar caché de `item-detail-v1` a **`item-detail-v2`** — `0` llamadas a `/berry/` en objetos no-baya)*
- **Especificación técnica:**
  1. **Perfil de Bayas (`BerryProfile`):**
     - `apiToBerryProfile(dto)` normaliza `growthTimeHoursPerStage`, `totalGrowthHours = growth_time * 4`, `maxHarvest`, `firmness` canónica (`very-soft`, `soft`, `hard`, `very-hard`, `super-hard`), `sizeMm`, `smoothness`, `naturalGiftType: PokemonTypeName | null`, `naturalGiftPower` y los 5 `flavors` ordenados canónicamente (`spicy`, `dry`, `sweet`, `bitter`, `sour`).
     - En `fetchItemDetail(slug, language, berryId?)`, disparar `GET /berry/${berryId}` en `Promise.all` paralelo cuando `berryId !== null`, con `.catch(() => undefined)` defensivo para nunca romper la card del objeto.
  2. **Enriquecimiento de MTs/MOs en el mismo único POST GraphQL (`0` peticiones N+1):**
     - Ampliar `ITEMS_CATALOG_GRAPHQL_QUERY` con `machines(order_by: { version_group_id: desc }, limit: 1)` trayendo `version_group_id` y `move { name type { name } movenames(where: { language: { name: { _in: $languages } } }) { name language { name } } }` *(verificar en vivo contra `https://graphql.pokeapi.co/v1beta2` antes de commitear que el campo de relación y orden coinciden exactamente con el criterio `version_group` más reciente de `selectLatestMachineUrl` en `B13-DATA-02`)*.
     - **Nombre completo localizado y coherencia lista ↔ detalle:** Exportar `formatMachineDisplayName(baseName, moveName)` que produce `${baseName} · ${moveName}` (ej. `TM00 · Mega Punch` / `MT00 · Megapuño`, `TM24 · Ice Punch` / `MT24 · Puño Hielo`) cuando `moveName` está presente, y devuelve únicamente `${baseName}` sin separadores huérfanos (`·`) cuando falta (ej. respaldo REST). Aplicar este mismo formateador tanto en `adaptGraphQlItemsCatalog` como en `apiToItemDetail` (cuando `machineInfo !== null`) para evitar que `ItemDetailCard` degrade el título al resolverse el REST.
     - **Búsqueda instantánea por movimiento:** Incluir el nombre localizado del movimiento y su `moveSlug` en `searchNormalizedName` y `searchNormalizedSlug` al adaptar el catálogo (ej. buscar `"puño hielo"`, `"mega punch"` o `"rayo"` encuentra la MT/MO en `< 1 ms`).
     - **Sprite de disco coloreado por tipo (`resolveMachineDiskSpriteUrl`):**
       - Verificar en vivo contra `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/` la disponibilidad real de `tm-{type}.png` (los `18/18` tipos canónicos) y de variantes `hm-{type}.png` / `tr-{type}.png`.
       - Mapear el sprite de cada MT/MO al disco coloreado oficial de su `moveType` (`hm-{type}.png` / `tr-{type}.png` solo si existe verificado para ese tipo, cayendo primero a `tm-{type}.png` del mismo tipo elemental y, como último respaldo, al sprite original o `null` para ícono vectorial).
       - Aplicar `resolveMachineDiskSpriteUrl` **tanto** en `adaptGraphQlItemsCatalog` **como** en `apiToItemDetail` (usando `machineInfo.type`) para garantizar que el disco coloreado coincida al 100% entre `ItemCatalogRow` y `ItemDetailCard` (antes y después de cargar el REST, sin parpadeo a `tm-normal.png`).
  3. **Invalidación automática de cachés persistidas:** Elevar `ITEMS_CATALOG_QUERY_CACHE_SEGMENT` a **`'items-catalog-v2'`** en `useItemsCatalog.ts` e `ITEM_DETAIL_QUERY_CACHE_SEGMENT` a **`'item-detail-v2'`** en `useItemDetail.ts`.
- **Criterios de aceptación:**
  - **1 solo POST GraphQL** para todo el catálogo (incluyendo movimiento y tipo de las `338` MTs/MOs), carga paralela en 1 *round-trip* para bayas (`0` llamadas a `/berry/` en objetos normales), coherencia `100%` entre catálogo y detalle para MTs/MOs, `18/18` discos por tipo verificados en vivo, `0` imports RN/Expo, `0` `any`, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B13-PLAT-04` — [P0] Diccionario Track 3 (Perfil de Bayas, 5 Firmezas y 5 Sabores) en los 10 idiomas oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B13-PLAT-03` (paralelizable con `B13-DATA-03`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir `items.berry` en los **10 diccionarios JSON** (reutilizando `pokedex.types.*` para Don Natural y para el tipo elemental en filas de MT/MO, y conservando `items.machineTag` como respaldo en filas de MT sin tipo — **0 llaves nuevas requeridas para el enriquecimiento de MTs/MOs**):
    - `sectionTitle`, `growthTime`, `growthTimeValue` (`"{{hours}} h"`), `maxHarvest`, `maxHarvestValue` (`"{{count}}"`), `firmness`, `size`, `sizeValue` (`"{{value}} mm"`), `smoothness`, `naturalGift`, `naturalGiftPower` (`"PWR {{power}}"` o equivalente limpio), `flavorsTitle`, `noActiveFlavors`, `inactiveFlavorsLabel`.
    - `firmnessLevels.{verySoft, soft, hard, veryHard, superHard}` (las 5 firmezas oficiales).
    - `flavors.{spicy, dry, sweet, bitter, sour}` (los 5 sabores oficiales: Picante, Seco, Dulce, Amargo, Ácido).
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON**, `0` vacías, placeholders idénticos, `0` duplicación de tipos elementales, `0` llaves huérfanas (verificando que `items.machineTag` permanece activa), `npx tsc --noEmit` limpio y **0 dependencias npm nuevas**.

---

### `B13-UI-03` — [P0] Sección visual `BerryProfileSection` + Limpieza y enriquecimiento de MTs/MOs en fila y cabecera
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B13-DATA-03`, `B13-PLAT-04`, `B13-UI-02`
- **Archivos a crear/modificar:**
  - `src/features/items/components/BerryProfileSection.styles.ts` *(nuevo, privado, ≤ 125 LOC — 100% tokens `@/shared/theme` incluyendo `colors.berryFlavors.*`)*
  - `src/features/items/components/BerryProfileSection.tsx` *(nuevo, privado, ≤ 165 LOC)*
  - `src/features/items/components/ItemCatalogRow.tsx` y `ItemCatalogRow.styles.ts` *(actualizar, privados, ≤ 150 / ≤ 105 LOC)*
  - `src/features/items/components/ItemDetailModal.tsx` *(pasar `item?.berryId` a `useItemDetail`, ≤ 105 LOC)*
  - `src/features/items/components/ItemDetailCard.tsx` *(integrar `<BerryProfileSection profile={detail.berryProfile} />` y preservar disco coloreado y nombre completo de MT/MO a `0 ms` y tras cargar detalle, manteniéndose ≤ 175 LOC)*
- **Especificación técnica:**
  1. **Perfil visual de Bayas (`BerryProfileSection`):**
     - **Cultivo y características:** Grilla compacta `2×2` legible en pantallas estrechas (Tiempo de crecimiento, Cosecha máxima, Firmeza localizada y Tamaño/Suavidad).
     - **Don Natural (*Natural Gift*):** Bloque destacado con `TypeBadge` (`variant="pill"`, `size="sm"`, reutilizando `pokedex.types.*`) + potencia del ataque.
     - **Perfil de 5 Sabores sin ruido visual:** Barras horizontales proporcionales (escala `0..40`) en colores semánticos `colors.berryFlavors[flavor]` con nombre localizado y valor numérico **únicamente para sabores activos (`potency > 0`)**; sabores en `0` condensados en una única línea sutil y apagada de micro-etiquetas (o estado *Sin sabores activos* si los 5 están en `0`).
  2. **Limpieza y enriquecimiento visual de MTs/MOs (`ItemCatalogRow` + `ItemDetailCard`):**
     - **Eliminar badge `TM/HM` duplicado en `ItemCatalogRow`:** Cuando `item.isMachine && item.machineMoveType !== null`, la columna izquierda conserva el badge de categoría (`items.categories.machines`) y la columna derecha reemplaza la píldora duplicada por un **`TypeBadge`** compacto (`type={item.machineMoveType}`, `label={t('pokedex.types.' + item.machineMoveType)}`, `variant="pill"`, `size="sm"`) encima del precio.
     - **Consumo real garantizado de `items.machineTag` (`0` huérfanas):** Cuando `item.isMachine && item.machineMoveType === null` (ej. respaldo REST o máquina sin tipo resuelto), la columna derecha mantiene la píldora `items.machineTag` como respaldo limpio.
     - **Disco coloreado + nombre completo coherentes en fila y cabecera (`0 ms` y post-carga):** `ItemCatalogRow` y `ItemDetailCard` renderizan el disco coloreado (`item.spriteUrl` / `detail.spriteUrl`) y el nombre `código · movimiento` (`item.name` / `detail.name`). En `ItemDetailCard`, si `detail.machineInfo === null && item.isMachine && item.machineMoveType !== null`, conservar `item.spriteUrl` e `item.name` para no degradar la cabecera ante fallos transitorios de `/machine/`.
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, submódulos privados en **41/41** barrels `.ts` puros, `npx tsc --noEmit` limpio y 100% comentarios EN/ES.

---

### `B13-QA-03` — [P0] Gate QA Final del Track 3 (Bayas + MTs/MOs) y Cierre del Ciclo 13
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B13-UI-03`
- **Entregable:** `docs/audit/21_CYCLE13_BERRIES_PROFILE_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (0 errores), `npx expo-doctor --verbose` (18/18), `git diff blueprint-12-complete..HEAD` (**0 dependencias npm nuevas** en los 3 Tracks).
  2. Auditoría AST/estática global (`0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, **41/41 barrels `.ts` puros**, todos los UI ≤ 180 LOC, `items-catalog-v2` e `item-detail-v2` activos, `0` llamadas a `/berry/` en objetos normales, 100% EN/ES).
  3. Paridad estricta de los **10 diccionarios JSON** y **100% llaves nuevas y heredadas consumidas** (`0` huérfanas — verificando explícitamente consumo activo de `items.machineTag` y `0` duplicación de tipos).
  4. **Suite Node + Smoke tests reales de Bayas (`GET /berry/{id}` + `GET /item/{slug}`):**
     - `cheri-berry` (1 sabor activo: Spicy `10`, Natural Gift Fire `60`, `soft`, `3 h × 4 = 12 h`).
     - `oran-berry` (4 sabores activos: Spicy/Dry/Bitter/Sour `10`, Sweet `0`, `super-hard`).
     - `sitrus-berry` (`very-hard`, Natural Gift Psychic `80`).
     - `lum-berry` (`super-hard`, multi-sabor).
     - `liechi-berry` (alta potencia Spicy `30`, Sweet `10`, Natural Gift Grass `100`, `24 h × 4 = 96 h`).
     - `enigma-berry` (potencia máxima `40`, Natural Gift Bug `100`).
     - Caso borde offline en Node con los 5 sabores en `0` (`noActiveFlavors`).
  5. **Smoke tests reales de Enriquecimiento de MTs/MOs (`items-catalog-v2` + CDN + coherencia REST):**
     - Verificar en vivo la consulta GraphQL `v1beta2` ampliada (`item -> machines -> move -> movenames / type`) en `es`, `en`, `pt`, `ja`, `zh-Hans`: comprobar formato `código · movimiento` (`TM00 · Mega Punch` / `MT00 · Megapuño`, `TM01 · Headbutt` / `MT01 · Golpe Cabeza`, `TM24 · Ice Punch` / `MT24 · Puño Hielo`) y degradación limpia sin `·` en respaldo REST.
     - Verificar **coherencia 100% lista ↔ detalle** comparando `machineMoveSlug` y `machineMoveType` del catálogo GraphQL contra `fetchItemDetail` REST sobre una muestra representativa (`tm00`, `tm01`, `tm24`, `hm01`, `tr00`).
     - Verificar búsqueda instantánea (`< 5 ms`) por nombre de movimiento (`"puño hielo"`, `"mega punch"`, `"golpe cabeza"`, `"れいとうパンチ"`).
     - Verificar vía HTTP `HEAD`/`GET` la disponibilidad real de los **`18/18` discos coloreados por tipo** (`tm-{type}.png` y variantes `hm-`/`tr-` mapeadas por `resolveMachineDiskSpriteUrl`) en `raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/` con `0` enlaces `404`.
  6. Matriz manual integral en emulador Android/iOS: acceso desde Home, exploración de **Bayas** (mono-sabor y multi-sabor), pestaña **MT/MO** con discos coloreados, nombre `código · movimiento`, búsqueda por ataque, `TypeBadge` sin duplicación de `TM/HM` y coherencia visual al abrir `ItemDetailCard`, lectura en pantallas estrechas en varios idiomas (`es`, `en`, `de`, `ja`, `zh-Hans`) y **cero regresiones** en Home, Pokédex, Quick Preview (Ciclo 9) y Pantalla de Detalle (Ciclos 10–12).

---

## 5. Criterios de Cierre del Ciclo 13

El Ciclo 13 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Track 1 (`B13-DATA-01`, `B13-PLAT-01`, `B13-UI-01`, `B13-PLAT-02`) haya aprobado `B13-QA-01` (`docs/audit/19_CYCLE13_ITEMS_CATALOG_QA.md`).
2. Track 2 (`B13-DATA-02`, `B13-PLAT-03`, `B13-UI-02`) haya aprobado `B13-QA-02` (`docs/audit/20_CYCLE13_ITEM_DETAIL_QA.md`).
3. Track 3 (`B13-DATA-03`, `B13-PLAT-04`, `B13-UI-03`) haya aprobado `B13-QA-03` (`docs/audit/21_CYCLE13_BERRIES_PROFILE_QA.md`) verificando tanto el Perfil Enriquecido de Bayas como el Enriquecimiento de MTs/MOs (`items-catalog-v2`, `18/18` discos por tipo y coherencia lista ↔ detalle), con **41/41 barrels `.ts` puros**, paridad 100% en los **10 idiomas**, **0 dependencias npm nuevas** y validación manual confirmada en emulador Android/iOS.
