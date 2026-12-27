# 24 — Blueprint del Ciclo 24: Integración Orgánica de Formas Especiales y Variantes de Pokémon (`B24-`)

- **Estado:** ARCHIVADO (COMPLETADO) — 2026-12-26 · Gate QA aprobado en [36_CYCLE24_SPECIAL_FORMS_QA.md](../audit/36_CYCLE24_SPECIAL_FORMS_QA.md) (`9b60a5c`) · Listo para tag `blueprint-24-complete`
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](./01_BLUEPRINT.md) … [22_BLUEPRINT.md](./22_BLUEPRINT.md) · [23_BLUEPRINT.md](./23_BLUEPRINT.md) *(Ciclos 1–23 todos ARCHIVADOS · `blueprint-23-complete`)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 24:** Prefijo único **`B24-`** (`B24-DATA-01`, `B24-PLAT-01`, `B24-UI-01`, `B24-QA-01`)

---

## 1. Objetivo y Alcance del Ciclo 24

Integrar de forma **orgánica, intuitiva y liviana** el descubrimiento y cambio entre todas las **formas especiales reales** de un Pokémon (Regionales: Alola, Galar, Hisui, Paldea; Mega / Mega X / Mega Y; Primigenias/Primal; Gigantamax / Eternamax; formas funcionales de combate o estado como Deoxys, Rotom, Giratina, Shaymin, Lycanroc, Zygarde, Necrozma, Urshifu, Calyrex, Ogerpon, Terapagos, Darmanitan, Aegislash, Palafin, Wishiwashi, etc.) **dentro de la misma pantalla de Detalle (`/pokemon/[id]`)**, sin apilar rutas, con **`0` peticiones HTTP adicionales** al abrir Detalle, **`0` mapas estáticos nuevos** en el bundle, **`0` dependencias npm nuevas**, **`0` ruido visual** en el `~80%+` de Pokémon sin variantes, **contraste WCAG 2.1 AA (`≥ 4.5:1`)** en Claro y Oscuro sobre los 18 fondos de tipo, y **`60 FPS`** estables en Android Fabric e iOS.

### Índice de Tracks del Ciclo 24

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Curaduría determinista de `species.varieties[]` + `formatPokemonFormShortLabel` en `pokeApiHelpers.ts` + caché desacoplada `species-v1` + `detail-v8` con `keepPreviousData` y alineación 0 ms en `Compare`/`IV Check` (`02-data`) + tokens WCAG AA `formSelector` en `colors.ts` + 4 llaves × 10 idiomas (`668 → 672`) (`04-platform`) + selector horizontal táctil `PokemonFormSelector` en Hero con cambio reactivo in-place, paralaje seguro y pulido de nombres en Favoritos (`03-ui`) + Gate QA offline (`05-qa`) | **P0** | `B24-DATA-01`, `B24-PLAT-01`, `B24-UI-01`, `B24-QA-01` | ✅ **COMPLETADO** (`2026-12-26` · [36_CYCLE24_SPECIAL_FORMS_QA.md](../audit/36_CYCLE24_SPECIAL_FORMS_QA.md) `9b60a5c`) |

---

## 2. Auditoría Previa en Solo Lectura (Evidencia Exacta del Repositorio)

### 2.1 Ruta y Flujo Actual de `pokemon-detail` (`app/pokemon/[id].tsx` y `src/features/pokemon-detail/**`)
- **`app/pokemon/[id].tsx` (`26` LOC):** Wrapper limpio de Expo Router que pasa `{ id, name, color }` a `<PokemonDetailContainer />`. **No requiere cambios.**
- **`src/features/pokemon-detail/types/pokemonDetail.dto.ts` (`532` LOC):**
  - `PokemonDetailDto` **ya tipa** `species?: NamedApiResource | null`.
  - `PokemonSpeciesDto` **aún no declara** `varieties?: PokemonSpeciesVarietyDto[]`, pese a que PokéAPI ya la entrega en el mismo `GET /pokemon-species/{id}` que Dexter consulta hoy (**`0` peticiones extra al abrir Detalle**).
- **`src/features/pokemon-detail/types/pokemonDetail.types.ts` (`396` LOC):**
  - `PokemonDetail` expone únicamente `id: number` (sin distinguir `speciesId` del `activePokemonId`, ni `speciesSlug`, ni `varieties[]`).
- **`src/features/pokemon-detail/services/pokemonDetail.service.ts` (`318` LOC):**
  - `resolveSpeciesIdentifier(detailDto)` **ya extrae** el `speciesId` numérico desde `detailDto.species.url` (funcionando también al entrar por formas `10001+` como `/pokemon/10115` → especie `105` o `/pokemon/10079` → especie `384`, con **`0` mapas estáticos**).
  - Sin embargo, `fetchPokemonDetail(idOrName, language)` realiza ambos GET (`/pokemon/{id}` + `/pokemon-species/{speciesId}`) acoplados en una sola promesa; si se consulta otra variante (`10034`), repetiría `/pokemon-species/6` innecesariamente si no se desacopla en caché `species-v1`.
- **`src/features/pokemon-detail/hooks/usePokemonDetail.ts` (`250` LOC) y `src/shared/api/queryClient.ts` (`56` LOC):**
  - **Hallazgo crítico de caché persistida:** `queryClient.ts` persiste todas las consultas en `AsyncStorage` durante `72h` (`DEFAULT_GC_TIME_MS`, `staleTime: 15m`). Mantener `detail-v7` provocaría que entradas previas persistidas sin `varieties[]` ni `speciesId` oculten el selector hasta expirar. Versionar a **`detail-v8`** garantiza esquemas completos al instante.
  - **Consumidores transversales de caché `detail-v7`:** `src/features/compare/hooks/useComparePokemon.ts` y `src/features/stats-judge/hooks/useIvReverseCalculator.ts` leen `DETAIL_CACHE_SEGMENT = 'detail-v7'` del `queryClient` para hidratar `baseStats` a `0 ms`. Al versionar a **`detail-v8`**, `B24-DATA-01` actualiza dicha constante en ambos hooks para conservar el reaprovechamiento instantáneo (incluyendo formas especiales como Mega Charizard X).
  - **Hallazgo en `PokemonQuickPreviewModal.tsx` (`115` LOC):** Reutiliza `usePokemonDetail` con `QUICK_PREVIEW_DETAIL_OPTIONS`. Por ello, `keepPreviousData` debe ser **opt-in** (`keepPreviousData?: boolean`, `false` por defecto; activado solo en `PokemonDetailContainer`) para que Quick Preview nunca parpadee mostrando el Pokémon anterior al hacer *long press* en una tarjeta distinta.
- **`src/features/pokemon-detail/services/pokemonDetail.adapter.ts` (`2,102` LOC):**
  - `resolveLocalizedPokemonName` formatea el sufijo de formas alternas usando `formatMoveFallbackLabel(formSuffix)`, lo que produce títulos crudos como `Charizard (Gmax)`, `Marowak (Alola)` o `Calyrex (Shadow)` en lugar de `Charizard (Gigantamax)`, `Marowak (Alolan)` o `Calyrex (Shadow Rider)`. Delegar al helper compartido de `pokeApiHelpers.ts` corrige esto globalmente sin duplicar tablas.

### 2.2 Auditoría de Capas Táctiles, Paralaje y Presupuesto LOC en Detalle
- **Conteo LOC actual de componentes UI en `pokemon-detail` (límite estricto `≤ 180` LOC):**
  - `PokemonDetailView.tsx`: **`172` LOC** *(solo `8` líneas de margen — cualquier wiring extra debe mantenerse compacto o delegado a helpers privados)*.
  - `usePokemonDetailParallax.ts`: **`162` LOC** *(`18` líneas de margen)*.
  - `PokemonDetailTabContent.tsx`: **`155` LOC** — **Bug prevenido:** pasa `currentPokemonId={pokemon.id}` a `<PokemonEvolution />`. Como los nodos evolutivos usan `speciesId` (ej. `6`), ver Mega Charizard X (`10034`) desmarca Charizard en su cadena evolutiva; debe pasar `pokemon.speciesId`.
  - `PokemonDetailContainer.tsx`: **`137` LOC**.
  - `PokemonHeader.tsx`: **`129` LOC** + `PokemonHeader.styles.ts` (`44` LOC).
  - `PokemonDetailHeroGallery.tsx`: **`95` LOC** + `useDetailHeroGallery.ts` (`94` LOC) — ya resetea `activeIndex` a `0` automáticamente cuando cambia `resetKey = "${pokemonId}-${isShiny}"`.
- **Arquitectura de capas táctiles de `PokemonDetailView.tsx` (crítico en Android Fabric):**
  - `headerLayer` (`zIndex: 0`) tiene `pointerEvents="none"` detrás de `<Animated.ScrollView>` (`zIndex: 100`). **Cualquier botón colocado dentro de `headerLayer` sería intocable.**
  - `ghostHeader` (`opacity: 1`, trasladado por `translateY: scrollY`) aloja `ghostHeaderControls` (`opacity: 0`) y `heroGestureZone` (`Gesture.Pan()` horizontal para el carrusel de sprites).
  - En una pantalla `360×800`: `imageContainer` (`top: 130`) + `stageClip` (`232dp`) + `counterBadge` (`26dp`) terminan en **`y = 388dp`**, mientras `sheetSurface` inicia en **`y = defaultVisibleHeader = 440dp`**, dejando una franja limpia de **`52dp`** (`y = 388..440dp`) ideal para el selector táctil fuera de `headerLayer` y disjunta de `heroGestureZone`.
  - En pantallas compactas (`360×720`): `defaultVisibleHeader = 396dp` dejaría solo `8dp`. Elevar un piso mínimo `MIN_VISIBLE_HEADER_WITH_FORMS = 442dp` *exclusivamente cuando `hasFormSelector === true`* evita cualquier solapamiento con `1 of N` sin alterar en nada el `~80%+` de Pokémon sin variantes.

### 2.3 Auditoría de `favorites`, `src/shared/api/` e i18n
- **`src/shared/store/useFavoritesStore.ts` (`375` LOC, `FAVORITES_STORE_VERSION = 2`):** Guarda `{ id, name, imageUrl, types, totalStats }` claveado por `pokemon.id`. `usePokemonDetail.ts` ya consulta y persiste `pokemon.id` (`activePokemonId`).
- **`FavoritePokemonCard.tsx` (`137` LOC) y `HomeFavoriteCard.tsx` (`144` LOC):** Ambos capitalizan solo la primera letra (`charizard-mega-x` se renderiza hoy como `Charizard-mega-x`). Reutilizar `formatPokemonFormName` desde `@/shared/api` soluciona esto en 1 línea por componente.
- **`src/shared/api/pokeApiHelpers.ts` (`351` LOC):** Ya contiene `CANONICAL_HYPHENATED_SPECIES`, `KNOWN_FORM_SUFFIXES` (`54` sufijos ordenados de mayor a menor longitud), `formatFormSegments` y `formatPokemonFormName`. Se extiende en su mismo módulo con `formatPokemonFormShortLabel` (`0` duplicación).
- **`src/shared/api/pokemonPrimaryColors.ts` (`266` LOC):** Ya cubre **`1,347` IDs (`1,025` base + `322` formas `10001–10326`)**. No requiere modificaciones.
- **`src/shared/i18n/locales/*.json`:** Línea base verificada de **`668 / 668` llaves hoja × 10 idiomas**.

---

## 3. Decisiones de Arquitectura

### 3.1 Modelo Reactivo `speciesId` vs `activePokemonId` y Entrada Bidireccional (`0` `router.push`)

```mermaid
flowchart TD
    IN1["Entrada Base<br/>/pokemon/6 (Charizard)<br/>o /pokemon/105 (Marowak)"] --> CONT["PokemonDetailContainer<br/>selectedFormId: number | null<br/>activeQueryId = selectedFormId ?? routeId"]
    IN2["Entrada Directa 10001+<br/>/pokemon/10115 (Marowak Alola)<br/>o /pokemon/10079 (Rayquaza Mega)"] --> CONT
    CONT --> HOOK["usePokemonDetail(activeQueryId, lang, keepPreviousData: true)"]
    HOOK --> Q1["GET /pokemon/{activeQueryId}<br/>Cache: detail-v8/{id}/{lang}<br/>placeholderData: keepPreviousData"]
    Q1 --> SID["resolveSpeciesIdentifier(detailDto)<br/>extrae speciesId desde detailDto.species.url<br/>(0 mapas estáticos)"]
    SID --> Q2["queryClient.ensureQueryData<br/>Cache: species-v1/{speciesId} (24h, agnóstico a idioma)<br/>1er abierto: 1 GET · Cambio forma: 0 HTTP"]
    Q1 --> ADP["apiToPokemonDetail + curatePokemonVarieties<br/>speciesId (#006/#105) · activePokemonId (id)<br/>varieties[] curadas"]
    Q2 --> ADP
    ADP --> VIEW["PokemonDetailView (misma instancia, 0 router.push)<br/>Preserva activeTab y isShiny<br/>Header: #speciesId · Gallery/Moves/Catch/Fav: activePokemonId"]
```

1. **Separación semántica estricta de identificadores:**
   - **`speciesId`** (ej. `6` para Charizard y todas sus Megas/Gigamax; `105` para Marowak y Alolan Marowak):
     - Se muestra en el número **`#ID` del Hero** (`#006`, `#105`) y en `PokemonQuickPreviewCard`.
     - Alimenta la clave de caché compartida `species-v1/{speciesId}`, el `genus`, `specialKind`, `description`, `breeding`, `evolutionChainUrl` y el prop `currentPokemonId={pokemon.speciesId}` de `PokemonEvolution`.
   - **`id` (`activePokemonId`)** (ej. `10034` para Mega Charizard X, `10115` para Marowak Alola):
     - Alimenta `GET /pokemon/{activePokemonId}`: `types` (y color del Hero), `heightInMeters`, `weightInKg`, `abilities`, `stats`, `totalStats`, `training.evYields`, `training.baseExperience`, `moveEntries`, `sprites`, `artworkUrl`, `shinyArtworkUrl`, `cryUrl`, `PokemonEncounters` (solo si la pestaña `Catch` está abierta), `IV Check` (`handleOpenStatsJudge`) y `useFavoritesStore`.
2. **Entrada bidireccional transparente (IDs `1–1025` y `10001+`):**
   - Al navegar a `/pokemon/10115` (Marowak Alola desde Top Tier, Types o Favoritos):
     1. `GET /pokemon/10115` devuelve `species.url = ".../pokemon-species/105/"` → `speciesId = 105`.
     2. `ensureQueryData('species-v1', '105')` carga `/pokemon-species/105` con `varieties: [marowak (#105), marowak-alola (#10115), marowak-totem (#10149)]`.
     3. `curatePokemonVarieties` produce `[Original (#105), Alolan (#10115)]`.
     4. El chip **`Alolan`** queda preseleccionado y auto-centrado, el Hero muestra **`#105`** y **`Marowak (Alolan)`**, y pulsar **`Original`** cambia `selectedFormId` a `105` in-place (**`0` `router.push`**, botón `←` regresa directo a la pantalla de origen).
   - Al navegar a otra especie desde **Evolution Chain** (`router.push('/pokemon/[id]')`): se monta una pantalla nueva (y un `useEffect` sobre `resolvedId` resetea `selectedFormId = null` por seguridad defensiva).
3. **Preservación total de contexto al cambiar de variante:**
   - **Pestaña activa (`About / Stats / Moves / Catch`):** permanece inalterada para comparar directamente estadísticas, debilidades, habilidades, movimientos o encuentros.
   - **Modo `isShiny`:** permanece inalterado (ej. alternar de Charizard Shiny a Mega Charizard X Shiny mantiene la galería Shiny activa).
   - **Carrusel de sprites (`1 of N`):** `useDetailHeroGallery` detecta el cambio de `pokemonId` (`resetKey`), cambia a los sprites de la variante activa y **resetea `activeIndex` a `0` (`1 of N`)** sin índices fuera de rango.
   - **Transición sin parpadeos (`0` pantalla blanca / `0` spinner bloqueante):** `usePokemonDetail` recibe `{ keepPreviousData: true }` desde `PokemonDetailContainer` (vía `keepPreviousData` nativo de `@tanstack/react-query` v5.90.19). Mientras llega el primer `GET /pokemon/{variantId}`, la vista conserva intactos los datos previos y muestra un `ActivityIndicator` compacto dentro del chip recién pulsado (`pendingFormId`). Al volver a cualquier forma ya visitada, la respuesta sale de memoria en **`< 1 ms` y `0` HTTP**.
   - **Presupuesto HTTP verificado:**
     - Apertura inicial de Detalle: **`2` GET** (`/pokemon/{id}` + `/pokemon-species/{speciesId}`) = **`0` peticiones extra** frente al Ciclo 23.
     - 1.er cambio a una variante no visitada: **`1` GET** (`/pokemon/{variantId}`; `species-v1`, `evolution`, `move-catalog-v2` y `ability-names-v1` salen de caché a **`0` HTTP**).
     - Regreso a cualquier variante ya visitada: **`0` GET**.

### 3.2 Reglas Puras y Deterministas de Curaduría de `species.varieties[]`

Se añaden funciones puras (`0` RN/Expo, `0` red) en `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`:

```typescript
export interface PokemonFormOption {
  readonly id: number;
  readonly slug: string;
  readonly shortLabel: string | null; // null => UI usa t('pokemonDetail.forms.original')
  readonly isDefault: boolean;
}
```

**Reglas exactas de `isExcludedPokemonVariety(varietySlug, isDefault)` (aplicadas SOLO si `!isDefault`):**

| Regla | Criterio determinista sobre `varietySlug` (en minúsculas) | Qué excluye (~46 entradas ruidosas) | Qué conserva explícitamente |
|---|---|---|---|
| **R1 — Totem (Alola)** | `slug.includes('-totem')` | 12 clones gigantes de prueba (`marowak-totem`, `raticate-totem-alola`, `mimikyu-totem-*`, `kommo-o-totem`, etc.) | Todas las formas Alola reales (`marowak-alola`, `raticate-alola`, etc.) |
| **R2 — Monturas sin combate (Gen 9)** | Termina en `-limited-build`, `-sprinting-build`, `-swimming-build`, `-gliding-build`, `-low-power-mode`, `-drive-mode`, `-aquatic-mode`, `-glide-mode` | 8 modos de transporte no jugables de Koraidon y Miraidon *(ambos quedan con `1` sola forma → `0` selector)* | Formas de combate base (`koraidon`, `miraidon`) |
| **R3 — Clones Cosplay / Gorras / Starter** | Termina en `-cap`, `-starter`, `-rock-star`, `-belle`, `-pop-star`, `-phd`, `-libre`, `-cosplay` | 14 clones Pikachu (6 Cosplay + 8 Gorras Ash) + 2 Let's Go (`pikachu-starter`, `eevee-starter`) | **`pikachu-gmax`** y **`eevee-gmax`** (Gigantamax reales con stats/artwork propios) |
| **R4 — Duplicados de habilidad / Meteor** | Termina en `-battle-bond`, `-own-tempo`, `-power-construct`, o `-meteor` (no default) | `greninja-battle-bond`, `rockruff-own-tempo`, `zygarde-10-power-construct`, `zygarde-50-power-construct`, y 6 rocas `minior-*-meteor` idénticas | **`greninja-ash`**, **`zygarde-50`**, **`zygarde-10`**, **`zygarde-complete`**, `minior-red-meteor` + 7 núcleos `minior-*` |

**Invariantes de `curatePokemonVarieties(speciesDto, activePokemonId?)`:**
1. Extrae `id = extractResourceIdFromUrl(entry.pokemon.url)`; descarta entradas sin ID numérico válido y deduplica por `id`.
2. **Garantía de variedad por defecto:** el registro con `is_default: true` **nunca** se excluye y se coloca siempre en el **índice `0`**.
3. **Garantía bidireccional defensiva:** si el usuario entra directamente por un `activePokemonId` perteneciente a una variedad normalmente excluida (p. ej. enlace histórico o favorito previo), dicha entrada se mantiene incluida para que el selector nunca quede huérfano ni resalte la forma equivocada.
4. **Formas puramente cosméticas (`pokemon-form`) — Frontera explícita fuera del Ciclo 24:** variantes como los `28` Unown, `20` Vivillon, `63` Alcremie, `10` Furfrou, `4` Flabébé/Deerling/Sawsbuck o `2` Shellos/Gastrodon no son entradas de `species.varieties[]` (comparten exactamente el mismo `pokemon.id`, tipos, habilidades, stats y movimientos en PokéAPI) y requerirían cascadas `/pokemon-form/{id}`. Quedan **explícitamente fuera del alcance del Ciclo 24** para mantener el diseño rápido, táctico y liviano.

### 3.3 Reutilización y Extensión de `src/shared/api/pokeApiHelpers.ts`

Se añade y exporta **`formatPokemonFormShortLabel(pokemonSlug: string, speciesSlug?: string): string | null`** en `src/shared/api/pokeApiHelpers.ts` reutilizando las tablas existentes `CANONICAL_HYPHENATED_SPECIES`, `KNOWN_FORM_SUFFIXES` y `formatFormSegments`:
- Si `pokemonSlug === speciesSlug` (ej. `charizard` con especie `charizard`, o `ho-oh` con especie `ho-oh`): devuelve **`null`** → la UI renderiza la etiqueta localizada **`t('pokemonDetail.forms.original')`** (`Original` / `元の姿` / `기본` / `原本`).
- Si `speciesSlug` es prefijo (`pokemonSlug.startsWith(`${speciesSlug}-`)`): extrae el remanente y lo formatea con `formatFormSegments`, normalizando además porcentajes conocidos (`10` → `'10%'`, `50` → `'50%'` para Zygarde):
  - `charizard-mega-x` → **`Mega X`** · `charizard-mega-y` → **`Mega Y`** · `charizard-gmax` → **`Gigantamax`**
  - `marowak-alola` → **`Alolan`** · `mr-mime-galar` → **`Galarian`** · `growlithe-hisui` → **`Hisuian`** · `wooper-paldea` → **`Paldean`**
  - `kyogre-primal` → **`Primal`** · `eternatus-eternamax` → **`Eternamax`** · `calyrex-shadow` → **`Shadow Rider`**
  - `urshifu-rapid-strike-gmax` → **`Rapid Strike · Gigantamax`** · `darmanitan-galar-zen` → **`Galarian · Zen`**
  - `deoxys-normal` → **`Normal`** · `deoxys-attack` → **`Attack`** · `giratina-altered` → **`Altered`** · `giratina-origin` → **`Origin`**
  - `zygarde-50` → **`50%`** · `zygarde-10` → **`10%`** · `zygarde-complete` → **`Complete`** · `ogerpon-wellspring-mask` → **`Wellspring Mask`**
- `resolveLocalizedPokemonName` en `pokemonDetail.adapter.ts` reemplaza `formatMoveFallbackLabel(formSuffix)` por `formatPokemonFormShortLabel(detailSlug, speciesSlug)` para mostrar nombres limpios en los 10 idiomas (ej. `リザードン (Mega X)`, `Dracaufeu (Gigantamax)`, `Marowak (Alolan)`).

### 3.4 Integración Orgánica con Favoritos y Evaluación de Descubribilidad Fuera de Detalle

| Superficie | Decisión arquitectónica | Justificación técnica y UX |
|---|---|---|
| **Favoritos (`useFavoritesStore`)** | **Guardar `activePokemonId`** (comportamiento actual preservado, `FAVORITES_STORE_VERSION = 2` intacto) | Permite guardar específicamente Mega Charizard X (`10034`, Fuego/Dragón, 634 BST) o Marowak Alola (`10115`, Fuego/Fantasma) de forma independiente a la forma base, con **100% retrocompatibilidad** y `0` migraciones de `AsyncStorage`. Al abrir esa tarjeta desde Favoritos o Home, la entrada bidireccional abre directamente la variante guardada con su chip activo. |
| **`FavoritePokemonCard` y `HomeFavoriteCard`** | Aplicar `formatPokemonFormName(pokemon.name)` (1 línea por componente, reusando `@/shared/api`) | Evita mostrar guiones crudos (`Charizard-mega-x` → `Charizard (Mega X)`) en el carrusel de Home y la pantalla de Favoritos sin añadir estado ni red. |
| **`PokemonQuickPreviewCard`** | Mostrar `#speciesId` en el encabezado (`detail?.speciesId ?? pokemon.id`) + nombre limpio heredado de `resolveLocalizedPokemonName`; **sin selector de formas dentro del modal** | Mantiene Quick Preview compacto y enfocado en consulta instantánea, evitando duplicar controles de Detalle y asegurando `#105` en vez de `#10115` al hacer *long press* sobre formas alternas en Top Tier o Types. |
| **`PokemonCard` 3D (Ciclo 22)** | **Sin cambios (`0` badges extra, `0` HTTP N+1)** | Protege la estética minimalista 3D y los `60 FPS` del listado de `1,300+` Pokémon; el listado base `/pokedex` no descarga `/pokemon-species` por tarjeta. |
| **`PokemonEvolution`** | Pasar `currentPokemonId={pokemon.speciesId}` en `PokemonDetailTabContent.tsx` | Mantiene resaltada la etapa evolutiva correcta aunque el usuario esté viendo una Mega, Regional o Gigamax (`10001+`). |
| **`Compare` e `IV Check`** | Actualizar `DETAIL_CACHE_SEGMENT` a `'detail-v8'` | Mantiene el acceso instantáneo (`0 ms`) a los Base Stats de cualquier forma ya inspeccionada en Detalle (ej. pulsar `Open IV Check` desde Mega Charizard X evalúa de inmediato sus stats reales `78/130/111/130/85/100`). |

---

## 4. Contrato Visual y de UX Exacto (Claro, Oscuro, `360dp` y Android Fabric)

### 4.1 Regla de Cero Ruido Visual
- Cuando `varieties.length <= 1` (`~80%+` del catálogo): `<PokemonFormSelector />` devuelve **`null`**, `hasFormSelector` es **`false`**, y `PokemonDetailView` conserva **exactamente** la misma geometría, alturas y snap offsets actuales (`0dp` de diferencia).

### 4.2 Ubicación Exacta, Geometría (`360dp`) y Paralaje Seguro en `PokemonDetailView`

```text
┌─────────────────────────────────────────────┐  y = 0dp
│  ←                   ☀  ♡   (topNav)        │  ghostHeaderControls (touch)
│  Charizard                           #006   │  headerLayer (visual, pointerEvents=none)
│  [Fire] [Flying]                            │
│                                             │
│               [ Hero Sprite ]               │  heroGestureZone (Gesture.Pan horizontal)
│                  [ 1 of 6 ]                 │  y = 366..388dp
├─────────────────────────────────────────────┤  y = 392dp  (disjunto de heroGestureZone!)
│  [ Original ]  [ Mega X ]  [ Mega Y ]  [Gi… │  PokemonFormSelector (48dp, ScrollView horiz.)
├─────────────────────────────────────────────┤  y = 440dp  (defaultVisibleHeader)
│                   ━━━━━                     │  sheetSurface (rounded 30dp, zIndex: 3)
│    About   |   Stats   |   Moves   |  Catch │  4 tabs intactos sin comprimir
│                                             │
```

- **Posición en el árbol de vistas de `PokemonDetailView.tsx`:** hermano directo entre `<Animated.View style={styles.ghostHeader}>` y `<View style={styles.sheetSurface}>` dentro de `<Animated.ScrollView>` (con `zIndex: 2` y `collapsable={false}`).
- **Altura fija del strip:** `FORM_SELECTOR_HEIGHT = 48` (`paddingTop: 6`, `paddingBottom: 8`, altura de chip `34dp`, `gap: 8dp`, `paddingHorizontal: metrics.screenHorizontalPadding = 20dp`).
- **Distribución centrada y scrollable:** `contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}` centra estéticamente listas cortas de `2–3` chips en `360dp` (ej. Marowak, Giratina, Lycanroc) y permite scroll horizontal fluido cuando hay `4–8+` chips (ej. Charizard, Deoxys, Rotom, Minior), con `nestedScrollEnabled` habilitado para Android.
- **Auto-scroll suave al chip activo:** `PokemonFormSelector` registra `{ x, width }` de cada chip vía `onLayout` y al cambiar `activePokemonId` (incluyendo entrada bidireccional directa por `/pokemon/10196`) desplaza suavemente el `ScrollView` para centrar el chip seleccionado (`animated: true`).
- **Prevención de solapamiento durante el paralaje (`usePokemonDetailParallax.ts`):**
  - En pantallas compactas (`screenHeight < 804dp`), `defaultVisibleHeader` usa `Math.max(metrics.screenHeight * 0.55, 442)` solo si `hasFormSelector === true`, garantizando `≥ 6dp` libres entre `1 of N` (`388dp`) y el selector (`394dp`).
  - `ghostHeaderHeight = hasFormSelector ? fullHeaderHeight - FORM_SELECTOR_HEIGHT : fullHeaderHeight`, preservando intactos los `snapOffsets` (`[0, initialScrollOffset, maxScrollOffset]`).
  - Al expandir la hoja hacia arriba (`scrollY`: `initialScrollOffset → initialScrollOffset + 72`), `animatedFormSelectorStyle` desvanece suavemente `opacity: 1 → 0` en hilo UI antes de acercarse a `topNav`, y cambia `pointerEvents` a `'none'` al superar `initialScrollOffset + 48` para que los botones `←`, `☀` y `♡` sean **100% tocables en todo momento**.
  - Al hacer pull-down a zoom `1.5×` (`scrollY → 0`), el selector acompaña a `sheetSurface` en `y = 632..680dp` sin interferir con el sprite ampliado ni con el contador `1 of N` (`y = 502..524dp`).
- **Interacción y estado cargando:**
  - Háptica ligera `triggerLightImpact()` al seleccionar una variante distinta a la activa.
  - Cuando `pendingFormId === option.id`, el chip seleccionado muestra un `ActivityIndicator` pequeño (`size="small"`, escalado compacto junto al texto) sin bloquear gestos ni cubrir la pantalla.
  - **Android Fabric:** **`elevation: 0`** estricto en todos los chips (`0` spreads de `shadows.*` sobre píldoras con `borderWidth: 1` o fondos `rgba`).

### 4.3 Tokens Temáticos y Garantía Matemática WCAG 2.1 AA (`src/shared/theme/colors.ts`)

Se añade el grupo semántico `formSelector` a `ColorPalette`, `lightColors` y `darkColors` (respetando todos los 18 fondos `colors.types.*`, desde el amarillo eléctrico `#FFD86F` hasta tonos oscuros como `#705746` y `#735797`):

| Token (`colors.formSelector.*`) | Light Mode | Dark Mode | Contraste mínimo verificado (WCAG 2.1 AA `≥ 4.5:1`) |
|---|---|---|---|
| `chipBg` (inactivo) | `rgba(18, 20, 23, 0.56)` | `rgba(18, 20, 23, 0.64)` | Light: **`5.29:1`** sobre Electric `#FFD86F` (`12.8:1` sobre Dark) · Dark: **`6.22:1`** sobre Electric `#FFD86F` |
| `chipBorder` (inactivo) | `rgba(255, 255, 255, 0.28)` | `rgba(255, 255, 255, 0.24)` | Delimitación sutil de `1px` libre de artefactos Fabric |
| `chipText` (inactivo) | `#FFFFFF` (`rawPalette.white`) | `#F4F6F8` (`rawPalette.slate100`) | Cumple **AA+** en los **36/36** pares (18 tipos × 2 temas) |
| `chipActiveBg` (activo) | `#FFFFFF` (`rawPalette.white`) | `#1C1F24` (`rawPalette.slate800`) | Píldora sólida de alto contraste armonizada con `sheetSurface` |
| `chipActiveBorder` (activo) | `#FFFFFF` (`rawPalette.white`) | `rgba(255, 255, 255, 0.45)` | En Dark, borde luminoso destaca la píldora sobre tipos oscuros (Dark/Ghost/Fighting) |
| `chipActiveText` (activo) | `#303943` (`rawPalette.charcoal900`) | `#F4F6F8` (`rawPalette.slate100`) | Light: **`11.72:1` (AAA)** · Dark: **`15.25:1` (AAA)** |
| `loadingIndicator` | `#303943` (`rawPalette.charcoal900`) | `#F4F6F8` (`rawPalette.slate100`) | Emparejado con `chipActiveText` dentro del chip pendiente |

---

## 5. Impacto Exacto en i18n (Paridad Estricta 10 Idiomas: `668 → 672` Llaves)

Asignación exclusiva a **`04-platform`** (`B24-PLAT-01`). Se añaden exactamente **4 llaves nuevas** bajo `pokemonDetail.forms`, preservando paridad de placeholders (`{{form}}`) y cero cadenas vacías en los 10 diccionarios:

| Llave (`pokemonDetail.forms.*`) | `en` | `es` | `pt` | `fr` | `de` | `it` | `ja` | `ko` | `zh-Hans` | `zh-Hant` |
|---|---|---|---|---|---|---|---|---|---|---|
| `original` | `Original` | `Original` | `Original` | `Original` | `Original` | `Originale` | `元の姿` | `기본` | `原本` | `原本` |
| `selectorLabel` | `Pokémon forms` | `Formas del Pokémon` | `Formas do Pokémon` | `Formes du Pokémon` | `Pokémon-Formen` | `Forme del Pokémon` | `ポケモンの姿` | `포켓몬 폼` | `宝可梦形态` | `寶可夢形態` |
| `switchHint` | `Switch to {{form}} form` | `Cambiar a la forma {{form}}` | `Alternar para a forma {{form}}` | `Passer à la forme {{form}}` | `Zur Form {{form}} wechseln` | `Passa alla forma {{form}}` | `{{form}}の姿に切り替え` | `{{form}} 폼으로 전환` | `切换为{{form}}形态` | `切換為{{form}}形態` |
| `loadingForm` | `Loading {{form}} form` | `Cargando forma {{form}}` | `Carregando forma {{form}}` | `Chargement de la forme {{form}}` | `Form {{form}} wird geladen` | `Caricamento forma {{form}}` | `{{form}}の姿を読み込み中` | `{{form}} 폼 불러오는 중` | `正在加载{{form}}形态` | `正在載入{{form}}形態` |

---

## 6. Desglose de Tickets Atómicos y Grafo de Dependencias

```mermaid
flowchart LR
    DATA["B24-DATA-01<br/>02-data<br/>Varieties curation · shortLabel<br/>species-v1 + detail-v8 · keepPreviousData"] --> UI["B24-UI-01<br/>03-ui<br/>PokemonFormSelector · Hero parallax<br/>Reactive switch · Favorites polish"]
    PLAT["B24-PLAT-01<br/>04-platform<br/>colors.formSelector (WCAG AA)<br/>+ 4 keys × 10 locales (672/672)"] --> UI
    UI --> QA["B24-QA-01<br/>05-qa<br/>Release Gate + Offline Suites<br/>36_CYCLE24_SPECIAL_FORMS_QA.md"]
```

*(Nota de paralelismo: `B24-DATA-01` y `B24-PLAT-01` no comparten archivos y pueden ejecutarse en paralelo antes de `B24-UI-01`.)*

---

### Ticket `B24-DATA-01` — Curaduría de Variantes, Etiquetas Cortas y Caché Desacoplada `species-v1` / `detail-v8`
- **Departamento:** `02-data` (Data & API Engineer)
- **Restricciones:** `0` imports de React Native / Expo, `0` `@/features/*` en `src/shared/**`, `0` mapas estáticos nuevos, `0` dependencias npm nuevas, `0` `any`, `100%` comentarios bilingües EN/ES.
- **Archivos a modificar:**
  1. `src/shared/api/pokeApiHelpers.ts` y `src/shared/api/index.ts`
  2. `src/features/pokemon-detail/types/pokemonDetail.dto.ts`, `pokemonDetail.types.ts` y `types/index.ts`
  3. `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`, `pokemonDetail.service.ts` y `services/index.ts`
  4. `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
  5. `src/features/compare/hooks/useComparePokemon.ts` y `src/features/stats-judge/hooks/useIvReverseCalculator.ts`
- **Criterios de aceptación verificables:**
  1. `formatPokemonFormShortLabel(pokemonSlug, speciesSlug)` está exportada desde `@/shared/api`, reutiliza `KNOWN_FORM_SUFFIXES` y `formatFormSegments`, retorna `null` cuando `pokemonSlug === speciesSlug`, formatea correctamente formas regionales, Megas (`Mega`, `Mega X`, `Mega Y`), `Primal`, `Gigantamax`, `Eternamax`, Zygarde (`10%`, `50%`, `Complete`), riders (`Ice Rider`, `Shadow Rider`), formas compuestas (`Rapid Strike · Gigantamax`, `Galarian · Zen`) y especies con guion (`mr-mime-galar` → `Galarian`).
  2. `PokemonSpeciesDto` declara `varieties?: PokemonSpeciesVarietyDto[]`; `PokemonDetail` expone `speciesId: number`, `speciesSlug: string` y `varieties: readonly PokemonFormOption[]`.
  3. `isExcludedPokemonVariety` y `curatePokemonVarieties` cumplen al 100% las reglas R1–R4 de la Sección 3.2 (default siempre en índice `0`, deduplicación por `id`, inclusión defensiva de `activePokemonId` cuando aplique).
  4. `resolveLocalizedPokemonName` delega en `formatPokemonFormShortLabel` (eliminando sufijos crudos como `(Gmax)` o `(Alola)`).
  5. `usePokemonDetail` usa `detail-v8` y resuelve `/pokemon-species/{speciesId}` mediante `queryClient.ensureQueryData` sobre `['pokemon-detail', 'species-v1', String(speciesIdentifier)]` (`staleTime: 24h`), de modo que cambiar entre variantes ejecute **1 solo GET `/pokemon/{id}`** y **`0` GET a `/pokemon-species/`**.
  6. `UsePokemonDetailOptions` acepta `keepPreviousData?: boolean` (default `false`); cuando es `true`, activa `placeholderData: keepPreviousData` y `UsePokemonDetailReturn` expone `isFetchingVariant: boolean` (`isPlaceholderData && isFetching`).
  7. `useComparePokemon.ts` y `useIvReverseCalculator.ts` apuntan a `DETAIL_CACHE_SEGMENT = 'detail-v8'`, preservando la hidratación `0 ms` para formas base y especiales.
  8. `npx tsc --noEmit` pasa con `0` errores.

---

### Ticket `B24-PLAT-01` — Tokens WCAG AA `formSelector` y 4 Llaves i18n × 10 Idiomas
- **Departamento:** `04-platform` (Platform & Design System Engineer)
- **Restricciones:** `0` dependencias npm nuevas, `0` `@/features/*` en `src/shared/**`, `0` `any`, `100%` comentarios bilingües EN/ES.
- **Archivos a modificar:**
  1. `src/shared/theme/colors.ts`
  2. `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json`
- **Criterios de aceptación verificables:**
  1. `ColorPalette`, `lightColors` y `darkColors` exponen el objeto `formSelector` con los 7 tokens exactos definidos en la Sección 4.3 (`chipBg`, `chipBorder`, `chipText`, `chipActiveBg`, `chipActiveBorder`, `chipActiveText`, `loadingIndicator`).
  2. Todos los pares `chipText` sobre `chipBg` compuesto encima de los 18 `colors.types.*` alcanzan **`≥ 4.5:1`** en Claro (`≥ 5.29:1`) y Oscuro (`≥ 6.22:1`), y `chipActiveText` sobre `chipActiveBg` supera **`11:1` (AAA)** en ambos temas.
  3. Los 10 archivos JSON en `src/shared/i18n/locales/` contienen exactamente **`672 / 672`** llaves hoja, `0` cadenas vacías y placeholders `{{form}}` idénticos en `switchHint` y `loadingForm`.
  4. `npx tsc --noEmit` pasa con `0` errores.

---

### Ticket `B24-UI-01` — Selector de Formas en Hero, Cambio Reactivo In-Place y Pulido de Tarjetas
- **Departamento:** `03-ui` (UI & Feature Components Engineer)
- **Dependencias:** `B24-DATA-01`, `B24-PLAT-01`.
- **Restricciones:** `≤ 180` LOC por archivo UI, `0` `StyleSheet.create` estáticos con `colors`/`shadows`, `0` colores o textos JSX hardcodeados, `0` `router.push` al cambiar forma, `0` cambios en `PokemonCard`, `elevation: 0` en chips (Android Fabric), `0` `any`, `100%` comentarios bilingües EN/ES.
- **Archivos a crear / modificar:**
  1. **CREAR** `src/features/pokemon-detail/components/PokemonFormSelector.tsx` (`≤ 135` LOC)
  2. **CREAR** `src/features/pokemon-detail/components/PokemonFormSelector.styles.ts` (`≤ 60` LOC, exportando `FORM_SELECTOR_HEIGHT = 48`)
  3. **MODIFICAR** `src/features/pokemon-detail/components/usePokemonDetailParallax.ts` (`≤ 180` LOC)
  4. **MODIFICAR** `src/features/pokemon-detail/components/PokemonDetailContainer.tsx` (`≤ 170` LOC)
  5. **MODIFICAR** `src/features/pokemon-detail/components/PokemonDetailView.tsx` (`≤ 180` LOC — mantener estrictamente bajo techo)
  6. **MODIFICAR** `src/features/pokemon-detail/components/PokemonDetailTabContent.tsx` (`≤ 160` LOC)
  7. **MODIFICAR** `src/features/pokemon-detail/components/PokemonQuickPreviewCard.tsx` (`≤ 150` LOC)
  8. **MODIFICAR** `src/features/favorites/components/FavoritePokemonCard.tsx` y `src/features/home/components/HomeFavoriteCard.tsx`
- **Criterios de aceptación verificables:**
  1. `PokemonFormSelector` retorna `null` cuando `varieties.length <= 1` (`0` nodos DOM, `0` cambio de layout en Pokémon sin variantes).
  2. Cuando `varieties.length >= 2`, el selector se renderiza entre `ghostHeader` y `sheetSurface` (visualmente entre `1 of N` y el borde superior del sheet), con chips horizontales en 1 fila scrollable (`nestedScrollEnabled`), auto-centrado animado al chip activo, `triggerLightImpact()` al cambiar de forma, `ActivityIndicator` sutil solo en el chip `pendingFormId`, y `elevation: 0`.
  3. En `usePokemonDetailParallax`, cuando `hasFormSelector === true`, `defaultVisibleHeader` garantiza `≥ 442dp` en pantallas compactas, `ghostHeaderHeight` resta `FORM_SELECTOR_HEIGHT`, y el selector se desvanece suavemente (`opacity 1 → 0`) con `pointerEvents="none"` antes de alcanzar `topNav`, manteniendo `Back / Shiny / Favorite`, `heroGestureZone` y `FloatingTabBar` 100% libres de colisiones.
  4. En `PokemonDetailContainer`, seleccionar una forma actualiza `selectedFormId` en estado local (**`0` `router.push`**), pasa `{ keepPreviousData: true }` a `usePokemonDetail`, y resetea `selectedFormId = null` si cambia el parámetro de ruta `id`.
  5. En `PokemonDetailView`: `PokemonHeader` muestra `pokemon?.speciesId ?? fallbackId` (`#006`, `#105`), `PokemonDetailHeroGallery` / `useDetailHeroGallery` consumen `pokemon?.id ?? fallbackId` (reseteando índice a `1 of N`), y tanto `activeTab` como `isShiny` se preservan al cambiar variante.
  6. `PokemonDetailTabContent` pasa `currentPokemonId={pokemon.speciesId}` a `<PokemonEvolution />`.
  7. `PokemonQuickPreviewCard` muestra `detail?.speciesId ?? pokemon.id` en el `#ID` del encabezado; `FavoritePokemonCard` y `HomeFavoriteCard` usan `formatPokemonFormName(pokemon.name)` de `@/shared/api`.
  8. Todos los archivos UI modificados/creados cumplen `≤ 180` LOC, `0` errores TypeScript y `0` imports profundos.

---

### Ticket `B24-QA-01` — Gate QA del Ciclo 24 y Suite Matemática/Unitaria Offline (`0` HTTP)
- **Departamento:** `05-qa` (QA & Release Gatekeeper)
- **Dependencias:** `B24-DATA-01`, `B24-PLAT-01`, `B24-UI-01`.
- **Entregable:** `docs/audit/36_CYCLE24_SPECIAL_FORMS_QA.md`.
- **Criterios de aceptación verificables:**
  1. **Checks estructurales Dexter:** `npx tsc --noEmit` (`0` errores), `npx expo-doctor` (`18/18`), `0` dependencias npm nuevas, `0` RN/Expo en `02-data`, `0` `@/features/*` en `src/shared/**`, `0` imports profundos entre features, `0` ciclos DAG, `100%` barrels `.ts` puros (`0` `.tsx`), `≤ 180` LOC en todos los archivos UI tocados/creados, `0` `StyleSheet.create` estáticos con `colors`/`shadows`, `0` colores/textos JSX hardcodeados, `0` `any`, `100%` comentarios bilingües EN/ES.
  2. **Paridad estricta i18n:** script automatizado verificando **`672 / 672`** llaves hoja, `0` strings vacíos y placeholders `{{form}}` idénticos en los 10 idiomas.
  3. **Suite unitaria offline de curaduría (`0` HTTP):** ejecuta `curatePokemonVarieties` y `isExcludedPokemonVariety` contra los 20 casos críticos del catálogo:
     - Charizard (`4`: Original, Mega X, Mega Y, Gigantamax)
     - Marowak (`2`: Original, Alolan — excluye `marowak-totem`)
     - Koraidon (`1`: excluye 4 ride builds → selector oculto) y Miraidon (`1`: excluye 4 ride modes → selector oculto)
     - Pikachu (`2`: Original, Gigantamax — excluye 6 cosplay, 8 gorras, `starter`) y Eevee (`2`: Original, Gigantamax — excluye `starter`)
     - Greninja (`2`: Original, Ash — excluye `battle-bond`) y Rockruff (`1`: excluye `own-tempo`)
     - Zygarde (`3`: 50%, 10%, Complete — excluye 2 `power-construct`)
     - Minior (`8`: Red Meteor + 7 Cores — excluye 6 meteor duplicados)
     - Deoxys (`4`), Rotom (`6`), Giratina (`2`), Shaymin (`2`), Lycanroc (`3`), Necrozma (`4`), Urshifu (`4`), Calyrex (`3`), Ogerpon (`4`), Terapagos (`3`), Tauros (`4`), Bulbasaur (`1`)
     - Caso defensivo: entrada directa por `activePokemonId` excluido conserva su chip sin orfanar el estado activo.
  4. **Suite unitaria offline de etiquetas cortas (`0` HTTP):** ejecuta `formatPokemonFormShortLabel` sobre `25+` slugs verificando `null` en base, sufijos simples, sufijos compuestos (`urshifu-rapid-strike-gmax`, `darmanitan-galar-zen`, `tauros-paldea-aqua-breed`) y especies con guion (`mr-mime-galar`, `farfetchd-galar`, `ho-oh`).
  5. **Suite matemática offline WCAG 2.1 AA (`0` HTTP):** calcula contraste con mezcla alfa real de `lightColors.formSelector` y `darkColors.formSelector` sobre los **18** `colors.types.*` (`36` pares inactivos + `2` activos), certificando **`100% ≥ 4.5:1`**.
  6. **Auditoría estática de navegación, caché y Fabric:** confirma `0` llamadas a `router.push` en el flujo de cambio de forma, uso de `species-v1` vía `ensureQueryData`, alineación `detail-v8` en `Compare` e `IV Check`, `keepPreviousData` desactivado por defecto en `PokemonQuickPreviewModal`, y `elevation: 0` en `PokemonFormSelector.styles.ts`.

---

## 7. Matriz de Validación Manual en Emulador (Android + iOS · Claro y Oscuro)

| # | Escenario de prueba | Plataforma / Tema | Resultado esperado |
|---|---|---|---|
| **M1** | **Cero ruido sin variantes:** abrir Bulbasaur (`#001`) y Koraidon (`#1007`) desde Pokédex | Android & iOS · Claro/Oscuro | El selector de formas **no aparece**; layout, paralaje y `1 of N` idénticos al Ciclo 23 (Koraidon excluye los 4 modos de montura). |
| **M2** | **Cambio multi-forma sin `router.push`:** abrir Charizard (`#006`), cambiar `Original → Mega X → Mega Y → Gigantamax` y pulsar `←` una sola vez | Android & iOS · Claro/Oscuro | Hero actualiza color/tipos (Fuego/Volador → Fuego/Dragón), sprites resetean a `1 of N`, `#ID` sigue en `#006`, título muestra `Charizard (Mega X)`, y un solo toque en `←` vuelve directo al listado de origen. |
| **M3** | **Preservación de pestaña + `isShiny`:** en Charizard activar `☀` (Shiny), ir a pestaña `Stats`, alternar entre `Original`, `Mega X` y `Mega Y`; repetir en `Moves` y `About` | Android · Claro/Oscuro | Permanece en `Stats` (o `Moves`/`About`), conserva modo Shiny activo, actualiza barras de stats, tabla de debilidades, habilidades (`Blaze` → `Tough Claws` → `Drought`) y movimientos sin parpadeo ni pantalla blanca; volver a una forma visitada es instantáneo (`0` HTTP). |
| **M4** | **Entrada bidireccional `10001+`:** abrir `Rayquaza (Mega)` (`10079`) desde **Top Tier** y `Marowak (Alolan)` (`10115`) desde **Types (Ghost/Fire)** | Android · Claro/Oscuro | Hero muestra `#384` / `#105`, el chip `Mega` / `Alolan` viene preseleccionado y centrado; pulsar `Original` cambia a Rayquaza/Marowak base in-place (`marowak-totem` no aparece). |
| **M5** | **Contraste WCAG AA sobre fondos difíciles:** probar Pikachu (`#025`, amarillo Electric → `Original / Gigantamax`), Ninetales (`#038` → `Alolan` Ice/Fairy), Giratina (`#487` Ghost/Dragon) y Umbreon/Darkrai/Hoopa | Android Fabric · Claro & Oscuro | Todos los chips (activo e inactivos) son nítidos y legibles sin halos ni bordes rotos de elevación en Modo Oscuro. |
| **M6** | **Auto-scroll + muchos chips en `360dp`:** abrir Rotom (`#479`, 6 formas) y Deoxys (`#386`, 4 formas) | Android `360dp` | Deslizamiento horizontal fluido sin activar swipe de sprites ni scroll vertical accidental; los chips se centran suavemente al seleccionarse. |
| **M7** | **Paralaje 3 estados + gestos:** en Charizard probar: (1) swipe horizontal en el sprite (`1 of N`), (2) pull-down zoom `1.5×`, (3) expandir hoja hacia arriba hasta colapsar y tocar `←` / `☀` / `♡` | Android & iOS | Cero conflictos entre swipe de sprites y scroll de chips; al expandir la hoja el selector se desvanece suavemente y `topNav` responde al primer toque; `FloatingTabBar` funciona sin regressions. |
| **M8** | **Favoritos, Evolution Chain, `IV Check` y `Quick Preview`:** marcar favorito en `Charizard (Mega X)`, verificar su tarjeta en **Home** y **Favorites**, verificar Charizard resaltado en Evolution Chain, abrir `Open IV Check` desde Mega X, y hacer *long press* en una forma `10001+` en Top Tier | Android · Claro/Oscuro | Favorito persiste con nombre `Charizard (Mega X)` y al abrirlo entra directo en Mega X; Evolution Chain mantiene resaltado Charizard (`#006`); `IV Check` carga Base Stats de Mega X al instante; `Quick Preview` muestra `#ID` nacional y no flashea Pokémon previos. |
| **M9** | **Multi-idioma (10 idiomas):** cambiar idioma a `ES`, `JA`, `KO` y `ZH-Hans` en Home → Menú y reabrir Charizard / Marowak | Android | El chip base muestra `Original` / `元の姿` / `기본` / `原本`, el título combina nombre oficial localizado + forma (`リザードン (Mega X)`), y `0` textos quedan sin traducir. |

---

## 8. Registro de Cierre del Ciclo 24 (`2026-12-26`)
- **`B24-DATA-01`** (`02-data`): ✅ **COMPLETADO** (`381de8c`)
- **`B24-PLAT-01`** (`04-platform`): ✅ **COMPLETADO** (`809dd71`)
- **`B24-UI-01`** (`03-ui`): ✅ **COMPLETADO** (`e4bb5e8`)
- **`B24-QA-01`** (`05-qa`): ✅ **COMPLETADO — APROBADO** (`9b60a5c` · [36_CYCLE24_SPECIAL_FORMS_QA.md](../audit/36_CYCLE24_SPECIAL_FORMS_QA.md))
- **Cierre oficial:** Listo para etiquetar **`blueprint-24-complete`**.
