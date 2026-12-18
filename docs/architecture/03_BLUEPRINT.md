# 03 — Blueprint del Ciclo 3: Experiencia Localizada Global y Plan de Tickets (`B3-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-17 (Track 1 completado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) *(COMPLETADO Y ARCHIVADO)* · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) *(COMPLETADO Y ARCHIVADO)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 3:** Prefijo único **`B3-`** (`B3-DATA-XX`, `B3-UI-XX`, `B3-PLAT-XX`, `B3-QA-XX`)

---

## 1. Objetivo del Ciclo 3

Tras completar la refactorización Feature-First (Ciclo 1) y resolver la usabilidad móvil del buscador en Android/iOS (Ciclo 2), el **Ciclo 3** evoluciona la personalización regional y de idioma del contenido dinámico de **Dexter**, comenzando por las **Noticias Pokémon** adaptadas automáticamente al idioma y región predeterminados del dispositivo del usuario.

### Índice de Tracks del Ciclo 3

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Noticias Pokémon dinámicas según el idioma/región del dispositivo con fallback a inglés y fechas localizadas | **P1** | `B3-PLAT-01`, `B3-DATA-01`, `B3-UI-01`, `B3-QA-01` | ✅ **COMPLETADO** (`2026-12-17` · [07_CYCLE3_LOCALIZED_NEWS_QA.md](../audit/07_CYCLE3_LOCALIZED_NEWS_QA.md)) |

---

## 2. Track 1 — Diagnóstico: Noticias Pokémon Hardcodeadas en Inglés — ✅ COMPLETADO

> **Cierre de Track 1 y Ciclo 3 (2026-12-17):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B3-PLAT-01` (`5ae16fb`), `B3-DATA-01` (`bc9422d`) y `B3-UI-01` (`824efe8`) fueron integrados, aprobados por el Gate QA `B3-QA-01` en [07_CYCLE3_LOCALIZED_NEWS_QA.md](../audit/07_CYCLE3_LOCALIZED_NEWS_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, 10/10 casos `buildGoogleNewsRssUrl`, 5/5 escenarios cascada `fetchPokemonNews`, 33/33 barrels `.ts` puros, todos los componentes ≤ 168 LOC) y **validados manualmente en emulador Android con español, portugués y francés** (titulares RSS y fechas localizadas dinámicamente sin contaminación de caché).

### 2.1 Comportamiento Actual Auditado (Solo Lectura)
La sección de **Pokémon News** (tanto en `PokemonNewsSheet` de Home como en la pantalla completa `NewsListContainer` `/news`) siempre entrega titulares y fechas en inglés debido a **4 puntos de acoplamiento** en el código actual:

1. **Detección de locale restringida solo a `['en', 'es']` (`src/shared/i18n/i18n.ts:9,79-96`):**
   - `detectDeviceLanguage()` filtra los locales del teléfono contra `SUPPORTED_LANGUAGES = ['en', 'es']` y descarta `regionCode` y cualquier otro idioma (`pt`, `fr`, `de`, `it`, `ja`, `ko`, etc.).
   - No existe un helper público en `@/shared/i18n` que exponga el **locale real del dispositivo** (`languageCode`, `regionCode`, `languageTag`) ni que reaccione al volver a la app tras un cambio de idioma en los ajustes del sistema operativo.
2. **URL de Google News RSS hardcodeada a EE.UU. (`src/features/news/services/news.service.ts:10-11,30-63`):**
   - `GOOGLE_NEWS_RSS_URL` fija literalmente `hl=en-US&gl=US&ceid=US:en` y `fetchPokemonNews()` no recibe parámetros de idioma ni región.
   - No existe mecanismo de fallback en cascada (feed localizado → feed remoto en inglés → fallback estático offline).
3. **`queryKey` de TanStack Query sin segmento de idioma (`src/features/news/hooks/usePokemonNews.ts:24`, `src/shared/api/queryClient.ts:29-44`):**
   - `usePokemonNews` usa `queryKey: [...queryKeys.news, 'articles']` sin incluir el locale activo.
   - Como `app/_layout.tsx` utiliza `PersistQueryClientProvider` (`gcTime: 72h`, `staleTime: 15m`), si el usuario cambia el idioma de su dispositivo, la caché persistida en `AsyncStorage` seguiría hidratando artículos del idioma anterior.
4. **Formato de fechas forzado a inglés (`src/features/news/components/NewsCard.tsx:39-45`):**
   - `formatPublishedDate()` invoca `parsed.toDateString()`, método estándar de JavaScript que **siempre formatea en inglés** (ej. `"Sat Dec 12 2026"`), ignorando el idioma del dispositivo.

---

## 3. Diseño Arquitectónico para Track 1

### 3.1 Separación de Responsabilidades (SOLID + Pureza de Capas)

```mermaid
flowchart TD
    Device["SO Android / iOS<br/>expo-localization + AppState ('active')"]
    Plat["04-platform · src/shared/i18n/deviceLocale.ts<br/>getDeviceLocale() · useDeviceLocale() · formatLocalizedDate()"]
    Hook["02-data · src/features/news/hooks/usePokemonNews.ts<br/>queryKey: ['news', 'articles', locale.cacheKey]<br/>Expone: { articles, localeTag, isLoading, isError, error, refetch }"]
    Service["02-data · src/features/news/services/news.service.ts<br/>buildGoogleNewsRssUrl(locale) + fallback en cascada:<br/>1) RSS localizado → 2) RSS en-US → 3) Fallback offline"]
    UI["03-ui · NewsListContainer / PokemonNewsSheet → NewsCard<br/>Recibe localeTag por prop · Formatea fecha con Intl.DateTimeFormat"]

    Device --> Plat
    Plat --> Hook
    Hook --> Service
    Hook --> UI
    Plat -.-> UI
```

### 3.2 Reglas de Resolución de Locale y Fallback en Cascada

1. **Resolución de parámetros de Google News RSS (`buildGoogleNewsRssUrl`):**
   - **Idioma (`languageCode`):** Código ISO 639-1 en minúsculas extraído del primer locale del dispositivo (ej. `en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `nl`, `pl`, `tr`, `zh`). Si no cumple formato alfabético válido (`^[a-z]{2,3}$`), aplica fallback directo a `en-US`.
   - **Región (`gl`):** Usa el `regionCode` ISO 3166-1 alpha-2 en mayúsculas del dispositivo si está disponible (ej. `MX`, `ES`, `BR`, `PT`, `FR`, `DE`, `IT`, `JP`, `GB`, `US`). Si falta `regionCode`, resuelve mediante tabla explícita `DEFAULT_REGION_BY_LANGUAGE` (`en→US`, `es→ES`, `pt→BR`, `fr→FR`, `de→DE`, `it→IT`, `ja→JP`, `ko→KR`, `nl→NL`, `pl→PL`, `ru→RU`, `tr→TR`, `zh→TW`) con respaldo final `US`.
   - **Parámetros RSS:** `hl=${languageCode}-${regionCode}`, `gl=${regionCode}`, `ceid=${regionCode}:${languageCode}`.
   - **Término de búsqueda (`q`):** Mapa tipado `NEWS_QUERY_BY_LANGUAGE` (`ja→'ポケモン'`, `ko→'포켓몬'`, `zh→'寶可夢'`, default `'Pokemon'`), codificado con `encodeURIComponent`, maximizando relevancia en idiomas no latinos.
2. **Fallback en cascada (3 niveles):**
   - **Nivel 1 (Feed localizado):** Fetch RSS para el `DeviceLocale` resuelto con timeout `NEWS_TIMEOUT_MS` (`5000ms`).
   - **Nivel 2 (Fallback remoto a inglés `en-US`):** Si el Nivel 1 falla (error HTTP / timeout / parseo) **o devuelve `0` artículos**, y el locale solicitado no es ya `en-US`, se ejecuta automáticamente una petición contra el feed en inglés (`hl=en-US&gl=US&ceid=US:en`).
   - **Nivel 3 (Fallback estático offline):** Si ambos feeds remotos fallan (sin conexión), `buildFallbackNewsArticles(locale.languageCode)` retorna artículos estáticos limpios (en español si `languageCode === 'es'`, o inglés por defecto).
3. **Pureza de la capa `02-data`:** `src/features/news/services/`, `hooks/` y `types/` mantienen **0 imports directos de `react-native` o `expo-*`** (el acceso a `expo-localization` y `AppState` queda encapsulado exclusivamente en `src/shared/i18n/deviceLocale.ts` bajo jurisdicción de `04-platform`).
4. **Caché aislada por idioma:** `queryKey: [...queryKeys.news, 'articles', deviceLocale.cacheKey]` asegura coexistencia limpia en `AsyncStorage` sin contaminación cruzada al cambiar el idioma del teléfono.

---

## 4. Tickets Atómicos Priorizados — Ciclo 3 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    P1["B3-PLAT-01<br/>(04-platform — DeviceLocale + Date Intl)"]
    D1["B3-DATA-01<br/>(02-data — Dynamic RSS + Fallback + Cache Key)"]
    U1["B3-UI-01<br/>(03-ui — Localized NewsCard Dates)"]
    Q1["B3-QA-01<br/>(05-qa — Gate Track 1)"]

    P1 --> D1 --> U1 --> Q1
```

---

### 4.1 Departamento `04-platform` (*Expo Platform Engineer*)

#### `B3-PLAT-01` — [P0] ✅ COMPLETADO (`5ae16fb`) — Exponer detección del locale nativo del dispositivo (`useDeviceLocale`) y formateo localizado de fechas en `src/shared/i18n/`
- **Jurisdicción:** `src/shared/i18n/**`
- **Dependencias:** Ninguna (primer ticket del Track 1).
- **Archivos en alcance:**
  - `src/shared/i18n/deviceLocale.ts` *(nuevo archivo)*
  - `src/shared/i18n/index.ts` *(actualizar barrel público `.ts`)*
- **Tareas:**
  1. Definir el contrato público `DeviceLocale`:
     ```ts
     export interface DeviceLocale {
       readonly languageCode: string;
       readonly regionCode: string | null;
       readonly languageTag: string;
       readonly cacheKey: string;
     }
     ```
     con constantes nombradas (`DEFAULT_DEVICE_LANGUAGE = 'en'`, `DEFAULT_DEVICE_REGION = 'US'`, `DEFAULT_LANGUAGE_TAG = 'en-US'`).
  2. Implementar `getDeviceLocale(): DeviceLocale` leyendo `Localization.getLocales()[0]` con validación defensiva (normaliza `languageCode` a minúsculas ISO 639-1, `regionCode` a mayúsculas ISO 3166-1 alpha-2 o `null`, `languageTag` BCP-47 válido y `cacheKey` estable; si falla o viene vacío, retorna `{ languageCode: 'en', regionCode: 'US', languageTag: 'en-US', cacheKey: 'en-US' }`).
  3. Implementar `useDeviceLocale(): DeviceLocale` que lee `getDeviceLocale()` en el estado inicial y escucha `AppState.addEventListener('change', ...)` para actualizar el locale únicamente cuando la app regresa a `'active'` y el `cacheKey` cambió (limpiando la suscripción en el *cleanup* de `useEffect`).
  4. Implementar `formatLocalizedDate(dateInput: string, localeTag?: string): string` usando `Intl.DateTimeFormat(resolvedTag, { year: 'numeric', month: 'short', day: 'numeric' })` dentro de un bloque seguro `try/catch` con respaldo progresivo (`en-US` → `parsed.toDateString()`) y retorno intacto de `dateInput` si la fecha es inválida (`Number.isNaN(parsed.getTime())`).
  5. Exportar `DeviceLocale`, `DEFAULT_LANGUAGE_TAG`, `getDeviceLocale`, `useDeviceLocale` y `formatLocalizedDate` en `src/shared/i18n/index.ts` sin modificar el comportamiento existente de `detectDeviceLanguage()` ni `SUPPORTED_LANGUAGES` (`['en', 'es']`).
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`), `npx expo-doctor` en **18/18 checks**.
  - Funciona para cualquier idioma del SO (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, etc.) y hace fallback limpio a `en-US` si `getLocales()` falla o retorna vacío.
  - `formatLocalizedDate` produce fechas localizadas válidas en `en-US`, `es-MX`, `pt-BR`, `fr-FR`, `de-DE`, `it-IT`, `ja-JP` sin lanzar excepciones.
  - Barrel `src/shared/i18n/index.ts` puro (`.ts`), 100% comentarios bilingües EN/ES.

---

### 4.2 Departamento `02-data` (*Data & API Engineer*)

#### `B3-DATA-01` — [P0] ✅ COMPLETADO (`bc9422d`) — Parametrizar Google News RSS por locale con fallback en cascada a inglés y `queryKey` segmentada
- **Jurisdicción:** `src/features/news/types/**`, `src/features/news/services/**`, `src/features/news/hooks/**`
- **Dependencias:** `B3-PLAT-01`.
- **Archivos en alcance:**
  - `src/features/news/types/news.types.ts` *(y `types/index.ts` si se exporta `NewsLocaleParams`)*
  - `src/features/news/services/news.service.ts` *(y `services/index.ts`)*
  - `src/features/news/services/news.adapter.ts`
  - `src/features/news/hooks/usePokemonNews.ts`
- **Tareas:**
  1. Definir `NewsLocaleParams` (`{ languageCode: string; regionCode: string | null; languageTag: string }`) y la constante `DEFAULT_NEWS_LOCALE` (`en-US`).
  2. Implementar en `news.service.ts` las funciones puras y tipadas:
     - `resolveNewsLocale(locale?: NewsLocaleParams): { languageCode: string; regionCode: string; hl: string; gl: string; ceid: string; isDefaultEnglish: boolean }` aplicando `DEFAULT_REGION_BY_LANGUAGE` cuando `regionCode` sea `null` y respaldando a `en-US` ante códigos inválidos.
     - `buildGoogleNewsRssUrl(locale?: NewsLocaleParams): string` usando `NEWS_QUERY_BY_LANGUAGE` (`ja: 'ポケモン'`, `ko: '포켓몬'`, `zh: '寶可夢'`, default `'Pokemon'`) con `encodeURIComponent`.
     - Helper interno `fetchRssArticlesByUrl(url: string): Promise<NewsArticle[]>` con `AbortController` + `NEWS_TIMEOUT_MS` y validación `response.ok`.
  3. Actualizar `fetchPokemonNews(locale?: NewsLocaleParams): Promise<NewsArticle[]>` con **fallback en cascada**:
     - Intenta el feed localizado; si devuelve `articles.length > 0`, los retorna.
     - Si falla o devuelve `0` artículos y `!resolved.isDefaultEnglish`, intenta automáticamente `buildGoogleNewsRssUrl(DEFAULT_NEWS_LOCALE)`.
     - Si ambos fallan (offline), retorna `buildFallbackNewsArticles(resolved.languageCode)`.
  4. Actualizar `buildFallbackNewsArticles(languageCode?: string)` en `news.adapter.ts` para entregar titulares de respaldo en español si `languageCode === 'es'` y en inglés para cualquier otro idioma (sin textos hardcodeados duplicados innecesarios).
  5. Actualizar `usePokemonNews(limit?: number)` en `usePokemonNews.ts`:
     - Consumir `const deviceLocale = useDeviceLocale()` desde `@/shared/i18n` (**0 imports** directos de `react-native` o `expo-*`).
     - Usar `queryKey: [...queryKeys.news, 'articles', deviceLocale.cacheKey]` y `queryFn: () => fetchPokemonNews(deviceLocale)`.
     - Exponer `localeTag: deviceLocale.languageTag` en `UsePokemonNewsReturn`.
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`), 100% de funciones de servicio con retorno explícito `Promise<T>`.
  - `0` imports de `react-native` o `expo-*` en `src/features/news/{types,services,hooks}/`.
  - Cambiar el idioma del dispositivo genera una nueva `queryKey` sin contaminar ni leer caché vieja de otro idioma.
  - Si un idioma no devuelve noticias o falla, cae automáticamente al feed RSS en inglés (`en-US`), y si está offline al fallback estático.
  - 100% comentarios bilingües EN/ES y barrels `.ts` puros.

---

### 4.3 Departamento `03-ui` (*UI/UX Specialist*)

#### `B3-UI-01` — [P1] ✅ COMPLETADO (`824efe8`) — Localizar el formato de fechas en `NewsCard` y propagar `localeTag` desde los contenedores de noticias
- **Jurisdicción:** `src/features/news/components/**`
- **Dependencias:** `B3-PLAT-01`, `B3-DATA-01`.
- **Archivos en alcance:**
  - `src/features/news/components/NewsCard.tsx`
  - `src/features/news/components/NewsFeedView.tsx`
  - `src/features/news/components/NewsListContainer.tsx`
  - `src/features/news/components/PokemonNewsSheet.tsx`
- **Tareas:**
  1. En `NewsCard.tsx`:
     - Añadir `localeTag?: string` a `NewsCardProps`.
     - Eliminar la función local que llamaba `parsed.toDateString()` y usar `formatLocalizedDate(article.publishedAt, localeTag)` importado desde `@/shared/i18n`.
  2. En `NewsListContainer.tsx` y `NewsFeedView.tsx`:
     - Leer `localeTag` desde `usePokemonNews()` en `NewsListContainer.tsx`, pasarlo a `NewsFeedViewProps` (`localeTag?: string`) y propagarlo a cada `<NewsCard />`.
  3. En `PokemonNewsSheet.tsx`:
     - Leer `localeTag` desde `usePokemonNews(limit)` y propagarlo a cada `<NewsCard />` dentro de `renderItem`.
- **Criterios de aceptación:**
  - `0` usos de `.toDateString()` en `src/features/news/components/`.
  - `NewsCard` y `NewsFeedView` permanecen 100% presentacionales puros (sin llamadas a API, sin `useQuery`, sin `expo-localization`).
  - Todos los archivos modificados ≤ **180 LOC**, `0` `any`, `0` colores hardcodeados, uso exclusivo de `expo-image`, barrels `.ts` puros, 100% comentarios bilingües EN/ES.

---

### 4.4 Departamento `05-qa` (*QA & Release Lead*)

#### `B3-QA-01` — [P0] ✅ APROBADO (`docs/audit/07_CYCLE3_LOCALIZED_NEWS_QA.md`) — Gate QA de Cierre de Track 1 del Ciclo 3
- **Estado de cierre:** 🟢 **APROBADO** en [07_CYCLE3_LOCALIZED_NEWS_QA.md](../audit/07_CYCLE3_LOCALIZED_NEWS_QA.md) + **Validación manual en emulador Android completada con español, portugués y francés (2026-12-17)**.
- **Jurisdicción:** `docs/audit/**` (solo lectura en `src/` y `app/`).
- **Dependencias:** `B3-PLAT-01`, `B3-DATA-01`, `B3-UI-01`.
- **Protocolo de verificación obligatorio:**
  1. **CLI estático:** `npx tsc --noEmit` (**0 errores**) y `npx expo-doctor --verbose` (**18/18 checks**).
  2. **Auditoría arquitectónica y de estándares:**
     - Confirmar ausencia de URL RSS única fija en `en-US`, presencia de `queryKey` segmentada por `deviceLocale.cacheKey`, y ausencia de `.toDateString()` en `NewsCard.tsx`.
     - Confirmar `0` imports de `react-native` o `expo-*` en `src/features/news/{types,services,hooks}/`, `0` `any`, `0` colores hardcodeados, `≤ 180 LOC` por componente UI, barrels `.ts` puros, `0` deep imports y `100%` comentarios bilingües EN/ES.
  3. **Verificación ejecutable en memoria (Node) de la lógica pura:**
     - `buildGoogleNewsRssUrl` para `en-US`, `es-MX`, `es-ES`, `pt-BR`, `fr-FR`, `de-DE`, `it-IT`, `ja-JP`, idioma sin región (`fr` → `fr-FR`) e idioma inválido (respaldo a `en-US`).
     - Fallback en cascada de `fetchPokemonNews` (simular respuesta vacía y error en feed localizado → confirma segunda llamada a `en-US`; simular fallo en ambos → confirma fallback offline).
     - `formatLocalizedDate` para `en-US`, `es-MX`, `pt-BR`, `fr-FR`, `ja-JP` y fecha inválida.
  4. **Matriz de validación funcional en Android e iOS (Expo Go / Emulador SDK 54):**
     - **Caso 1 (`en-US`):** Noticias y fechas en inglés en `PokemonNewsSheet` y `/news`.
     - **Caso 2 (`es-MX` / `es-ES`):** Noticias y fechas en español sin arrastre de caché previa en inglés.
     - **Caso 3 (Tercer idioma — ej. `pt-BR`, `fr-FR`, `de-DE`, `it-IT` o `ja-JP`):** Titulares RSS y fechas en el idioma del dispositivo mientras la UI conserva fallback estable a inglés.
     - **Caso 4 (Cambio de idioma en caliente):** Cambiar idioma del teléfono en Ajustes del SO y regresar a Dexter → `useDeviceLocale` detecta el cambio y recarga el feed del nuevo idioma.
     - **Caso 5 (Offline / Modo avión):** Muestra artículos de respaldo sin crashear.
- **Entregable:** Emitir dictamen formal (`APROBADO` / `RECHAZADO`) en `docs/audit/07_CYCLE3_LOCALIZED_NEWS_QA.md`.

---

## 5. Criterios Globales del Ciclo 3

Todo track del Ciclo 3 debe mantener sin excepciones la barra de calidad consolidada en los Ciclos 1 y 2:
- **0 errores** en `npx tsc --noEmit` (`strict: true`, `0` `any`).
- **18/18 checks** en `npx expo-doctor`.
- **Arquitectura Feature-First estricta:** `src/shared/` + `src/features/<feature>/` + barrels `.ts` puros + alias `@/` + pureza de capas.
- **Comentarios bilingües (EN/ES)** y **textos/fechas 100% localizados** en cada archivo nuevo o modificado.
