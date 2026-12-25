# Reporte de Auditoría QA — Ciclo 17 (Filtrado por Temas en Pokémon News) (`B17-QA-01`)

- **Fecha:** 2026-12-24
- **Departamento:** `05-qa` (QA & Release Lead)
- **Rama auditada:** `dept/qa` (alineada con `main` en `aab20a3`)
- **Ticket:** `B17-QA-01` — Gate QA del Ciclo 17 (`docs/architecture/17_BLUEPRINT.md`)
- **Línea base comparada:** `v2.1.0` (`8e0f27d`) / `blueprint-16-complete` (`967946b`)
- **Commits auditados del Ciclo 17:**
  - `e2ddc53` — `docs(architect): create Cycle 17 News Topic Filters blueprint` (`01-architect`)
  - `46bb7cd` — `feat(platform): add Cycle 17 news topic filters and empty-state i18n keys across all 10 locales (B17-PLAT-01)` (`04-platform`)
  - `0a094b5` — `feat(data): add multilingual news topic classifier, articles-v2 cache, and filter hook` (`02-data`)
  - `c20eee5` — `fix(data): type MONOGRAPHIC_PUBLISHERS entries explicitly in newsClassifier` (`02-data`)
  - `aab20a3` — `feat(ui): add Pokemon News topic filter bar, inline card topic badge, and pull-to-refresh (B17-UI-01)` (`03-ui`)
- **Dictamen Final:** 🟢 **APROBADO** (`0` hallazgos bloqueantes)

---

## 1. Resumen Ejecutivo

El Ciclo 17 incorpora en la pantalla completa de **Pokémon News (`/news`)** un sistema de **filtrado determinista por 8 temas + `Todos`** precalculado en la capa de datos (`02-data`), barra horizontal auto-desplazable con conteos reales (`NewsTopicFilterBar`), insignia discreta del tema principal en cada tarjeta (`NewsCard`), *pull-to-refresh* resiliente con estado vacío recuperable en 1 toque y soporte integral en los **10 idiomas oficiales**.

Todos los criterios técnicos y de calidad exigidos por `docs/architecture/17_BLUEPRINT.md` y `AGENTS.md` aprobaron sin hallazgos bloqueantes:
- **Salud CLI y cero dependencias nuevas:** `npx tsc --noEmit` (`0` errores), `npx -y expo-doctor --verbose` (`18/18 checks passed`) y **0 cambios** en `package.json`, `package-lock.json` y `app.json` desde `v2.1.0`.
- **Arquitectura limpia y cero impacto en Home:** `HomeContainer.tsx`, `HomeView.tsx` y `PokemonNewsSheet.tsx` permanecen sin cambios (`0` carga extra en Inicio), **46/46 barrels `.ts` puros**, DAG sin ciclos, `0` regex en componentes UI, caché versionada `articles-v2` activa y todos los archivos UI del Ciclo 17 ≤ `180` LOC (máximo `142` LOC).
- **Paridad estricta en 10 idiomas (`530/530`):** 10/10 diccionarios JSON idénticos, `0` vacías, placeholders idénticos y **13/13** llaves nuevas consumidas literalmente (`0` huérfanas).
- **Precisión del clasificador y smoke test RSS en vivo:** `7/7 PASS` en suite offline (`40` titulares en 9 idiomas, `2.09 ms` para 100 artículos, `0` llamadas HTTP) + **100%** de clasificación válida sobre **306 artículos reales en vivo** de Google News RSS (`en-US`: `101`, `es-ES`: `100`, `ja-JP`: `105`).

---

## 2. Verificación CLI, Dependencias y Alcance de Cambios

| Control | Comando / Referencia | Resultado | Estado |
| :--- | :--- | :--- | :---: |
| Compilación TypeScript | `npx tsc --noEmit` | Exit `0` — `0` errores en todo el proyecto | ✅ |
| Salud Expo SDK 54 | `npx -y expo-doctor --verbose` (`v1.21.9`) | `18/18 checks passed. No issues detected!` | ✅ |
| Dependencias externas desde `v2.1.0` | `git diff v2.1.0..HEAD --stat -- package.json package-lock.json app.json` | Salida vacía — **0 dependencias nuevas** | ✅ |
| Aislamiento del Home y resto de módulos | `git diff v2.1.0..HEAD --stat` | `30` archivos tocados (`news/`, `colors.ts`, `10` locales, `d.ts`, `docs/`); `0` cambios en `HomeContainer`, `HomeView`, `PokemonNewsSheet`, `app/`, `pokedex/`, `pokemon-detail/`, `items/`, `compare/`, `favorites/`, `top-tier/`, `legal/` | ✅ |

---

## 3. Auditoría AST, Arquitectura, Tema Claro/Oscuro y Límites LOC

Ejecutada sobre **264 archivos** (`90` `.tsx`) en `src/` y `app/`:

### 3.1 Controles Estáticos y Fronteras Departamentales

| Regla auditada | Resultado | Estado |
| :--- | :--- | :---: |
| Barrels `.ts` puros en `src/` | **46/46** `index.ts` (`0` `index.tsx`) | ✅ |
| Privacidad de componentes y servicios en `src/features/news/` | `components/index.ts` expone solo `NewsListContainer` y `PokemonNewsSheet`; `NewsTopicFilterBar`, `NewsCard`, `NewsFeedView`, `*.styles.ts`, `services/` y DTOs RSS permanecen privados | ✅ |
| Grafo de dependencias entre features (DAG) | `0` ciclos en los 9 features (`news` tiene `0` dependencias salientes hacia otros features) | ✅ |
| RegEx o lógica de clasificación en `src/features/news/components/` | `0` literales RegEx / `new RegExp` (clasificación 100% precalculada en `02-data`) | ✅ |
| Caché persistida versionada (`usePokemonNews.ts`) | Segmento `'articles-v2'` activo (`queryKey: [...queryKeys.news, 'articles-v2', effectiveLocale.cacheKey]`) + `isRefetching` expuesto | ✅ |
| Imports de `react-native` / `expo-*` en `02-data` (`news/services`, `hooks`, `types`) | `0` ocurrencias | ✅ |
| Imports de `../services` en `src/features/news/components/` | `0` ocurrencias | ✅ |
| Uso de `any` explícito (`src/` y `app/`) | `0` ocurrencias | ✅ |
| Colores hardcodeados fuera de `src/shared/theme/colors.ts` | `0` ocurrencias | ✅ |
| Paridad claro/oscuro de tokens `newsTopics` (`9/9`) | Definidos en `ColorPalette`, `lightColors` y `darkColors` (`all`, `general`, `tcg`, `games`, `anime`, `magazines`, `deals`, `competitive`, `other`) | ✅ |
| Textos JSX visibles hardcodeados (análisis AST) | `0` hallazgos | ✅ |
| Deep imports entre features o hacia `src/shared/*` interno | `0` ocurrencias | ✅ |
| Uso exclusivo de `expo-image` (`0` `Image` de `react-native`) | Cumplido (`NewsCard` usa `expo-image` con `recyclingKey` y `cachePolicy="memory-disk"`) | ✅ |
| Comentarios bilingües EN/ES en los 18 archivos de código del Ciclo 17 | `100%` (`0` comentarios monolingües ni desbalances EN/ES) | ✅ |

### 3.2 Conteo LOC de Archivos UI del Ciclo 17 (Límite ≤ 180 LOC)

| Archivo | LOC | Límite | Estado |
| :--- | :---: | :---: | :---: |
| `src/features/news/components/NewsFeedView.tsx` | `142` | `≤ 180` | ✅ |
| `src/features/news/components/NewsTopicFilterBar.tsx` | `129` | `≤ 180` | ✅ |
| `src/features/news/components/NewsCard.tsx` | `98` | `≤ 180` | ✅ |
| `src/features/news/components/NewsCard.styles.ts` | `87` | `≤ 180` | ✅ |
| `src/features/news/components/NewsListContainer.tsx` | `62` | `≤ 180` | ✅ |
| `src/features/news/components/NewsTopicFilterBar.styles.ts` | `62` | `≤ 180` | ✅ |
| `src/features/news/components/NewsFeedView.styles.ts` | `27` | `≤ 180` | ✅ |

---

## 4. Paridad Multi-Idioma (`530/530`) y Consumo Literal en 10 Idiomas

### 4.1 Conteo Exacto en los 10 Diccionarios JSON

| Idioma | Archivo | Llaves hoja | Faltantes / Sobrantes | Vacías | Placeholders `{{...}}` | Estado |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| English | `en.json` | `530` | `0 / 0` | `0` | Base | ✅ |
| Español | `es.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| Português | `pt.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| Français | `fr.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| Deutsch | `de.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| Italiano | `it.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| 日本語 | `ja.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| 한국어 | `ko.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| 简体中文 | `zh-Hans.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |
| 繁體中文 | `zh-Hant.json` | `530` | `0 / 0` | `0` | Idénticos | ✅ |

### 4.2 Consumo Literal de las 13 Llaves Nuevas del Ciclo 17 (`0` Huérfanas)

| Llave i18n | Consumo real en código | Placeholders | Estado |
| :--- | :--- | :--- | :---: |
| `news.topics.all` | `NewsTopicFilterBar.tsx:21`, `NewsFeedView.tsx:19` | — | ✅ |
| `news.topics.general` | `NewsTopicFilterBar.tsx:21`, `NewsFeedView.tsx:19`, `NewsCard.tsx:17` | — | ✅ |
| `news.topics.tcg` | `NewsTopicFilterBar.tsx:21`, `NewsFeedView.tsx:19`, `NewsCard.tsx:18` | — | ✅ |
| `news.topics.games` | `NewsTopicFilterBar.tsx:22`, `NewsFeedView.tsx:20`, `NewsCard.tsx:19` | — | ✅ |
| `news.topics.anime` | `NewsTopicFilterBar.tsx:22`, `NewsFeedView.tsx:20`, `NewsCard.tsx:20` | — | ✅ |
| `news.topics.magazines` | `NewsTopicFilterBar.tsx:22`, `NewsFeedView.tsx:20`, `NewsCard.tsx:21` | — | ✅ |
| `news.topics.deals` | `NewsTopicFilterBar.tsx:23`, `NewsFeedView.tsx:21`, `NewsCard.tsx:22` | — | ✅ |
| `news.topics.competitive` | `NewsTopicFilterBar.tsx:23`, `NewsFeedView.tsx:21`, `NewsCard.tsx:23` | — | ✅ |
| `news.topics.other` | `NewsTopicFilterBar.tsx:23`, `NewsFeedView.tsx:21`, `NewsCard.tsx:24` | — | ✅ |
| `news.filters.filterChipA11y` | `NewsTopicFilterBar.tsx:94` | `{{topic}}`, `{{count}}` | ✅ |
| `news.filters.emptyTitle` | `NewsFeedView.tsx:112` | `{{topic}}` | ✅ |
| `news.filters.emptySubtitle` | `NewsFeedView.tsx:113` | — | ✅ |
| `news.filters.resetAction` | `NewsFeedView.tsx:115-116` | — | ✅ |

> **Reutilización limpia:** `news.title`, `news.empty`, `news.error` y `common.retry` se reutilizan sin duplicación. Las etiquetas de chips en los 10 idiomas son concisas y naturales (`All`/`Todos`/`Tous`/`Alle`/`Tutte`/`すべて`/`전체`/`全部`, `TCG`/`JCC`/`GCC`/`ポケカ`/`卡牌`).

---

## 5. Suite Offline del Clasificador (`7/7 PASS`, `2.09 ms`, `0` HTTP)

Ejecutada sobre los módulos reales (`newsClassifier.ts`, `news.adapter.ts`, `useNewsTopicFilter.ts`) con espías en `globalThis.fetch`, `http.request` y `https.request`:

| # | Escenario verificado | Validaciones clave | Resultado |
| :-: | :--- | :--- | :---: |
| 1 | Precisión multilingüe (`40` titulares × `8` temas × `9` idiomas) | Cobertura completa de `tcg`, `games`, `competitive`, `anime`, `magazines`, `deals`, `general` y `other` en `en`, `es`, `pt`, `fr`, `de`, `ja`, `ko`, `zh-Hans` y `zh-Hant`; 100% exactitud en `primaryTopic` y `topics.length` en `1..2`. | ✅ PASS |
| 2 | Noticias transversales multi-tema sin duplicar en `Todos` | *"25% off Pokémon TCG Booster Box Deal"* (`deals`+`tcg`), *"Pokémon TCG Regional Championships"* (`competitive`+`tcg`) y *"Pokémon Horizons Anime Mystery Gift Code for Scarlet & Violet"* (`anime`+`games`) aparecen en ambos filtros y exactamente `1` vez en `'all'`. | ✅ PASS |
| 3 | Guardias anti-falsos-positivos | `"New Pikachu Plush Revealed - VGC"` → `other` (≠ `competitive`); `"Pokémon Horizons Episode 80 Preview - GameSpot"` → `anime` (≠ `games`); `"Ideal gift guide"` ≠ `deals`; `"set to release"` ≠ `tcg`; `"Pikachu goes on tour"` ≠ `games`; `"Promo Card"` → `tcg` (≠ `deals`); guion interno `"Z-A"` preservado. | ✅ PASS |
| 4 | Sanitización HTML/entidades y `<category>` RSS | Decodificación de `&eacute;`, `&amp;`, `&#39;`, eliminación de `<script>`/`<a>`/`<font>`; categorías genéricas (`"News"`, `"Pokemon"`, `"ニュース"`) ignoradas y categoría específica (`"TCG"`) reconocida. | ✅ PASS |
| 5 | Ocultado de temas vacíos, *pull-to-refresh* y toggle-to-all | `useNewsTopicFilter` oculta temas con `0` artículos; si tras refrescar el tema activo cae a `0`, conserva el chip activo (`deals 0`) hasta `resetFilter()` o re-toque del chip, momento en que vuelve a `'all'` y desaparece el chip vacío. | ✅ PASS |
| 6 | Artículos de respaldo offline en los 10 idiomas | `buildFallbackNewsArticles` clasifica el 100% (`30/30` plantillas en los 10 idiomas) con `primaryTopic` válido (`games`). | ✅ PASS |
| 7 | Rendimiento y cero red | Clasificación + conteo + visibilidad + filtrado de `100` artículos en **`2.09 ms`** (presupuesto `< 15 ms`) con **`0` llamadas HTTP**. | ✅ PASS |

---

## 6. Smoke Test en Vivo contra Fuentes Reales de Google News RSS (`306/306` Artículos)

Se invocó `fetchPokemonNews` directamente contra Google News RSS en vivo en 3 idiomas/escrituras distintas (`en-US`, `es-ES` y `ja-JP`) y se verificó también la degradación limpia al respaldo offline sin red:

| Locale RSS | Artículos vivos | Tiempo | Inválidos / Sin tema / HTML residual | Multi-tema (`2` tags) | Distribución por tema (`games / tcg / comp / anime / deals / mag / gen / other`) | Chips visibles |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| `en-US` | `101` | `560 ms` | `0 / 0 / 0` | `5` | `20 / 18 / 3 / 2 / 6 / 1 / 1 / 55` | `9/9` (`all` + 8 temas) |
| `es-ES` | `100` | `639 ms` | `0 / 0 / 0` | `6` | `29 / 31 / 8 / 2 / 0 / 0 / 3 / 33` | `7/9` (oculta `deals` y `magazines` vacíos) |
| `ja-JP` | `105` | `634 ms` | `0 / 0 / 0` | `1` | `4 / 11 / 0 / 4 / 0 / 1 / 0 / 86` | `6/9` (oculta `competitive`, `deals` y `general` vacíos) |
| **Total vivo** | **`306`** | — | **`0` (`100%` válidos)** | **`12`** | Cobertura orgánica verificada en vivo | Dinámicos sin chips muertos |

> **Validaciones destacadas en vivo:**
> - En `ja-JP`, un titular real de merchandising navideño publicado por `ファミ通` (`"『ポケモン』30周年記念一番くじが本日（12/25）再発売... - ファミ通"`) fue clasificado correctamente como `other` sin falso positivo hacia `magazines` gracias a `splitHeadlineAndPublisher`.
> - En `en-US`, `"The Pokémon TCG Charizard ex Special Collection is 27% off at Amazon — and packs five Scarlet & Violet boosters - Mashable"` recibió clasificación multi-tema `['tcg', 'games']`, apareciendo en ambos filtros y una sola vez en `All`.
> - **Observación no bloqueante (mejora opcional futura):** En inglés, titulares que usan `"Pokemon card"` / `"Pokemon cards"` sin `"TCG"` o `"trading card"` (ej. noticias de robos/falsificaciones de cartas en BBC/KDVR) caen actualmente en `other` por diseño conservador; puede evaluarse ampliar la regla en un ciclo futuro si se desea agruparlos en `tcg`.

---

## 7. Matriz de Validación Manual en Emulador (Android / iOS)

*(Guía paso a paso para la validación final del usuario antes de cerrar con el tag `blueprint-17-complete`)*

| # | Escenario | Pasos a ejecutar | Resultado esperado |
| :-: | :--- | :--- | :--- |
| **1** | **Filtrado inmediato y auto-scroll en `360dp`** | Entrar a **Pokémon News (`/news`)**. Tocar distintos chips visibles (`Juegos`, `TCG`, `Competitivo`, etc.), desplazarse a los últimos chips horizontales y volver a tocar el chip activo. | El listado cambia al instante (`0 ms`, sin spinners), hace scroll suave al tope, la barra horizontal centra automáticamente el chip activo y volver a tocar el chip activo regresa limpiamente a `Todos`. |
| **2** | **Insignia discreta y Home sin sobrecarga** | Revisar las tarjetas en `/news` y regresar al **Home** abriendo la hoja inferior `PokemonNewsSheet`. | Cada tarjeta muestra la píldora discreta del tema principal junto a la fecha sin aumentar la altura; el Home y su hoja rápida conservan su diseño ligero **sin** barra de filtros. |
| **3** | ***Pull-to-refresh* y cambio de idioma conservando filtro** | En `/news`, activar un tema específico y hacer *pull-to-refresh*. Luego cambiar el idioma de la app desde el selector del Home (ej. `EN` → `ES` → `JA`) y volver a `/news`. | El *pull-to-refresh* mantiene el tema seleccionado (y si llegara a quedar en `0`, muestra el estado vacío amable con botón **Ver todas las noticias**). Al cambiar de idioma, chips, conteos, insignias y accesibilidad se traducen de inmediato. |
| **4** | **Contraste claro/oscuro, enlaces y cero regresiones** | Verificar legibilidad de chips activos/inactivos e insignias en modo claro y oscuro, abrir al menos 1 enlace externo y hacer un recorrido rápido por Home, Buscador (Ciclo 16), Comparativa (Ciclo 15), Encuentros (Ciclo 14) y Objetos (Ciclo 13). | Contraste limpio en ambos temas, apertura correcta del navegador externo y `0` regresiones visuales o funcionales en ciclos anteriores. |

---

## 8. Dictamen por Departamento

| Departamento | Ticket | Evaluación | Dictamen |
| :--- | :--- | :--- | :---: |
| `04-platform` | `B17-PLAT-01` | Paridad `530/530` en los 10 idiomas, placeholders idénticos, `0` vacías, etiquetas breves para `360dp`, `0` deps nuevas. | 🟢 APROBADO |
| `02-data` | `B17-DATA-01` | Motor determinista multilingüe (`2.09 ms`/100 ítems), anti-falsos-positivos verificado offline y en vivo (`306/306`), caché `articles-v2` y hook fachada `useNewsTopicFilter` con `0` RN/Expo. | 🟢 APROBADO |
| `03-ui` | `B17-UI-01` | Tokens `newsTopics` (`9/9` claro/oscuro), `NewsTopicFilterBar` con auto-scroll y háptica, insignia inline en `NewsCard`, *pull-to-refresh* y estado vacío en `/news`, `0` cambios en Home, todos ≤ `142` LOC. | 🟢 APROBADO |
| **Gate Global** | **`B17-QA-01`** | **0 errores TS, 18/18 Expo Doctor, 0 deps nuevas, 46/46 barrels `.ts`, 530/530 i18n, 7/7 offline + 306/306 RSS vivo.** | **🟢 APROBADO** |

---

## 9. Declaración de Jurisdicción QA

En estricto cumplimiento de `.agent/departments/05-qa.md` y `AGENTS.md`, esta auditoría se ejecutó en modo de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único archivo creado en el repositorio es este reporte en `docs/audit/26_CYCLE17_NEWS_TOPIC_FILTERS_QA.md`.
