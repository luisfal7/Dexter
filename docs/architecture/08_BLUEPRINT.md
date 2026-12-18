# 08 — Blueprint del Ciclo 8: Paridad Total con los 10 Idiomas Oficiales de PokéAPI (`B8-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 completado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 8:** Prefijo único **`B8-`** (`B8-DATA-XX`, `B8-PLAT-XX`, `B8-UI-XX`, `B8-QA-XX`)

---

## 1. Objetivo del Ciclo 8

Expandir la plataforma multilingüe certificada en el Ciclo 7 manteniendo intactos **`en`**, **`es`** y **`pt`** (con su respaldo `pt-br → pt → en`) e incorporando los **7 idiomas oficiales restantes de PokéAPI** para alcanzar **10 idiomas completos** con **0 dependencias npm nuevas** y arquitectura DAG intacta:

| # | Código Canónico | Nombre Nativo | Etiqueta Píldora Home | Región por Defecto | Cadena PokéAPI (`About` / `Moves` / `species.names`) |
|---:|---|---|---|:---:|---|
| 1 | `en` | English | `EN` | `US` | `['en']` |
| 2 | `es` | Español | `ES` | `ES` | `['es', 'en']` |
| 3 | `pt` | Português | `PT` | `BR` | `['pt-br', 'pt', 'en']` |
| 4 | `fr` | Français | `FR` | `FR` | `['fr', 'en']` |
| 5 | `de` | Deutsch | `DE` | `DE` | `['de', 'en']` |
| 6 | `it` | Italiano | `IT` | `IT` | `['it', 'en']` |
| 7 | `ja` | 日本語 | `JA` | `JP` | `['ja', 'ja-Hrkt', 'en']` |
| 8 | `ko` | 한국어 | `KO` | `KR` | `['ko', 'en']` |
| 9 | `zh-Hans` | 简体中文 | `简体` | `CN` | `['zh-Hans', 'en']` |
| 10 | `zh-Hant` | 繁體中文 | `繁體` | `TW` | `['zh-Hant', 'en']` |

*(En modo `'system'`, la píldora de Home continúa mostrando `AUTO` — `t('language.systemBadge')` — y el modal presenta **11 opciones**: `Automático (Sistema)` + los 10 idiomas.)*

### Índice de Tracks del Ciclo 8

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Expansión a 10 idiomas oficiales de PokéAPI (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`), `species.names` en Detalle y Quick Preview, News RSS + offline en 10 idiomas y `LanguageSelectorModal` scrollable con 11 opciones | **P0** | `B8-DATA-01`, `B8-DATA-02`, `B8-PLAT-01`, `B8-PLAT-02`, `B8-UI-01`, `B8-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [12_CYCLE8_10_LANG_QA.md](../audit/12_CYCLE8_10_LANG_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Brechas Críticas para Códigos con Script y 10 Idiomas) — ✅ TRACK 1 COMPLETADO

> **Cierre de Track 1 y Ciclo 8 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B8-DATA-01` (`52e9cea`), `B8-PLAT-01` (`5e9b37e`), `B8-DATA-02` (`8dbbb9a`), `B8-PLAT-02` (`5d750ba`) y `B8-UI-01` (`b360577`) fueron integrados, aprobados por el Gate QA `B8-QA-01` en [12_CYCLE8_10_LANG_QA.md](../audit/12_CYCLE8_10_LANG_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks con 0 dependencias npm nuevas, paridad estricta **203/203 llaves en los 10 diccionarios JSON**, 0 textos JSX hardcodeados vía AST, 4/4 bloques Node PASS, smoke tests en vivo PokéAPI REST `/pokemon-species/6` 10/10 y GraphQL `v1beta2` con 938/938 movimientos, 36/36 barrels `.ts` puros, todos los UI ≤ 176 LOC y 100% comentarios EN/ES) y **validados manualmente en emulador Android**, confirmando los **10 idiomas**, nombres localizados (`species.names`), descripciones (`About`), movimientos (`Moves`), modal scrollable de 11 opciones y Pokémon News sincronizado.

Se auditaron todos los archivos introducidos o modificados en el Ciclo 7 (`language.types.ts`, `useLanguageStore.ts`, `i18n.ts`, `localeResolution.ts`, `useSyncAppLanguage.ts`, `pokemonDetail.{dto,types,adapter,service}.ts`, `usePokemonDetail.ts`, `news.{service,adapter}.ts`, `HomeContainer.tsx`, `HomeView.tsx`, `LanguageSelectorModal.tsx`, `PokemonHeader.tsx`, `PokemonQuickPreviewCard.tsx`).

La auditoría detectó **6 puntos críticos que fallarían silenciosamente** al añadir códigos BCP-47 con subtag de script (`zh-Hans`, `zh-Hant`) y códigos mixtos de PokéAPI (`ja-Hrkt`, `zh-Hans`, `zh-Hant`) si no se corrigen desde el diseño:

### 2.1 Normalización rota para códigos con guion/script (`zh-Hans`, `zh-Hant`)
1. **`src/shared/types/language.types.ts:32-33` (`isSupportedAppLanguage`):** Hace `value.trim().toLowerCase()` antes de consultar `SUPPORTED_APP_LANGUAGE_SET`. Con `'zh-Hans'` / `'zh-Hant'` en el set, `'zh-hans'` nunca coincidiría con `'zh-Hans'`.
2. **`src/shared/store/useLanguageStore.ts:54` (`normalizeLanguagePreference`):** Recorta con `normalized.split('-')[0]`, convirtiendo `'zh-Hans'` y `'zh-Hant'` en `'zh'` (descartándolos de vuelta a `'system'`).
3. **`src/shared/i18n/i18n.ts:88, 98-107, 155` (`extractLeadingLanguageSubtag`, `detectDeviceLanguage`, `getCurrentLanguage`):**
   - `getCurrentLanguage()` trunca `'zh-Hans'` → `'zh'` y cae siempre a `'en'`, rompiendo la sincronización de `useSyncAppLanguage`.
   - `detectDeviceLanguage()` inspecciona `locale.languageCode` (`'zh'`) **antes** de `locale.languageTag` (`'zh-Hant-US'`, `'zh-TW'`, `'zh-Hans-CN'`), perdiendo el script/región que distingue Simplificado vs Tradicional.
4. **`src/features/pokemon-detail/services/pokemonDetail.adapter.ts:150` (`normalizeDetailLanguage`):** También hace `.split('-')[0]`, destruyendo `'zh-Hans'` y `'zh-Hant'` antes de consultar `POKEAPI_LANGUAGE_CHAINS`.

### 2.2 Casing exacto de PokéAPI (REST vs GraphQL `v1beta2`)
- **`src/features/pokemon-detail/services/pokemonDetail.adapter.ts:187-188, 236-237`:** Compara `entryLang` (en minúsculas) contra `candidateLang` **sin normalizar a minúsculas**. Si `POKEAPI_LANGUAGE_CHAINS` contiene `'ja-Hrkt'`, `'zh-Hans'` o `'zh-Hant'`, la igualdad `entryLang !== candidateLang` fallaría siempre.
- **`src/features/pokemon-detail/services/pokemonDetail.service.ts:47` (`LOCALIZED_MOVE_NAMES_GRAPHQL_QUERY`):** El operador `_in` en PostgreSQL/Hasura (`where: { language: { name: { _in: $languages } } }`) es **case-sensitive**. En PokéAPI, los identificadores de idioma combinan casing mixto (`ja-Hrkt`, `zh-Hans`, `zh-Hant`) o minúsculas según tabla/versión; enviar la expansión deduplicada de variantes de casing en `$languages` (ej. `['zh-Hans', 'zh-hans', 'en']`, `['ja', 'ja-Hrkt', 'ja-hrkt', 'en']`) garantiza match en índice B-tree sin depender de la capitalización interna del servidor.

### 2.3 `species.names` ausente en `PokemonSpeciesDto` y protección de `Favorites`
- `src/features/pokemon-detail/types/pokemonDetail.dto.ts:110-117` (`PokemonSpeciesDto`) aún no declara el arreglo `names` que `/pokemon-species/{id}` **ya devuelve en la misma respuesta** (**0 peticiones HTTP adicionales**).
- **Regla de integridad crítica (`usePokemonDetail.ts:113`):** `toggleFavorite` guarda `pokemon.name` en `useFavoritesStore` (`AsyncStorage`). Por ello **NO se debe sobrescribir `pokemon.name`** con el nombre localizado; se añade el campo dedicado **`localizedName: string`** en `PokemonDetail` (elevando `DETAIL_QUERY_CACHE_SEGMENT` de `'detail-v3'` a **`'detail-v4'`**) para que `PokemonHeader` y `PokemonQuickPreviewCard` muestren *Dracaufeu*, *Glurak*, *リザードン*, *리자몽*, *喷火龙*, *噴火龍* sin corromper los slugs persistidos en Favoritos ni perder el sufijo de formas alternas (ej. `charizard-mega-x`).

### 2.4 Google News RSS y `resolveNewsLocale` rotos para `zh-Hans` / `zh-Hant`
- **`src/features/news/services/news.service.ts:25, 81`:** `LANGUAGE_CODE_PATTERN = /^[a-z]{2,3}$/` rechaza `'zh-hans'` y `'zh-hant'`, haciendo que ambos chinos caigan silenciosamente a `en-US`.
- **`src/features/news/services/news.service.ts:59`:** `NEWS_QUERY_BY_LANGUAGE` solo tiene `zh: '寶可夢'` (Chino Tradicional); para Chino Simplificado (`zh-Hans`) la palabra clave óptima es **`宝可梦`**, con parámetros RSS oficiales:
  - **Chino Simplificado (`zh-Hans`):** `q=宝可梦&hl=zh-CN&gl=CN&ceid=CN:zh-Hans` *(preservando `SG` cuando el dispositivo está en Singapur: `gl=SG&ceid=SG:zh-Hans`)*.
  - **Chino Tradicional (`zh-Hant`):** `q=寶可夢&hl=zh-TW&gl=TW&ceid=TW:zh-Hant` *(preservando `HK`/`MO` cuando el dispositivo coincide: `hl=zh-HK&gl=HK&ceid=HK:zh-Hant`)*.
- **`src/features/news/services/news.adapter.ts:135-146`:** `selectFallbackTemplates` solo soporta `es`, `pt` y `en`; faltan plantillas offline localizadas para `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans` y `zh-Hant`.

### 2.5 Escalabilidad del `LanguageSelectorModal` y píldora de Home
- **`src/features/home/components/LanguageSelectorModal.tsx:95`:** Renderiza las opciones dentro de un `<View>` sin scroll ni `maxHeight`. Con **11 opciones** (`~760 px`), desbordaría pantallas compactas. Debe envolverse en `<ScrollView>` con `maxHeight` acotado (`useWindowDimensions().height * 0.78`), preservando el `Pressable` backdrop como hermano externo para evitar conflictos de gestos en Android.
- **`src/features/home/components/HomeContainer.tsx:33`:** Usa `effectiveLocale.languageCode.toUpperCase()`, lo cual produciría `"ZH-HANS"` / `"ZH-HANT"` (demasiado ancho en la cabecera de Home). Debe reemplazarse por un mapa de etiquetas cortas (`EN`, `ES`, `PT`, `FR`, `DE`, `IT`, `JA`, `KO`, `简体`, `繁體`).

---

## 3. Diseño Arquitectónico para Track 1

### 3.1 Fuente Única de Verdad para Normalización BCP-47 (`src/shared/types/language.types.ts`)

Para mantener el **grafo DAG 100% acíclico** (`shared/types` ← `shared/store` ← `shared/i18n` ← `features/*` / `app/`), toda normalización de códigos/scripts/regiones se centraliza en `src/shared/types/language.types.ts` (**0 imports externos**):

```typescript
export const SUPPORTED_APP_LANGUAGES = [
  'en', 'es', 'pt', 'fr', 'de', 'it', 'ja', 'ko', 'zh-Hans', 'zh-Hant',
] as const;
```

**Algoritmo determinista `normalizeAppLanguage(rawTag?: string | null, regionCode?: string | null): SupportedAppLanguage | null`:**
1. Si `rawTag` está vacío, retorna `null`. Reemplaza `_` por `-`, separa en subtags en minúsculas (`parts`) y toma `primary = parts[0]`.
2. **Desambiguación de Chino (`primary === 'zh'`):**
   - Subtags restantes (`subtags = parts.slice(1)`) + `normalizedRegion = regionCode?.trim().toUpperCase()`.
   - Si `subtags` contiene `'hant'` **o** `subtags` / `normalizedRegion` contiene `'tw'`, `'hk'` o `'mo'` → **`'zh-Hant'`**.
   - Si `subtags` contiene `'hans'` **o** `subtags` / `normalizedRegion` contiene `'cn'` o `'sg'` → **`'zh-Hans'`**.
   - Genérico `'zh'` (sin script ni región Tradicional reconocida) → **`'zh-Hans'`**.
3. **Idiomas de subtag simple:** si `primary` está en `{'en', 'es', 'pt', 'fr', 'de', 'it', 'ja', 'ko'}`, retorna `primary` (cubre automáticamente `ja-JP`, `ja-Hrkt`, `fr-CA`, `de-AT`, `it-CH`, `ko-KR`, `pt-BR`, `es-MX`, `en-GB`).
4. En cualquier otro caso (ej. `'ru'`, `'nl'`, `'ar'`), retorna `null`.

> **Regla de precedencia en `detectDeviceLanguage()` (`i18n.ts`):** Evaluar siempre `normalizeAppLanguage(locale.languageTag, locale.regionCode)` **antes** que `normalizeAppLanguage(locale.languageCode, locale.regionCode)` para no perder el script en casos como `zh-Hant-US` (usuario de Chino Tradicional con región `US`).

### 3.2 Resolución de `species.names` con Soporte a Formas Alternas (`pokemonDetail.adapter.ts`)

- Añadir `PokemonSpeciesNameDto` (`{ name: string; language: NamedApiResource }`) y `names?: PokemonSpeciesNameDto[]` a `PokemonSpeciesDto`.
- Añadir `localizedName: string` a `PokemonDetail` (manteniendo `name: string` intacto como slug canónico para `Favorites` y rutas) y elevar `DETAIL_QUERY_CACHE_SEGMENT` a **`'detail-v4'`**.
- Función pura **`resolveLocalizedPokemonName(detailDto, speciesDto, preferredLanguage): string`:**
  1. Busca el primer nombre no vacío en `speciesDto?.names ?? []` recorriendo `getPokeApiLanguageChain(preferredLanguage)` con comparación **case-insensitive** (`entryLang === candidateLang.toLowerCase()`).
  2. Si no encuentra nombre localizado, devuelve el nombre estándar formateado de `detailDto.name` (ej. `"Charizard"`, `"Mr Mime"`).
  3. Si el Pokémon es una **forma alterna** (`detailDto.id >= 10_000` o `detailDto.name.toLowerCase() !== speciesDto?.name.toLowerCase()`): cuando `detailDto.name` comienza por `${speciesSlug}-`, extrae el sufijo de forma (`mega-x` → `Mega X`, `alola` → `Alola`) y retorna `${localizedSpeciesName} (${formattedSuffix})` para distinguir visualmente formas como Mega Charizard X / Y conservando el nombre oficial localizado.
  4. Para especies base, retorna directamente `localizedSpeciesName` tal cual lo entrega PokéAPI (preservando mayúsculas/puntuación oficial como `Mr. Mime`, `Dracaufeu`, `Glurak`, `リザードン`, `리자몽`, `喷火龙`, `噴火龍`).

### 3.3 Estrategia de `i18next` para Códigos con Guion (`zh-Hans`, `zh-Hant`)
- En `src/shared/i18n/i18n.ts`:
  - Configurar `supportedLngs: [...SUPPORTED_APP_LANGUAGES]` y `load: 'currentOnly'` en `i18next.init(...)` para que `i18next` resuelva `'zh-Hans'` y `'zh-Hant'` directamente sin intentar descomponerlos a `'zh'`.
  - Mantener la validación en tiempo de compilación de los **10 diccionarios** contra `TranslationDictionary` (`const frDictionary: TranslationDictionary = fr; ... const zhHantDictionary: TranslationDictionary = zhHant;`).
  - Actualizar `getCurrentLanguage()` para usar `normalizeAppLanguage(i18next.resolvedLanguage ?? i18next.language) ?? DEFAULT_LANGUAGE`.

### 3.4 Mapa de Resolución de Noticias RSS y Respaldo Offline (10 Idiomas)

| Idioma Activo | Región Default | `hl` | `gl` | `ceid` | Query `q` | Portal Offline |
|---|:---:|---|---|---|---|---|
| `en` | `US` | `en-US` | `US` | `US:en` | `Pokemon` | `pokemon.com/us` |
| `es` | `ES` | `es-ES` | `ES` | `ES:es` | `Pokemon` | `pokemon.com/es` |
| `pt` | `BR` | `pt-BR` | `BR` | `BR:pt` | `Pokemon` | `pokemon.com/br` |
| `fr` | `FR` | `fr-FR` | `FR` | `FR:fr` | `Pokemon` | `pokemon.com/fr` |
| `de` | `DE` | `de-DE` | `DE` | `DE:de` | `Pokemon` | `pokemon.com/de` |
| `it` | `IT` | `it-IT` | `IT` | `IT:it` | `Pokemon` | `pokemon.com/it` |
| `ja` | `JP` | `ja-JP` | `JP` | `JP:ja` | `ポケモン` | `pokemon.co.jp` |
| `ko` | `KR` | `ko-KR` | `KR` | `KR:ko` | `포켓몬` | `pokemonkorea.co.kr` |
| `zh-Hans` | `CN` | `zh-CN` *(o `zh-SG`)* | `CN` *(o `SG`)* | `CN:zh-Hans` *(o `SG:zh-Hans`)* | `宝可梦` | `pokemon.cn` |
| `zh-Hant` | `TW` | `zh-TW` *(o `zh-HK`)* | `TW` *(o `HK`/`MO`)* | `TW:zh-Hant` *(o `HK:zh-Hant`)* | `寶可夢` | `tw.portal-pokemon.com` |

*(En modo `'system'`, si el dispositivo tiene otro idioma del SO como `nl-NL` o `pl-PL`, `resolveNewsLocale` continúa preservando el feed RSS nativo del SO exactamente como en el Ciclo 3/7.)*

---

## 4. Tickets Atómicos Priorizados — Ciclo 8 / Track 1

### Orden de Ejecución y Nota de Integración

```mermaid
flowchart LR
    D1["B8-DATA-01<br/>(02-data — 10 idiomas en language.types + useLanguageStore v2)"]
    D2["B8-DATA-02<br/>(02-data — PokéAPI 10 langs, species.names, News RSS/offline 10 langs)"]
    P1["B8-PLAT-01<br/>(04-platform — 7 nuevos JSON + en/es/pt a 203 llaves exactas)"]
    P2["B8-PLAT-02<br/>(04-platform — i18n.ts 10-way + localeResolution.ts + detectDeviceLanguage)"]
    U1["B8-UI-01<br/>(03-ui — Modal 11 opciones scroll + píldora Home + localizedName)"]
    Q1["B8-QA-01<br/>(05-qa — Gate Track 1 + Paridad 10 idiomas + Smoke GraphQL/REST)"]

    D1 --> D2
    D1 --> P1
    P1 --> P2
    D2 --> U1
    P2 --> U1
    U1 --> Q1
```

> **Nota de integración sobre `tsc` entre `02-data` y `04-platform`:** Al expandir `SupportedAppLanguage` a 10 idiomas en `B8-DATA-01`, los mapas exhaustivos `Record<SupportedAppLanguage, ...>` en `src/shared/i18n/i18n.ts` y `src/shared/i18n/localeResolution.ts` (propiedad exclusiva de `04-platform`) reportarán temporalmente las 7 llaves faltantes hasta que `04-platform` complete `B8-PLAT-01` y `B8-PLAT-02`. Por ello:
> 1. `02-data` ejecuta `B8-DATA-01` y `B8-DATA-02` (dejando `0` errores en todo `src/shared/{types,store}` y `src/features/{news,pokemon-detail}`).
> 2. `04-platform` sincroniza `main` y ejecuta `B8-PLAT-01` + `B8-PLAT-02` en `dept/platform`, restaurando **`npx tsc --noEmit` a 0 errores globales** antes de fusionar a `main`.
> 3. `03-ui` ejecuta `B8-UI-01` y `05-qa` audita el Gate final `B8-QA-01`.

---

### `B8-DATA-01` — [P0] Contratos de 10 idiomas, normalizador BCP-47 (`normalizeAppLanguage`) y `useLanguageStore` v2
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (primer ticket ejecutable)
- **Archivos a modificar:**
  - `src/shared/types/language.types.ts`
  - `src/shared/types/index.ts`
  - `src/shared/store/useLanguageStore.ts`
- **Especificación técnica:**
  1. En `language.types.ts`:
     - Expandir `SUPPORTED_APP_LANGUAGES` a `['en', 'es', 'pt', 'fr', 'de', 'it', 'ja', 'ko', 'zh-Hans', 'zh-Hant'] as const` y `LANGUAGE_PREFERENCES` a `['system', ...SUPPORTED_APP_LANGUAGES] as const`.
     - Corregir `isSupportedAppLanguage(value)` para validar coincidencia exacta en el set canónico (aceptando `'zh-Hans'` y `'zh-Hant'`).
     - Exportar **`normalizeAppLanguage(rawTag: string | null | undefined, regionCode?: string | null): SupportedAppLanguage | null`** implementando las reglas de la Sección 3.1 (`zh-Hans*`/`zh-CN`/`zh-SG`/`zh` → `'zh-Hans'`; `zh-Hant*`/`zh-TW`/`zh-HK`/`zh-MO` → `'zh-Hant'`; `ja-JP`/`ja-Hrkt` → `'ja'`; `fr-*`/`de-*`/`it-*`/`ko-*`/`pt-*`/`es-*`/`en-*`).
     - Re-exportar `normalizeAppLanguage` desde `src/shared/types/index.ts`.
  2. En `useLanguageStore.ts`:
     - Elevar `LANGUAGE_STORE_VERSION = 2` (100% retrocompatible con preferencias v1 guardadas en `AsyncStorage`: `'system'`, `'en'`, `'es'`, `'pt'`).
     - Actualizar `normalizeLanguagePreference(rawValue)` para delegar en `normalizeAppLanguage(rawValue)` (preservando `'system'` y normalizando `'zh-CN'` → `'zh-Hans'`, `'zh-TW'`/`'zh-HK'` → `'zh-Hant'`, `'ja-JP'` → `'ja'`, `'fr-CA'` → `'fr'`, `'de-AT'` → `'de'`, `'it-IT'` → `'it'`, `'ko-KR'` → `'ko'`, y cayendo a `'system'` ante corruptos o no soportados).
- **Criterios de aceptación:**
  - `0` imports de `react-native`, `expo-*` o `@/shared/i18n` (DAG limpio).
  - `0` `any`, barrels `.ts` puros y 100% comentarios bilingües EN/ES.

---

### `B8-DATA-02` — [P0] PokéAPI 10 idiomas (`About`, `Moves`, `species.names`) y News RSS/offline 10 idiomas
- **Departamento dueño:** `02-data`
- **Dependencias:** `B8-DATA-01`
- **Archivos a modificar:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts`
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.service.ts`
  - `src/features/pokemon-detail/services/index.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
  - `src/features/news/services/news.service.ts`
  - `src/features/news/services/news.adapter.ts`
- **Especificación técnica:**
  1. **PokéAPI `About`, `Moves` y `species.names` (`pokemon-detail`):**
     - En `pokemonDetail.dto.ts`: añadir `PokemonSpeciesNameDto` (`{ name: string; language: NamedApiResource }`) y campo opcional `names?: PokemonSpeciesNameDto[]` a `PokemonSpeciesDto`.
     - En `pokemonDetail.types.ts`: añadir `localizedName: string` a `PokemonDetail` (conservando `name: string` canónico para no afectar `useFavoritesStore` ni rutas).
     - En `pokemonDetail.adapter.ts`:
       - Expandir `POKEAPI_LANGUAGE_CHAINS` a los 10 idiomas (`ja: ['ja', 'ja-Hrkt', 'en']`, `'zh-Hans': ['zh-Hans', 'en']`, `'zh-Hant': ['zh-Hant', 'en']`, `fr: ['fr', 'en']`, `de: ['de', 'en']`, `it: ['it', 'en']`, `ko: ['ko', 'en']`, manteniendo `en`, `es`, `pt: ['pt-br', 'pt', 'en']`).
       - Actualizar `normalizeDetailLanguage` para delegar en `normalizeAppLanguage(language) ?? FALLBACK_LANGUAGE_CODE`.
       - Corregir comparaciones de idioma en `cleanFlavorText` y `adaptGraphQlMoveNamesToMap` a **case-insensitive en ambos lados** (`entryLang === candidateLang.trim().toLowerCase()`).
       - Implementar y exportar `resolveLocalizedPokemonName(detailDto, speciesDto, preferredLanguage)` (Sección 3.2, incluyendo soporte para formas alternas) y `buildCaseTolerantGraphQlLanguages(languageChain)` (expande variantes de casing deduplicadas para `_in` en GraphQL `v1beta2`).
       - Poblar `localizedName` dentro de `apiToPokemonDetail(...)`.
     - En `pokemonDetail.service.ts`: enviar `buildCaseTolerantGraphQlLanguages(languageChain)` en `variables.languages` de `fetchLocalizedMoveNamesMap` (1 POST GraphQL por idioma, caché 24h) y verificar en vivo contra `https://graphql.pokeapi.co/v1beta2` que `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans` y `zh-Hant` devuelven nombres oficiales no vacíos.
     - En `usePokemonDetail.ts`: elevar `DETAIL_QUERY_CACHE_SEGMENT` de `'detail-v3'` a **`'detail-v4'`**.
  2. **Pokémon News 10 idiomas (`news`):**
     - En `news.service.ts`:
       - Actualizar `DEFAULT_REGION_BY_LANGUAGE` y `NEWS_QUERY_BY_LANGUAGE` incorporando `'zh-Hans'` (`CN`, query `'宝可梦'`) y `'zh-Hant'` (`TW`, query `'寶可夢'`).
       - Actualizar `resolveNewsLocale(locale)` para reconocer explícitamente Chino Simplificado (`zh-Hans`, `zh-CN`, `zh-SG`) y Chino Tradicional (`zh-Hant`, `zh-TW`, `zh-HK`, `zh-MO`) generando `hl=zh-CN&gl=CN&ceid=CN:zh-Hans` (o `SG`) y `hl=zh-TW&gl=TW&ceid=TW:zh-Hant` (o `HK`/`MO`), manteniendo el comportamiento actual para los demás idiomas del SO.
       - Pasar la clave normalizada de idioma (incluyendo `'zh-Hans'` y `'zh-Hant'`) a `buildFallbackNewsArticles(...)`.
     - En `news.adapter.ts`: añadir plantillas de respaldo offline localizadas para los 7 nuevos idiomas (`fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`) completando los **10 idiomas** con URLs oficiales por región.
- **Criterios de aceptación:**
  - `0` imports de `react-native` o `expo-*` en toda la capa `02-data`.
  - `0` peticiones HTTP extra para `species.names` (reutiliza `/pokemon-species/{id}`).
  - Smoke test real contra PokéAPI REST (`/pokemon-species/6`) y GraphQL `v1beta2` (`movenames`) devolviendo nombres localizados reales para `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant` y respaldo limpio en `pt`.
  - `0` `any`, barrels `.ts` puros y 100% comentarios EN/ES.

---

### `B8-PLAT-01` — [P0] Creación de los 7 nuevos diccionarios y actualización de `en`/`es`/`pt` a paridad estricta 10 idiomas (203 llaves)
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B8-DATA-01`
- **Archivos a crear/modificar:**
  - `src/shared/i18n/locales/en.json` *(agregar 7 llaves en `language.options.*` → **203 llaves hoja**)*
  - `src/shared/i18n/locales/es.json` *(agregar 7 llaves en `language.options.*` → **203 llaves hoja**)*
  - `src/shared/i18n/locales/pt.json` *(agregar 7 llaves en `language.options.*` → **203 llaves hoja**)*
  - `src/shared/i18n/locales/fr.json` *(nuevo — 203 llaves en francés natural)*
  - `src/shared/i18n/locales/de.json` *(nuevo — 203 llaves en alemán natural)*
  - `src/shared/i18n/locales/it.json` *(nuevo — 203 llaves en italiano natural)*
  - `src/shared/i18n/locales/ja.json` *(nuevo — 203 llaves en japonés natural, tipos y regiones oficiales Pokémon)*
  - `src/shared/i18n/locales/ko.json` *(nuevo — 203 llaves en coreano natural, tipos y regiones oficiales Pokémon)*
  - `src/shared/i18n/locales/zh-Hans.json` *(nuevo — 203 llaves en chino simplificado natural, terminología oficial 宝可梦)*
  - `src/shared/i18n/locales/zh-Hant.json` *(nuevo — 203 llaves en chino tradicional natural, terminología oficial 寶可夢)*
- **Especificación técnica:**
  - Agregar en los 10 archivos bajo `language.options`:
    `"fr": "Français"`, `"de": "Deutsch"`, `"it": "Italiano"`, `"ja": "日本語"`, `"ko": "한국어"`, `"zh-Hans": "简体中文"`, `"zh-Hant": "繁體中文"`.
  - Traducir las **203 llaves hoja** en cada uno de los 7 archivos nuevos (cubriendo `tabs`, `screens`, `common`, `home`, `pokedex` incluidos los 18 tipos y las 9 generaciones/regiones, `pokemonDetail` incluidos `stats`, `evolution.triggers`, `matchups`, `favorites`, `topTier`, `news`, `privacy`, `quickPreview` y `language`), preservando **exactamente** todos los placeholders `{{...}}` (`{{value}}`, `{{shown}}`, `{{total}}`, `{{type}}`, `{{level}}`, `{{item}}`, `{{species}}`, `{{move}}`, `{{location}}`, `{{name}}`, `{{count}}`, `{{progress}}`, `{{loaded}}`, `{{language}}`).
- **Criterios de aceptación:**
  - **203 / 203** llaves hoja idénticas en los **10 archivos JSON**, `0` cadenas vacías, `0` llaves faltantes/sobrantes, `0` discrepancias en placeholders `{{...}}` y **0 paquetes npm nuevos**.

---

### `B8-PLAT-02` — [P0] Motor `i18next` 10 idiomas, detección script/región y `localeResolution.ts`
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B8-DATA-01`, `B8-PLAT-01`
- **Archivos a modificar:**
  - `src/shared/i18n/i18n.ts`
  - `src/shared/i18n/localeResolution.ts`
  - `src/shared/i18n/index.ts` *(verificar exports públicos; mantener `locales/*.json` privados)*
- **Especificación técnica:**
  1. En `i18n.ts`:
     - Importar y registrar los 10 diccionarios (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`) validando los 9 secundarios con `: TranslationDictionary` en compilación.
     - En `initI18n()`: añadir `supportedLngs: [...SUPPORTED_APP_LANGUAGES]` y `load: 'currentOnly'` para preservar códigos con guion (`zh-Hans`, `zh-Hant`).
     - En `detectDeviceLanguage()`: recorrer `Localization.getLocales()` evaluando `normalizeAppLanguage(locale.languageTag, locale.regionCode) ?? normalizeAppLanguage(locale.languageCode, locale.regionCode)` (tag primero para respetar `zh-Hant-US`).
     - En `getCurrentLanguage()`: delegar en `normalizeAppLanguage(i18next.resolvedLanguage ?? i18next.language) ?? DEFAULT_LANGUAGE`.
  2. En `localeResolution.ts`:
     - Expandir `DEFAULT_REGION_BY_APP_LANGUAGE` a los 10 idiomas (`en: 'US'`, `es: 'ES'`, `pt: 'BR'`, `fr: 'FR'`, `de: 'DE'`, `it: 'IT'`, `ja: 'JP'`, `ko: 'KR'`, `'zh-Hans': 'CN'`, `'zh-Hant': 'TW'`).
     - Actualizar `resolveActiveAppLanguage` para usar `normalizeAppLanguage(deviceLocale.languageTag, deviceLocale.regionCode) ?? normalizeAppLanguage(deviceLocale.languageCode, deviceLocale.regionCode) ?? DEFAULT_APP_LANGUAGE`.
     - Actualizar `resolveEffectiveLocale`: cuando hay override manual, comparar `normalizeAppLanguage(deviceLocale.languageTag, deviceLocale.regionCode) === preference` para conservar la región del dispositivo cuando coincida (ej. `zh-Hant` en dispositivo `zh-HK` → `zh-Hant-HK`; `fr` en `fr-CA` → `fr-CA`; `zh-Hans` en `en-US` → `zh-Hans-CN`), produciendo `languageCode: preference`, `regionCode: resolvedRegion`, `languageTag: '${preference}-${resolvedRegion}'` y `cacheKey: '${preference}-${resolvedRegion}'`.
- **Criterios de aceptación:**
  - `npx tsc --noEmit` → **0 errores globales** y `npx expo-doctor` → **18/18 checks** (`0` dependencias nuevas).
  - `locales/*.json` permanecen privados (no expuestos en `src/shared/i18n/index.ts`), `0` `any`, comentarios bilingües EN/ES.

---

### `B8-UI-01` — [P0] `LanguageSelectorModal` scrollable (11 opciones), etiquetas píldora Home y `localizedName` en Detalle / Quick Preview
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B8-DATA-02`, `B8-PLAT-02`
- **Archivos a modificar:**
  - `src/features/home/components/LanguageSelectorModal.tsx` *(≤ 180 LOC)*
  - `src/features/home/components/LanguageSelectorModal.styles.ts` *(≤ 180 LOC)*
  - `src/features/home/components/HomeContainer.tsx` *(≤ 180 LOC)*
  - `src/features/pokemon-detail/components/PokemonDetailView.tsx` *(≤ 180 LOC)*
  - `src/features/pokemon-detail/components/PokemonHeader.tsx` *(≤ 180 LOC)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewCard.tsx` *(≤ 180 LOC)*
- **Especificación técnica:**
  1. **`LanguageSelectorModal.tsx` & `.styles.ts`:**
     - Expandir `ORDERED_LANGUAGE_OPTIONS` a las **11 opciones**: `'system'`, `'en'`, `'es'`, `'pt'`, `'fr'`, `'de'`, `'it'`, `'ja'`, `'ko'`, `'zh-Hans'`, `'zh-Hant'`.
     - Calcular `maxModalHeight = Math.round(windowHeight * MODAL_MAX_HEIGHT_RATIO)` con `useWindowDimensions()` (`MODAL_MAX_HEIGHT_RATIO = 0.78`) y aplicar `maxHeight: maxModalHeight` en `styles.card`.
     - Mantener `headerRow` fija arriba y renderizar las 11 opciones dentro de `<ScrollView style={styles.optionsScroll} contentContainerStyle={styles.optionsList} showsVerticalScrollIndicator>` conservando el `Pressable` backdrop como hermano externo (cero intercepción de scroll en Android).
     - Mantener `LanguageSelectorModal` estrictamente privado en `src/features/home/components/`.
  2. **`HomeContainer.tsx`:**
     - Definir mapa tipado `LANGUAGE_SHORT_BADGES: Readonly<Record<SupportedAppLanguage, string>>` (`en: 'EN'`, `es: 'ES'`, `pt: 'PT'`, `fr: 'FR'`, `de: 'DE'`, `it: 'IT'`, `ja: 'JA'`, `ko: 'KO'`, `'zh-Hans': '简体'`, `'zh-Hant': '繁體'`).
     - Computar `activeLanguageBadge = preference === 'system' ? t('language.systemBadge') : LANGUAGE_SHORT_BADGES[preference]`.
  3. **`PokemonDetailView.tsx`, `PokemonHeader.tsx` y `PokemonQuickPreviewCard.tsx`:**
     - En `PokemonDetailView.tsx`: pasar `name: pokemon?.localizedName ?? fallbackName` a `PokemonHeader` (y evitar sobreescribir la capitalización oficial de nombres localizados en `PokemonHeader` cuando `name` ya viene formateado — `formatDisplayName` solo capitaliza la primera letra si es ASCII minúscula, sin alterar CJK ni puntuación).
     - En `PokemonQuickPreviewCard.tsx`: renderizar `detail?.localizedName ?? formatDisplayName(pokemon.name)` como título de la tarjeta y usar la misma etiqueta segura en accesibilidad.
- **Criterios de aceptación:**
  - Todos los archivos UI modificados ≤ **180 LOC**.
  - `0` colores hardcodeados, `0` `any`, `0` textos JSX visibles hardcodeados, `0` llamadas a API/TanStack Query desde UI, `LanguageSelectorModal` permanece privado (`src/features/home/index.ts` solo expone `HomeContainer`).
  - `npx tsc --noEmit` limpio y 100% comentarios bilingües EN/ES.

---

### `B8-QA-01` — [P0] Gate QA del Ciclo 8 — Paridad Total 10 Idiomas PokéAPI
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B8-UI-01` (todos los tickets `B8-DATA-*`, `B8-PLAT-*`, `B8-UI-*` integrados)
- **Entregable:** `docs/audit/12_CYCLE8_10_LANG_QA.md`
- **Protocolo de verificación obligatorio:**
  1. **Salud estática y Expo SDK 54:**
     - `npx tsc --noEmit` → **0 errores**.
     - `npx expo-doctor --verbose` → **18/18 checks** y `git diff` confirmando **0 cambios en `package.json`/`package-lock.json`/`app.json`** (**0 dependencias npm nuevas**).
     - Auditoría AST/estática global: `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados, `0` imports RN/Expo en `02-data`, `0` deep imports, **36/36 barrels `.ts` puros**, todos los UI nuevos/modificados ≤ **180 LOC** y **100% comentarios bilingües EN/ES**.
  2. **Paridad estricta de 10 diccionarios (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`):**
     - Script ejecutable confirmando **203 / 203** llaves hoja en los 10 archivos JSON, **0 llaves faltantes/sobrantes**, **0 cadenas vacías**, **0 discrepancias de placeholders `{{...}}`**, y verificación de traducciones genuinas en los 7 nuevos idiomas (no copias en inglés).
  3. **Suite ejecutable en Node (lógica pura):**
     - `normalizeAppLanguage` + `migratePersistedLanguage`: matriz completa (`zh-CN` → `zh-Hans`, `zh-SG` → `zh-Hans`, `zh` → `zh-Hans`, `zh-Hans-CN` → `zh-Hans`, `zh-TW` → `zh-Hant`, `zh-HK` → `zh-Hant`, `zh-MO` → `zh-Hant`, `zh-Hant-US` → `zh-Hant`, `ja-JP` → `ja`, `ja-Hrkt` → `ja`, `fr-CA` → `fr`, `de-AT` → `de`, `it-CH` → `it`, `ko-KR` → `ko`, `pt-BR` → `pt`, `es-MX` → `es`, `en-GB` → `en`, `ru-RU` / corruptos → `system`, retrocompatibilidad v1).
     - `resolveActiveAppLanguage` + `resolveEffectiveLocale`: los 10 idiomas en modo `'system'` y manual (con y sin coincidencia de región: `zh-Hant` + `zh-HK` → `zh-Hant-HK`; `zh-Hans` + `en-US` → `zh-Hans-CN`; `fr` + `fr-CA` → `fr-CA`).
     - `resolveNewsLocale` + `buildGoogleNewsRssUrl` + `buildFallbackNewsArticles`: verificar `hl`/`gl`/`ceid` y query `q` para los 10 idiomas (especialmente `zh-Hans` → `q=宝可梦&hl=zh-CN&gl=CN&ceid=CN:zh-Hans` y `zh-Hant` → `q=寶可夢&hl=zh-TW&gl=TW&ceid=TW:zh-Hant`) y artículos offline localizados para los 10 idiomas.
     - `cleanFlavorText` + `resolveLocalizedPokemonName`: casing mixto (`ja-Hrkt`, `zh-Hans`, `zh-Hant`), especies base y formas alternas (`charizard-mega-x`), y respaldo `pt` sin vacíos.
  4. **Smoke test en vivo contra PokéAPI REST y GraphQL `v1beta2`:**
     - **REST `/pokemon-species/6` (Charizard):** verificar `resolveLocalizedPokemonName` y `cleanFlavorText` devolviendo *Dracaufeu* (`fr`), *Glurak* (`de`), *リザードン* (`ja`), *리자몽* (`ko`), *喷火龙* (`zh-Hans`), *噴火龍* (`zh-Hant`), *Charizard* (`en`/`es`/`pt`/`it`) y descripciones no vacías en los 10 idiomas.
     - **GraphQL `v1beta2` (`fetchLocalizedMoveNamesMap`):** verificar resolución en vivo (938 movimientos, `0` vacíos) en `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant` y respaldo en `pt`.
  5. **Matriz de validación manual en emulador Android / iOS:**
     - Scroll fluido en `LanguageSelectorModal` con las **11 opciones** y cierre limpio por scrim exterior / botón cerrar / Back Android.
     - Cambio en caliente a **Français**, **Deutsch**, **Italiano**, **日本語**, **한국어**, **简体中文**, **繁體中文** verificando: píldora compacta en Home (`FR`, `DE`, `IT`, `JA`, `KO`, `简体`, `繁體`), UI completa traducida, nombre localizado en Detalle y Quick Preview (*Dracaufeu*, *Glurak*, *リザードン*, *리자몽*, *喷火龙*, *噴火龍*), `About` + `Moves` localizados, Favoritos conservando slug íntegro, y **Pokémon News** en el idioma elegido.
     - Detección automática del SO (`zh-CN` → `简体中文`, `zh-TW` → `繁體中文`, `ja-JP` → `日本語`, `fr-FR` → `Français`) y persistencia tras cierre forzado sin parpadeo.

---

## 5. Criterios de Cierre del Ciclo 8

El Ciclo 8 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Todos los tickets `B8-DATA-01`, `B8-DATA-02`, `B8-PLAT-01`, `B8-PLAT-02` y `B8-UI-01` estén integrados en `main`.
2. El Gate QA `B8-QA-01` (`docs/audit/12_CYCLE8_10_LANG_QA.md`) emita dictamen **APROBADO** con paridad estricta **203/203** en los **10 idiomas** y smoke tests reales de PokéAPI REST + GraphQL `v1beta2` en verde.
3. El usuario confirme la validación manual en emulador Android/iOS (modal scrollable de 11 opciones, detección automática incluyendo `zh-CN`/`zh-TW`/`ja`, nombres/descripciones/movimientos localizados y Pokémon News sincronizado).
