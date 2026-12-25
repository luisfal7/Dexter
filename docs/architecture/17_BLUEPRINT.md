# 17 — Blueprint del Ciclo 17: Filtrado por Temas (Tags/Chips) en Pokémon News (`B17-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-24 (Track 1 completado y validado)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) · [12_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/12_BLUEPRINT.md) · [13_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/13_BLUEPRINT.md) · [14_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/14_BLUEPRINT.md) · [15_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/15_BLUEPRINT.md) · [16_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/16_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 17:** Prefijo único **`B17-`** (`B17-DATA-01`, `B17-PLAT-01`, `B17-UI-01`, `B17-QA-01`)

---

## 1. Objetivo y Estrategia en 1 Track Cohesivo

Dotar a la pantalla completa de **Pokémon News (`/news`)** de un **sistema de filtrado por temas (chips/tags)** instantáneo, preciso y liviano —con clasificación determinista precalculada en la capa de datos (`02-data`), barra horizontal de chips escaneable con auto-desplazamiento, etiqueta visual discreta en cada tarjeta, *pull-to-refresh* resiliente y soporte completo para los **10 idiomas oficiales**—, manteniendo **0 dependencias npm nuevas**, **0 llamadas de red adicionales**, **0 cambios ni sobrecarga en el Home** y **46/46 barrels `.ts` puros**.

### Justificación de Estructura en 1 Único Track
Todo el requerimiento está estrictamente contenido dentro de `src/features/news/` (más `colors.ts` y los 10 diccionarios JSON): `0` rutas nuevas (`app/news/index.tsx` ya existe), `0` endpoints nuevos, `0` dependencias npm nuevas y solo `13` llaves i18n nuevas (`517 → 530`). Un único Track vertical (`B17-DATA-01` + `B17-PLAT-01` en paralelo → `B17-UI-01` → `B17-QA-01`) entrega el motor determinista, la UX completa y su verificación de precisión sobre feeds reales sin fragmentación innecesaria.

### Índice de Tracks del Ciclo 17

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Taxonomía de `8` temas + `Todos` · Clasificador determinista multilingüe precalculado (`newsClassifier.ts`) + versión de caché `articles-v2` + hook fachada `useNewsTopicFilter` + barra horizontal auto-desplazable `NewsTopicFilterBar` + insignia discreta en `NewsCard` + *pull-to-refresh* y estado vacío con retorno en 1 toque | **P0** | `B17-DATA-01`, `B17-PLAT-01`, `B17-UI-01`, `B17-QA-01` | ✅ **COMPLETADO** (`2026-12-24` · [26_CYCLE17_NEWS_TOPIC_FILTERS_QA.md](../audit/26_CYCLE17_NEWS_TOPIC_FILTERS_QA.md) · commits `46bb7cd` `B17-PLAT-01`, `0a094b5`+`c20eee5` `B17-DATA-01`, `aab20a3` `B17-UI-01`) |

---

## 2. Auditoría Previa en Solo Lectura del Módulo Actual de News

Se inspeccionaron todos los archivos de `src/features/news/` (`types/`, `services/`, `hooks/`, `components/`, `index.ts`), `app/news/index.tsx`, `src/shared/types/react-native-rss-parser.d.ts`, `src/shared/api/{queryClient,pokeApiHelpers}.ts`, `src/shared/theme/colors.ts`, `src/features/home/components/HomeContainer.tsx` y `src/features/items/components/ItemsCategoryBar.tsx`:

1. **Fuente RSS real, volumen habitual y estructura de campos (`news.service.ts`, `news.dto.ts`, `react-native-rss-parser.d.ts`):**
   - Dexter consume **Google News RSS Search** (`https://news.google.com/rss/search?q={query}&hl={hl}&gl={gl}&ceid={ceid}`) con **cascada de 3 niveles**: RSS localizado al idioma efectivo del usuario (10 idiomas con consultas específicas: `Pokemon`, `ポケモン`, `포켓몬`, `宝可梦`, `寶可夢`) → respaldo remoto `en-US` → 3 plantillas estáticas localizadas offline (`FALLBACK_TEMPLATES_BY_LANGUAGE`).
   - Cada petición devuelve típicamente **`~50–100` entradas** con ventana `staleTime: 15 min` y persistencia offline en `AsyncStorage` (`gcTime: 72h`).
   - **Realidad de los campos RSS de Google News:**
     - `title`: formato habitual `"Titular de la noticia - Nombre del Medio"` (ej. `"New Pikachu Plush Revealed - VGC"` o `"Pokémon TCG Expansion Revealed - PokeBeach"`).
     - `description`: contiene fragmentos HTML (`<a href="...">...</a>`, `<font>`, `<ol><li>`) y entidades codificadas (`&amp;`, `&quot;`, `&#39;`, `&nbsp;`), repitiendo con frecuencia el titular.
     - `categories`: Google News RSS casi siempre omite `<category>` (devolviendo `[]`), aunque `react-native-rss-parser` lo extrae cuando existe. Actualmente ni `react-native-rss-parser.d.ts` ni `RssFeedItemDto` declaran `categories?: { name?: string }[]`, y `adaptRssItemToNewsArticle` descarta tanto `description` como `categories`.
   - **Implicación crítica para el clasificador:** Dado que el feed llega **en cualquiera de los 10 idiomas activos**, un clasificador solo en inglés fallaría para usuarios en español, portugués, francés, alemán, italiano, japonés, coreano o chino. El motor debe combinar señales en inglés/términos universales de Pokémon + vocabulario de los 10 idiomas + soporte opcional de `<category>` cuando exista.
2. **Puntos reales de montaje de noticias en Dexter (alcance limpio sin recargar el Home):**
   - **Home (`PokemonNewsSheet.tsx` en `HomeContainer.tsx:129`):** hoja inferior desplegable que consume `usePokemonNews(10)` y renderiza `NewsCard` (`variant="sheetItem"`). **No debe incorporar barra de filtros ni estado de filtrado** para preservar la ligereza del Home.
   - **Pantalla completa (`/news` → `app/news/index.tsx` → `NewsListContainer.tsx` → `NewsFeedView.tsx`):** consume `usePokemonNews()` completo (`~50–100` ítems). Actualmente `NewsListContainer` (`37` LOC) y `NewsFeedView` (`94` LOC) no cuentan con filtros, *pull-to-refresh* ni estado de error con reintento. Toda la experiencia de filtrado vive **exclusivamente en `/news`**.
   - **Beneficio limpio en `NewsCard`:** mostrar la insignia compacta del tema principal (`primaryTopic`) inline junto a la fecha de publicación añade **`0 px` de altura extra** y ofrece transparencia inmediata tanto en `/news` como en la vista previa del Home sin modificar `PokemonNewsSheet.tsx`.
3. **Migración segura de caché persistida (`usePokemonNews.ts:28`):**
   - `queryKey` actual es `[...queryKeys.news, 'articles', effectiveLocale.cacheKey]`, persistido 72 h en `AsyncStorage`.
   - Elevar la clave a **`[...queryKeys.news, 'articles-v2', effectiveLocale.cacheKey]`** invalida limpiamente artículos cacheados sin `primaryTopic`/`topics`, evitando cualquier `undefined` en dispositivos ya instalados.

---

## 3. Taxonomía Final y Motor de Clasificación Determinista (`newsClassifier.ts`)

### 3.1 Taxonomía Canónica (`8` Temas + `Todos`)

```typescript
export type NewsTopicId =
    | 'general'
    | 'tcg'
    | 'games'
    | 'anime'
    | 'magazines'
    | 'deals'
    | 'competitive'
    | 'other';

export type NewsTopicFilter = 'all' | NewsTopicId;
```

- **Orden curado de chips en la barra:** `['all', 'games', 'tcg', 'competitive', 'anime', 'deals', 'magazines', 'general', 'other']` — coloca los temas de mayor interés e intención al principio para que los primeros 3–4 chips visibles en `360dp` sean inmediatamente accionables.
- **Soporte multi-tema con un único tema principal visual:**
  - Cada `NewsArticle` almacena:
    - `readonly topics: readonly NewsTopicId[]` (**1 a 2** temas coincidentes; nunca vacío).
    - `readonly primaryTopic: NewsTopicId` (`topics[0]`, el tema de mayor puntaje/especificidad mostrado en la etiqueta compacta de `NewsCard`).
  - **En `Todos` (`'all'`):** cada noticia aparece **exactamente una vez** (cero duplicados).
  - **En cualquier filtro específico:** filtra por `article.topics.includes(selectedTopic)`. Así una noticia como *"Descuento del 25% en cajas de Pokémon TCG"* obtiene `topics: ['deals', 'tcg']` y aparece en **Descuentos** y en **TCG** mostrando una sola etiqueta limpia en la tarjeta.
  - **Cero noticias huérfanas o invisibles:** si ningún tema específico (`tcg`, `games`, `anime`, `magazines`, `deals`, `competitive`) alcanza umbral, se evalúan señales de **`general`** (anuncios oficiales, *Pokémon Presents*, *Pokémon Day*, comunicados de *The Pokémon Company*); todo lo restante (merchandising, peluches, colaboraciones, eventos presenciales o miscelánea) cae de forma incondicional en **`other`**. El **100%** de los artículos queda siempre clasificado.

### 3.2 Ingeniería Anti-Falsos-Positivos del Clasificador (`0` RegEx en UI)

El clasificador vive en `src/features/news/services/newsClassifier.ts` (TypeScript puro, `0` imports de RN/Expo, `0` deps nuevas) y se ejecuta **una sola vez** al adaptar el feed en `adaptRssFeedToNewsArticles` y `buildFallbackNewsArticles`:

1. **Sanitización previa de entrada (`stripHtmlAndDecodeEntities`):**
   - Elimina etiquetas HTML (`<[^>]+>` → espacio) y decodifica entidades (`&amp;`, `&quot;`, `&#39;`, `&apos;`, `&nbsp;`, `&lt;`, `&gt;`, numéricas `&#\d+;`).
   - Normaliza acentos y mayúsculas reutilizando `normalizeSearchText` de `@/shared/api` (NFD + eliminación de diacríticos, preservando escrituras CJK y Hangul).
2. **Separación de titular y medio en Google News (`splitHeadlineAndPublisher`):**
   - **Problema crítico prevenido:** Google News anexa `" - Nombre del Medio"` al final del título. Sin separarlo, `"New Pikachu Plush - VGC"` (*Video Games Chronicle*) se clasificaría falsamente como **Competitivo**, y `"Pokémon Horizons Episode 80 - GameSpot"` como **Videojuegos**.
   - **Solución:** Se separa el segmento final `" - <Publisher>"` cuando existe un cuerpo de titular válido:
     - `headline` (peso **×3**): fuente principal de reglas.
     - `categories` (peso **×3**): se evalúan los `<category>` del RSS si existen, descartando categorías genéricas sin señal (`pokemon`, `news`, `noticias`, `general`, `entertainment`).
     - `description` (peso **×1**): solo aporta señal tras limpiar HTML y eliminar la repetición literal del titular que suele inyectar Google News.
     - `publisher` (peso **×2**): evaluado **únicamente** contra una lista blanca estricta de medios monográficos inequívocos (`pokebeach`, `tcgplayer`, `justinbasil`, `pokeguardian` → `tcg`; `victory road`, `limitless` → `competitive`; `anime news network`, `crunchyroll` → `anime`; `corocoro` → `magazines`; `slickdeals`, `deku deals` → `deals`) — **nunca** dispara reglas genéricas como `vgc` o `game` desde el nombre del medio.
3. **Reglas precompiladas con límites de palabra (Latin) y tokens exactos (CJK):**
   - Todas las expresiones regulares se compilan **una sola vez al cargar el módulo** (`< 5 ms` para 100 artículos).
   - Palabras cortas y siglas latinas (`tcg`, `jcc`, `gcc`, `vgc`, `wcs`, `dlc`, `deal`, `deals`, `sale`, `promo`, `manga`, `anime`, `corocoro`) exigen límites de palabra alfanuméricos para evitar falsos positivos (`ideal` ≠ `deal`, `set to release` ≠ `tcg set`, `go` solo dentro de `pokemon go`).
   - **Cobertura de señales por tema (inglés + 9 idiomas restantes):**
     - **`tcg`:** `tcg`, `jcc`, `gcc`, `trading card`, `booster`, `elite trainer box`, `etb`, `card set`, `expansion`, `deck`, `pokebeach`, `cartas`, `sobres`, `baraja`, `sammelkartenspiel`, `ポケカ`, `カードゲーム`, `拡張パック`, `포켓몬 카드`, `集换式卡牌`, `集換式卡牌`, `宝可梦卡`.
     - **`games`:** `scarlet`, `violet`, `escarlata`, `purpura`, `legends z-a`, `leyendas`, `nintendo switch`, `switch 2`, `pokemon go`, `pokemon unite`, `pokemon sleep`, `pokemon masters`, `cafe remix`, `tcg pocket`, `mystery gift`, `regalo misterioso`, `dlc`, `patch`, `update`, `raid`, `community day`, `dia de la comunidad`, `pokedex`, `videojuego`, `videogame`, `spiele`, `jeu video`, `スカーレット`, `バイオレット`, `レジェンズ`, `ポケモンgo`, `ポケポケ`, `스칼렛`, `바이올렛`, `레전즈`, `朱`, `紫`, `传说`, `傳說`, `游戏`, `遊戲`.
     - **`competitive`:** `vgc`, `play! pokemon`, `play pokemon`, `worlds`, `world championships`, `regional championships`, `international championships`, `euic`, `naic`, `laic`, `ocic`, `tournament`, `metagame`, `regulation`, `campeonato`, `mundial`, `torneo`, `competitivo`, `turnier`, `meisterschaft`, `tournoi`, `大会`, `選手権`, `チャンピオンシップス`, `wcs`, `대회`, `월드챔피언십`, `锦标赛`, `錦標賽`, `世锦赛`, `世錦賽`.
     - **`anime`:** `anime`, `pokemon horizons`, `horizontes`, `episode`, `episodio`, `movie`, `pelicula`, `film`, `trailer`, `netflix`, `streaming`, `ash ketchum`, `liko`, `roy`, `anipoke`, `アニメ`, `アニポケ`, `映画`, `애니메이션`, `포켓몬 호라이즌`, `动画`, `動畫`, `剧场版`, `劇場版`.
     - **`magazines`:** `corocoro`, `magazine`, `revista`, `manga`, `famitsu`, `shonen`, `v-jump`, `vjump`, `comic`, `guidebook`, `guia oficial`, `print issue`, `edicion impresa`, `zeitschrift`, `revue`, `コロコロ`, `ファミ通`, `雑誌`, `マンガ`, `漫画`, `잡지`, `만화`, `杂志`, `雜誌`.
     - **`deals`:** `deal`, `deals`, `discount`, `sale`, `save`, `price drop`, `lowest price`, `coupon`, `clearance`, `preorder deal`, `black friday`, `prime day`, `oferta`, `descuento`, `rebaja`, `cupon`, `promocion`, `barato`, `promo`, `solde`, `rabatt`, `angebot`, `sconto`, `sconti`, `セール`, `割引`, `特価`, `値下げ`, `할인`, `특가`, `세일`, `优惠`, `優惠`, `特价`, `特價`, `折扣`.
     - **`general`:** `pokemon company`, `pokemon presents`, `pokemon day`, `official announcement`, `franchise`, `anniversary`, `press release`, `comunicado`, `anuncio oficial`, `aniversario`, `franquicia`, `公式発表`, `ポケモンプレゼンツ`, `포켓몬 프레젠트`, `宝可梦发布会`, `寶可夢發表會`.
     - **`other`:** catch-all incondicional + señales de merchandising (`plush`, `peluche`, `merch`, `funko`, `lego`, `pop-up`, `museum`, `cafe`, `apparel`, `clothing`, `collaboration`, `colaboracion`, `グッズ`, `ぬいぐるみ`).
   - **Regla de selección multi-tema:** se ordenan los temas específicos con puntaje `>= 3` por `(puntaje DESC, prioridadEspecificidad ASC)` donde `competitive > deals > magazines > tcg > anime > games`. Se retiene el top `1`, y se agrega el `2.º` únicamente si su puntaje es `>= 3` y al menos el `50%` del puntaje del `1.º` (máximo 2 temas por artículo).

---

## 4. Experiencia de Usuario Móvil, Decisiones de Producto y Tema Claro/Oscuro

### 4.1 Decisiones de Producto Justificadas

1. **Manejo de temas con `0` noticias en el lote actual (visibilidad dinámica + conteo real):**
   - La barra muestra **`Todos`** (siempre primero con conteo total) seguido **únicamente de los temas que tienen `count > 0`** en el feed actual, cada uno con su conteo discreto (ej. `Juegos 24`, `TCG 15`, `Competitivo 6`, `Ofertas 2`).
   - **Excepción de resiliencia tras *pull-to-refresh*:** si el usuario tenía un tema activo (ej. `Ofertas`) y tras refrescar ese tema cae a `0`, el chip activo **se conserva visible** (`Ofertas 0`) y la lista muestra un estado vacío claro y amable con botón directo de 1 toque **"Ver todas las noticias"** (`resetFilter`). Al volver a `Todos`, el tema vacío desaparece limpiamente.
   - **Beneficio UX:** el usuario descubre en 1 segundo qué temas tienen novedades hoy, nunca pulsa chips vacíos por accidente y nunca percibe un filtro "roto".
2. **Selección única con toggle de retorno a `Todos`:**
   - En móvil con `50–100` artículos y etiquetado multi-tema, la selección única (`1 toque` para filtrar) es más rápida y libre de ambigüedad que multi-selección AND/OR.
   - Tocar el **chip activo** (distinto de `Todos`) regresa automáticamente a `Todos`, al igual que tocar directamente el chip `Todos`.
3. **Estado de sesión efímero en `NewsListContainer` (no persistido en `AsyncStorage`):**
   - Al regresar a Noticias horas después, el usuario espera ver **todas las novedades recientes** (`Todos`) en lugar de quedar atrapado en un filtro antiguo olvidado.
   - Evita crear stores nuevos o escrituras a `AsyncStorage`, sobrevive intacto a *pull-to-refresh* y sobrevive a cambios de idioma en caliente (re-traduciendo chips, insignias y accesibilidad al instante).

### 4.2 Ergonomía Visual (`360dp`, 10 Idiomas, Claro y Oscuro)

```text
┌──────────────────────────────────────────────────────────┐
│  ←   Pokémon News                                        │
├──────────────────────────────────────────────────────────┤
│ [● Todos 54] [🎮 Juegos 22] [🃏 TCG 16] [🏆 Comp. 7] ▸  │ ← Auto-scroll al activo
├──────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────┐ │
│ │ New Pokémon TCG Expansion & Booster Box Deals   [●]  │ │
│ │ [● Ofertas] · Dec 24, 2026                           │ │ ← Badge discreto (0 px extra)
│ └──────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

- **Auto-desplazamiento del chip activo (`NewsTopicFilterBar`):** guarda `{ x, width }` de cada chip vía `onLayout` y centra suavemente el chip seleccionado con `scrollViewRef.current?.scrollTo(...)`, evitando que el filtro activo quede fuera de pantalla en `360dp`.
- **Tokens dedicados en `src/shared/theme/colors.ts` (`newsTopics` con paridad claro/oscuro):**
  - `all`: `#FC6C6D` · `games`: `#2E9E7B` · `tcg`: `#8B5CF6` · `competitive`: `#5B6BE1` · `anime`: `#EC4899` · `deals`: `#E54B4B` · `magazines`: `#D97706` · `general`: `#58ABF6` · `other`: `#6B7280`.
  - En chips activos: fondo sólido `colors.newsTopics[topic]` con tinta blanca `colors.textInverse` (alto contraste en ambos temas).
  - En `NewsCard`: píldora discreta sobre `colors.surfaceMuted` con punto/ícono coloreado `colors.newsTopics[article.primaryTopic]` y texto `colors.textSecondary` (contraste AAA en modo claro y oscuro).
- **Flujo de datos y rendimiento `O(1)`:**

```mermaid
flowchart TD
    RSS["Google News RSS (10 idiomas) / Fallback Offline<br/>fetchPokemonNews (0 peticiones extra · staleTime 15m)"]
    Adapter["news.adapter.ts + newsClassifier.ts (02-data · 1 vez al adaptar)<br/>HTML decode -> splitHeadlineAndPublisher -> reglas precompiladas -> primaryTopic + topics[1..2]"]
    Query["usePokemonNews (TanStack Query · key 'articles-v2' · + isRefetching)"]
    HomeSheet["PokemonNewsSheet (Home · sin barra de filtros · 0 overhead)<br/>NewsCard muestra badge discreto inline (0 px extra)"]
    FilterHook["useNewsTopicFilter (02-data · solo en /news)<br/>selectedTopic · filteredArticles · topicCounts · visibleTopics (0 ms)"]
    NewsScreen["NewsListContainer -> NewsFeedView (/news)<br/>NewsTopicFilterBar (auto-scroll) · FlatList (scrollToTop + pull-to-refresh) · EmptyState CTA"]

    RSS --> Adapter
    Adapter --> Query
    Query --> HomeSheet
    Query --> FilterHook
    FilterHook --> NewsScreen
```

---

## 5. Tickets Atómicos Priorizados — Ciclo 17 (Track 1)

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B17-DATA-01<br/>(02-data — tipos + newsClassifier + adapter + articles-v2 + useNewsTopicFilter)"]
    P1["B17-PLAT-01<br/>(04-platform — 13 llaves en 10 idiomas · 517 -> 530)"]
    U1["B17-UI-01<br/>(03-ui — tokens newsTopics + FilterBar + NewsCard badge + NewsFeedView + pull-to-refresh)"]
    Q1["B17-QA-01<br/>(05-qa — Gate QA Ciclo 17 + precisión del clasificador + smoke test RSS vivo)"]

    D1 --> U1
    P1 --> U1
    U1 --> Q1
```

*(Los tickets `B17-DATA-01` y `B17-PLAT-01` son 100% paralelizables.)*

---

### `B17-DATA-01` — [P0] Taxonomía de Temas, Clasificador Determinista Multilingüe, Caché `articles-v2` y Hook `useNewsTopicFilter`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B17-PLAT-01`)
- **Archivos a crear/modificar:**
  - `src/shared/types/react-native-rss-parser.d.ts` *(añadir `categories?: { name?: string }[]` opcional en `RSSItem`)*
  - `src/features/news/types/news.dto.ts` *(añadir `RssCategoryDto` y `categories?: RssCategoryDto[]` en `RssFeedItemDto`)*
  - `src/features/news/types/news.types.ts` y `types/index.ts` *(exportar `NewsTopicId`, `NewsTopicFilter`, `NewsTopicCounts`, `ORDERED_NEWS_TOPICS`, `ORDERED_NEWS_TOPIC_FILTERS` y extender `NewsArticle` con `readonly primaryTopic: NewsTopicId` y `readonly topics: readonly NewsTopicId[]`)*
  - `src/features/news/services/newsClassifier.ts` *(nuevo — TypeScript puro: `stripHtmlAndDecodeEntities`, `splitHeadlineAndPublisher`, `classifyNewsArticle`, `filterArticlesByTopic`, `countArticlesByTopic`, `getVisibleNewsTopics` con reglas precompiladas en los 10 idiomas, límites de palabra, lista blanca de medios monográficos y garantía de `1..2` temas con catch-all `'other'`)*
  - `src/features/news/services/news.adapter.ts` y `services/index.ts` *(precalcular `primaryTopic` y `topics` dentro de `adaptRssItemToNewsArticle` y `buildFallbackNewsArticles`; exportar helpers puros del clasificador desde `services/index.ts`)*
  - `src/features/news/hooks/usePokemonNews.ts` *(elevar queryKey a `[...queryKeys.news, 'articles-v2', effectiveLocale.cacheKey]` y añadir `isRefetching: boolean` a `UsePokemonNewsReturn`, manteniendo firma `usePokemonNews(limit?: number)` 100% retrocompatible)*
  - `src/features/news/hooks/useNewsTopicFilter.ts` y `hooks/index.ts` *(nuevo hook fachada que encapsula `selectedTopic`, `filteredArticles`, `topicCounts`, `visibleTopics`, `selectTopic` con toggle a `'all'` al pulsar el chip activo y `resetFilter`)*
- **Criterios de aceptación:**
  - `classifyNewsArticle` precalcula `primaryTopic` y `topics` (`1..2` elementos) una sola vez en `02-data`, jamás en render UI.
  - Previene falsos positivos de sufijo de medio (`"Pikachu Plush - VGC"` ≠ `competitive`; `"Anime Episode - GameSpot"` ≠ `games`) y de subcadenas (`"ideal"` ≠ `deals`, `"set to release"` ≠ `tcg`).
  - Soporta titulares en inglés y en los 9 idiomas restantes, `<category>` RSS cuando exista, HTML/entidades codificadas y artículos multi-tema (`TCG + Deals`, `TCG + Competitive`, `Anime + Games`).
  - `0` peticiones HTTP adicionales, `0` imports RN/Expo en `02-data`, `0` `any`, `npx tsc --noEmit` limpio, **46/46 barrels `.ts` puros** y **100% comentarios EN/ES**.

---

### `B17-PLAT-01` — [P0] Diccionario de Temas y Filtros de Noticias en los 10 Idiomas Oficiales (`517 → 530`)
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B17-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica (reutilizando `news.title`, `news.empty`, `news.error` y `common.retry` sin duplicar):**
  - Añadir exactamente **13 llaves nuevas** bajo `news` con paridad estricta en los **10 diccionarios JSON** (`517 + 13 = 530` llaves hoja):
    - `news.topics`: `all`, `general`, `tcg`, `games`, `anime`, `magazines`, `deals`, `competitive`, `other` *(9 etiquetas concisas y naturales aptas para `360dp`, ej. EN: `"All"`, `"General"`, `"TCG"`, `"Games"`, `"Anime"`, `"Magazines"`, `"Deals"`, `"Competitive"`, `"Other"`; ES: `"Todos"`, `"Generales"`, `"TCG"`, `"Juegos"`, `"Anime"`, `"Revistas"`, `"Ofertas"`, `"Competitivo"`, `"Otros"`)*.
    - `news.filters`:
      - `filterChipA11y` *(`"{{topic}}, {{count}} articles"`)*
      - `emptyTitle` *(`"No news in {{topic}} right now"`)*
      - `emptySubtitle` *(`"Check back later or view all Pokémon news."`)*
      - `resetAction` *(`"Show all news"`)*
- **Criterios de aceptación:**
  - Paridad estricta **530/530 llaves hoja** en los **10 diccionarios JSON**, `0` vacías, placeholders (`{{topic}}`, `{{count}}`) idénticos en los 10 idiomas, etiquetas cortas sin truncamientos molestos en `360dp`, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B17-UI-01` — [P0] Tokens `newsTopics`, Barra `NewsTopicFilterBar`, Insignia en `NewsCard` y Pantalla `/news` con Pull-to-Refresh
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B17-DATA-01`, `B17-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir bloque `newsTopics: { all, general, tcg, games, anime, magazines, deals, competitive, other }` con paridad completa en `ColorPalette`, `lightColors` y `darkColors`)*
  - `src/features/news/components/NewsTopicFilterBar.tsx` y `.styles.ts` *(nuevos, privados, ≤ 140 / ≤ 85 LOC — barra horizontal de chips con ícono `Ionicons`, etiqueta traducida, conteo discreto, auto-scroll al chip activo vía `onLayout` + `scrollTo`, feedback háptico `triggerLightImpact()`, `accessibilityRole="button"`, `accessibilityState={{ selected }}` y `accessibilityLabel` con conteo)*
  - `src/features/news/components/NewsCard.styles.ts` *(nuevo, privado, ≤ 90 LOC — extrae estilos de `NewsCard.tsx` y añade estilos de la fila de metadatos con píldora discreta del tema principal)*
  - `src/features/news/components/NewsCard.tsx` *(≤ 115 LOC — renderiza píldora discreta con punto/color `colors.newsTopics[article.primaryTopic]` + etiqueta traducida inline junto a `formattedDate`, conservando `variant="card" | "sheetItem"` con `0 px` de altura extra)*
  - `src/features/news/components/NewsFeedView.styles.ts` *(nuevo, privado, ≤ 65 LOC)*
  - `src/features/news/components/NewsFeedView.tsx` *(≤ 145 LOC — integra `NewsTopicFilterBar`, `FlatList` con `scrollToOffset({ offset: 0, animated: true })` al cambiar de tema, *pull-to-refresh* `refreshing`/`onRefresh` conservando filtro, estado de error con `common.retry` y estado vacío filtrado con CTA `news.filters.resetAction`)*
  - `src/features/news/components/NewsListContainer.tsx` *(≤ 75 LOC — conecta `usePokemonNews()`, `useNewsTopicFilter(articles)` y `NewsFeedView`)*
- **Criterios de aceptación:**
  - `PokemonNewsSheet.tsx`, `HomeContainer.tsx` y `HomeView.tsx` permanecen **sin modificaciones** (`0` sobrecarga en Home).
  - Todos los archivos UI creados/modificados **≤ 180 LOC**, `0` regex ni lógica de clasificación en componentes UI, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, `expo-image` exclusivo, **46/46 barrels `.ts` puros** (`NewsTopicFilterBar`, `NewsCard`, `NewsFeedView` y `*.styles.ts` privados), `npx tsc --noEmit` limpio y **100% comentarios EN/ES**.

---

### `B17-QA-01` — [P0] Gate QA del Ciclo 17 — Precisión del Clasificador, Rendimiento `O(1)`, Multi-Idioma y Smoke Test RSS Vivo
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B17-UI-01`
- **Entregable:** `docs/audit/26_CYCLE17_NEWS_TOPIC_FILTERS_QA.md`
- **Protocolo de verificación:**
  1. **CLI y dependencias:** `npx tsc --noEmit` (`0` errores), `npx expo-doctor --verbose` (`18/18` checks), `git diff blueprint-16-complete..HEAD -- package.json package-lock.json app.json` (**0 dependencias npm nuevas**).
  2. **Auditoría AST/estática global:** **46/46 barrels `.ts` puros**, DAG `0` ciclos, `0` cambios en `HomeContainer`/`HomeView`/`PokemonNewsSheet`, `0` regex/búsqueda de texto en componentes UI de `news/`, `articles-v2` activo en `usePokemonNews.ts`, todos los UI nuevos/modificados **≤ 180 LOC**, `0` `any`, `0` colores/textos JSX hardcodeados, `0` RN/Expo en `02-data`, `100%` comentarios EN/ES y paridad claro/oscuro de `colors.newsTopics` (`9/9`).
  3. **Paridad multi-idioma (`530/530`):** exactamente **530/530 llaves hoja** en los **10 diccionarios JSON**, `0` vacías, placeholders idénticos y **13/13 llaves nuevas consumidas literalmente** (`0` huérfanas).
  4. **Suite Node offline del clasificador + Smoke test RSS en vivo:**
     - **≥ 25 titulares reales/representativos** en `en`, `es`, `fr`, `de`, `ja`, `ko`, `zh-Hans` cubriendo los **8 temas** (`general`, `tcg`, `games`, `anime`, `magazines`, `deals`, `competitive`, `other`).
     - **Noticias transversales multi-tema:** verificar `topics.length === 2` en *"25% off Pokémon TCG Booster Box"* (`deals` + `tcg`), *"Pokémon TCG Regional Championships"* (`competitive` + `tcg`) y *"Pokémon Horizons anime code for Scarlet & Violet"* (`anime` + `games`), apareciendo en ambos filtros y **1 sola vez** en `Todos`.
     - **Guardias anti-falsos-positivos:** `"New Pikachu Plush - VGC"` ≠ `competitive`; `"Pokémon Horizons Episode - GameSpot"` ≠ `games`; `"Ideal gift guide"` ≠ `deals`; `"Set to release"` ≠ `tcg`.
     - **HTML/entidades y `<category>`:** RSS sin `<category>`, con `<category>` genérico (`"News"`), con `<category>` específico (`"TCG"`) y con HTML/entidades (`&amp;`, `&#39;`, `<a href>`).
     - **Temas con `0` artículos y *pull-to-refresh*:** verificar `getVisibleNewsTopics` ocultando temas con `0` artículos y conservando visible el chip activo si cae a `0` tras refrescar; verificar `100` artículos clasificados en `< 15 ms`.
     - **Smoke test en vivo (`fetchPokemonNews` en `en-US`, `es-ES`, `ja-JP`):** verificar `100%` de artículos con `primaryTopic` válido y `topics.length >= 1` sin errores ni huérfanos.
  5. **Matriz de validación manual en emulador Android / iOS:**
     - **Caso 1 (Filtrado instantáneo y auto-scroll en `360dp`):** Entrar a `/news`, alternar entre chips visibles verificando cambio a `0 ms`, scroll suave al inicio de la lista, auto-centrado del chip activo y retorno a `Todos` tocando de nuevo el chip activo.
     - **Caso 2 (Transparencia en tarjetas y Home limpio):** Verificar etiqueta discreta del tema junto a la fecha en `/news` y en `PokemonNewsSheet` del Home (sin barra de filtros ni recarga visual en Home).
     - **Caso 3 (*Pull-to-refresh* y cambio de idioma):** Aplicar *pull-to-refresh* con un tema activo confirmando que el filtro no se pierde; cambiar idioma de la app confirmando traducción inmediata de chips/insignias/accesibilidad.
     - **Caso 4 (Tema claro/oscuro, estado vacío y cero regresiones):** Comprobar contraste de chips y badges en modo claro y oscuro, apertura de enlaces externos y cero regresiones en Home, Buscador (Ciclo 16), Comparativa (Ciclo 15), Encuentros (Ciclo 14) y Objetos (Ciclo 13).

---

## 6. Criterios de Cierre del Ciclo 17

El Ciclo 17 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. `B17-DATA-01`, `B17-PLAT-01` y `B17-UI-01` hayan aprobado el Gate QA `B17-QA-01` (`docs/audit/26_CYCLE17_NEWS_TOPIC_FILTERS_QA.md`) con `0` errores TS, `18/18` `expo-doctor`, **0 dependencias npm nuevas**, **46/46 barrels `.ts` puros**, **530/530 llaves × 10 idiomas** (`0` huérfanas), suite de precisión del clasificador y smoke tests RSS en verde.
2. El usuario confirme la validación manual en emulador Android/iOS (chips claros sin temas rotos, auto-scroll, badge discreto en tarjetas, *pull-to-refresh* conservando filtro, cambio de idioma en caliente y cero regresiones).
