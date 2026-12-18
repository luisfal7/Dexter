# 07 — Blueprint del Ciclo 7: Internacionalización Total Automática (EN / ES / PT), Selector Persistido y Localización de PokéAPI (`B7-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 completado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 7:** Prefijo único **`B7-`** (`B7-DATA-XX`, `B7-PLAT-XX`, `B7-UI-XX`, `B7-QA-XX`)

---

## 1. Objetivo del Ciclo 7

Consolidar a **Dexter** como una aplicación **100% multilingüe** con soporte completo para **English (`en`)**, **Español (`es`)** y **Português (`pt`)**, combinando detección automática del sistema con control manual persistido:
1. **Detección automática del idioma del sistema por defecto (`'system'`):** Al arrancar, la app detecta automáticamente el idioma del teléfono vía `expo-localization` (`en-*`, `es-*`, `pt-BR`, `pt-PT` con respaldo limpio a `'en'` para idiomas no soportados) y reacciona automáticamente al volver de segundo plano (`AppState === 'active'`) cuando el usuario cambia el idioma del SO.
2. **Selector de idioma en Home con persistencia sin parpadeos:** Añadir un botón accesible en la cabecera de **Home / Pokédex** que abra un modal con **4 opciones** (**Automático (Sistema)**, **Español**, **English**, **Português**), persistiendo la preferencia (`'system' | 'en' | 'es' | 'pt'`) en `AsyncStorage` mediante Zustand v5 y actualizando en caliente toda la app (UI, descripciones, movimientos y **Pokémon News**, incluido feed RSS en portugués para `'pt'`).
3. **Cobertura 100% EN / ES / PT + Localización de datos de PokéAPI (`About` y `Moves`):** Incorporar `pt.json` con **paridad estricta de 3 idiomas (`en.json` = `es.json` = `pt.json`)**, corregir brechas residuales detectadas en la auditoría (`PokemonMoves`, `formatEvolutionTriggers`, `PokemonListContainer`, `news.adapter`) y resolver nombres localizados de movimientos mediante **1 sola petición GraphQL `v1beta2`** cacheada en TanStack Query + `AsyncStorage` con cadena defensiva de respaldo para `'pt'` (`pt-br` → `pt` → `en`).

### Índice de Tracks del Ciclo 7

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Detección automática EN/ES/PT + Store persistido + Selector en Home + Paridad 100% 3 idiomas + Sync de News + Localización PokéAPI (`About` y `Moves`) | **P0** | `B7-DATA-01`, `B7-PLAT-01`, `B7-DATA-02`, `B7-UI-01`, `B7-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [11_CYCLE7_I18N_QA.md](../audit/11_CYCLE7_I18N_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Diagnóstico Exacto) — ✅ TRACK 1 COMPLETADO

> **Cierre de Track 1 y Ciclo 7 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B7-DATA-01` (`654d0c1`), `B7-PLAT-01` (`2c38c31`), `B7-DATA-02` (`917e3cf`) y `B7-UI-01` (`ff62253`) fueron integrados, aprobados por el Gate QA `B7-QA-01` en [11_CYCLE7_I18N_QA.md](../audit/11_CYCLE7_I18N_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks con 0 dependencias npm nuevas, paridad estricta **196/196/196 llaves EN/ES/PT**, 0 textos JSX hardcodeados vía AST, 5/5 bloques Node PASS, smoke test real GraphQL `v1beta2` con 938/938 movimientos, 36/36 barrels `.ts` puros, todos los componentes UI ≤ 174 LOC y 100% comentarios EN/ES) y **validados manualmente en emulador Android**, confirmando la cobertura completa en **EN/ES**, el selector persistido sin parpadeo, las noticias RSS localizadas y el **respaldo limpio de PokéAPI en PT** sin cadenas vacías.

Se auditaron todos los módulos de `src/shared/i18n/`, `src/shared/store/`, `src/shared/components/`, `src/features/**` y `app/**` (verificando además `package.json`: **0 dependencias npm nuevas requeridas**; `expo-localization ~17.0.9`, `i18next ^27.2.11`, `react-i18next ^18.0.3`, `zustand ^5.0.10`, `@react-native-async-storage/async-storage ^2.2.0` y `pokeApiGraphQlClient` ya están certificados).

### 2.1 Brechas en Detección de Idioma y Ciclo de Vida (`src/shared/i18n/` y `app/_layout.tsx`)
1. **Falta total de soporte para Portugués (`pt`):**
   - `src/shared/i18n/i18n.ts:9` define `SUPPORTED_LANGUAGES = ['en', 'es'] as const` y solo registra `en.json` y `es.json` (**187 llaves hoja**). Cualquier dispositivo en `pt-BR` o `pt-PT` cae siempre a inglés (`'en'`).
2. **Detección puntual solo al importar el módulo y sin respaldo por `languageTag`:**
   - `initI18n()` (`src/shared/i18n/i18n.ts:100-123`) se ejecuta una única vez en `app/_layout.tsx:13`.
   - `detectDeviceLanguage()` (`src/shared/i18n/i18n.ts:79-96`) solo lee `locale.languageCode?.toLowerCase()`, omitiendo el respaldo al primer subtag de `locale.languageTag` que sí implementa `deviceLocale.ts:108-110` para dispositivos OEM que envían `languageCode: null` o etiquetas con guion bajo (`pt_BR`).
   - Cuando el usuario cambia el idioma del SO en ajustes y regresa a Dexter, `useDeviceLocale()` refresca las noticias pero **nada actualiza `i18next`**, dejando la interfaz en el idioma anterior hasta reiniciar el proceso.
3. **Ausencia de preferencia persistida e hidratación sin parpadeos:**
   - No existe `useLanguageStore` en `src/shared/store/`, ni sincronización en `app/_layout.tsx` que espere la rehidratación de `AsyncStorage` antes de montar `<Stack>` cuando el usuario tiene un override manual guardado.

### 2.2 Brechas en Noticias (`src/features/news/`)
1. **Desconexión de override manual (`src/features/news/hooks/usePokemonNews.ts:22`):**
   - `usePokemonNews` consume directamente `useDeviceLocale()`, por lo que un cambio manual de idioma desde Home no refrescaría el feed RSS, la `queryKey` ni el formato de fecha (`localeTag`) en `NewsCard.tsx:49`.
2. **Respaldo offline sin portugués (`src/features/news/services/news.adapter.ts:110-123`):**
   - `buildFallbackNewsArticles(languageCode)` solo contempla `SPANISH_FALLBACK_TEMPLATES` (`es`) y `ENGLISH_FALLBACK_TEMPLATES`; falta `PORTUGUESE_FALLBACK_TEMPLATES` (`pt`, apuntando a `https://www.pokemon.com/br`).
   - *Nota positiva:* `news.service.ts:41` ya incluye `pt: 'BR'` en `DEFAULT_REGION_BY_LANGUAGE`, por lo que `buildGoogleNewsRssUrl` generará automáticamente `hl=pt-BR&gl=BR&ceid=BR:pt` (o `pt-PT` si el teléfono está en `pt-PT`).

### 2.3 Auditoría Pantalla por Pantalla y Brechas en PokéAPI (`src/features/**` y `app/**`)
- **Cobertura base de textos estáticos verificada (limpia):** Un escaneo JSX completo sobre `app/**` y `src/**` confirmó **0 textos visibles hardcodeados** en `app/` (9 rutas wrapper), `PrivacyPolicyView.tsx`, `HomeView.tsx`, `PokemonAbout.tsx`, `PokemonStats.tsx`, `PokemonDetailTabs.tsx`, `PokemonHeader.tsx` (incluyendo `TypeBadge` con `label` localizado), `PokemonQuickPreviewCard.tsx`, `PokemonTypeMatchups.tsx`, `FavoritesView.tsx`, `FavoritePokemonCard.tsx`, `TopTierView.tsx`, `TopTierItem.tsx`, `TopTierSortButton.tsx`, `PokemonSearchBar.tsx`, `PokemonSearchOverlay.tsx`, `PokemonSearchOverlayBody.tsx`, `GenerationsListContainer.tsx`, `TypeListContainer.tsx`, `NewsFeedView.tsx` y `PokemonNewsSheet.tsx`.
- **5 brechas concretas detectadas para resolver en Ciclo 7:**
  1. **Movimientos sin localizar (`pokemonDetail.adapter.ts:255` + `PokemonMoves.tsx:56`):** `moves` actualmente solo reemplaza guiones del slug inglés de REST (`/pokemon/{id}`, ej. `"swords dance"`), y `PokemonMoves.tsx:56` fuerza `textTransform: 'capitalize'`, lo cual deformaría preposiciones en español/portugués (ej. `"Bola De Fogo"` o `"Danza De Espadas"`).
  2. **Cadena de fallback incompleta en `cleanFlavorText` (`pokemonDetail.adapter.ts:132-150`):** Solo busca coincidencia exacta `preferredLanguage.split('-')[0]` → `'en'` → `entries[0]`, sin cadena explícita para portugués (`['pt-br', 'pt', 'en']`) ni filtro contra entradas vacías/espacios tras sanear saltos de línea.
     - *Hecho verificado de PokéAPI:* La base upstream de PokéAPI (`/api/v2/language/`) actualmente publica `en`, `es`, `fr`, `de`, `it`, `ja`, `ko`, `zh-*` y **no incluye traducciones nativas `pt`/`pt-br`** en la mayoría o totalidad de especies y movimientos. Por ello la cadena `['pt-br', 'pt', 'en']` es obligatoria: aprovecha automáticamente `pt`/`pt-br` si PokéAPI los incorpora en el futuro y cae de forma limpia y garantizada a `'en'` sin devolver jamás cadenas vacías.
  3. **Tipos sin traducir en gatillos de evolución (`src/features/pokemon-detail/components/formatEvolutionTriggers.ts:49-52, 77-80`):** Los casos `knowsMoveType` y `withType` interpolan el slug crudo en inglés (`condition.type`, ej. `"fairy"`) en lugar de traducirlo mediante `t('pokedex.types.' + condition.type, { defaultValue: condition.type })`.
  4. **Fragmentación potencial de caché en `usePokemonDetail` (`PokemonDetailContainer.tsx:65`, `PokemonQuickPreviewModal.tsx:32`, `usePokemonDetail.ts:42`):** Pasan `i18n.language` sin normalizar; normalizar a código base (`'en' | 'es' | 'pt'`) y usar `i18n.resolvedLanguage ?? i18n.language` evita fragmentar entradas como `'en'` vs `'en-US'` y garantiza recarga reactiva al cambiar idioma.
  5. **Título congelado en lista por generación (`PokemonListContainer.tsx:63-78`):** `GenerationsListContainer.tsx:57` envía `title: localizedName` como parámetro de ruta estático; resolver el título reactivamente desde `resolvedGeneration` (`t('pokedex.generations.' + resolvedGeneration + '.name', ...)`) antes de usar `resolvedTitleParam` garantiza reactividad incluso en deep links o cambios en caliente.

---

## 3. Diseño Arquitectónico para Track 1

### 3.1 Grafo Acíclico de Capas (DAG — Cero Dependencias Circulares)

Para evitar ciclos entre `src/shared/store/` (`02-data`) y `src/shared/i18n/` (`04-platform`), el flujo de dependencias es estrictamente unidireccional:

```mermaid
flowchart TD
    Types["src/shared/types/language.types.ts (02-data)<br/>SUPPORTED_APP_LANGUAGES · SupportedAppLanguage · LanguagePreference<br/>(0 imports externos)"]
    Store["src/shared/store/useLanguageStore.ts (02-data · 0 imports RN/Expo)<br/>Zustand v5 persist · version: 1 · partialize · migratePersistedLanguage · hasHydrated"]
    I18n["src/shared/i18n/ (04-platform)<br/>i18n.ts (en/es/pt + TranslationDictionary 3-way)<br/>localeResolution.ts (puro: resolveEffectiveLocale, resolveActiveAppLanguage)<br/>useSyncAppLanguage.ts + useEffectiveLocale()"]
    Root["app/_layout.tsx (04-platform)<br/>Monta useSyncAppLanguage() · espera hidratación antes de Stack (sin parpadeo)"]
    HomeUI["src/features/home/components/ (03-ui)<br/>HomeView (botón idioma en cabecera) + LanguageSelectorModal (4 opciones, ≤ 180 LOC)"]
    News["src/features/news/ (02-data)<br/>usePokemonNews consume useEffectiveLocale() · news.adapter agrega respaldo PT"]
    Detail["src/features/pokemon-detail/ (02-data + 03-ui)<br/>cleanFlavorText (cadena pt-br->pt->en) · 1 query GraphQL v1beta2 movenames cacheada 24h<br/>PokemonMoves sin textTransform capitalize · formatEvolutionTriggers traduce tipos"]

    Types --> Store
    Types --> I18n
    Store --> I18n
    I18n --> Root
    Store --> HomeUI
    I18n --> HomeUI
    I18n --> News
    I18n --> Detail
```

### 3.2 Resolución de Locale Efectivo (`localeResolution.ts` — Puro y Testeable en Node)

La función pura `resolveEffectiveLocale(preference: LanguagePreference, deviceLocale: DeviceLocale): DeviceLocale` gobierna de forma unificada **Pokémon News** (Google News RSS + `Intl.DateTimeFormat`) y el estado visual del selector:

| `preference` | `deviceLocale` del SO | Idioma UI (`i18next`) | `effectiveLocale` para News (`cacheKey` / RSS / Fechas) |
|---|---|---|---|
| `'system'` | `es-MX` | `'es'` | `es-MX` (`hl=es-MX&gl=MX&ceid=MX:es`) |
| `'system'` | `pt-PT` | `'pt'` | `pt-PT` (`hl=pt-PT&gl=PT&ceid=PT:pt`) |
| `'system'` | `fr-FR` | `'en'` *(fallback UI)* | `fr-FR` *(preserva noticias en francés del SO)* |
| `'pt'` *(manual)* | `en-US` | `'pt'` | `pt-BR` (`hl=pt-BR&gl=BR&ceid=BR:pt`, región por defecto de `pt`) |
| `'pt'` *(manual)* | `pt-PT` | `'pt'` | `pt-PT` *(preserva región `PT` del dispositivo al coincidir idioma)* |
| `'es'` *(manual)* | `es-AR` | `'es'` | `es-AR` *(preserva región `AR` del dispositivo al coincidir idioma)* |
| `'es'` *(manual)* | `en-US` | `'es'` | `es-ES` (`hl=es-ES&gl=ES&ceid=ES:es`, región por defecto de `es`) |
| `'en'` *(manual)* | `es-MX` | `'en'` | `en-US` (`hl=en-US&gl=US&ceid=US:en`, región por defecto de `en`) |

### 3.3 Hidratación Sin Parpadeo y Reactividad al Cambio de Idioma del SO (`useSyncAppLanguage`)
1. `initI18n()` inicializa `i18next` síncronamente con `detectDeviceLanguage()` (usando `languageCode` con fallback al primer subtag de `languageTag` recorriendo toda la lista ordenada `Localization.getLocales()`).
2. `useSyncAppLanguage()` (en `src/shared/i18n/useSyncAppLanguage.ts`, invocado en `app/_layout.tsx`):
   - Se suscribe a `useLanguageStore` (`preference`, `hasHydrated`) y a `useDeviceLocale()` (que ya escucha `AppState === 'active'`).
   - Cuando `hasHydrated === true`, calcula `targetLanguage = preference === 'system' ? detectDeviceLanguage() : preference`.
   - Si `getCurrentLanguage() !== targetLanguage`, invoca `await changeLanguage(targetLanguage)`.
   - Expone `isLanguageReady` (true en cuanto `hasHydrated` termina y `changeLanguage` sincroniza, con un **temporizador failsafe de 1500 ms** para que la app nunca se bloquee si `AsyncStorage` fallara).
   - Mientras `!isLanguageReady`, `app/_layout.tsx` renderiza una vista mínima con `backgroundColor: colors.primary` dentro de `SafeAreaProvider` (evitando flasheo de texto en idioma incorrecto en arranque con override manual, sin instalar paquetes nuevos).

### 3.4 Estrategia Óptima para Localización de Movimientos vía PokéAPI GraphQL `v1beta2`

En lugar de ejecutar N peticiones REST (`GET /move/{slug}`) por cada Pokémon o 1 petición GraphQL repetida en cada pantalla de detalle (consumiendo el límite horario de PokéAPI GraphQL de ~100–200 req/h), se adopta un **diccionario global cacheado por idioma en 1 única petición GraphQL**:

```graphql
query LocalizedMoveNames($languages: [String!]!) {
  move(order_by: { id: asc }) {
    name
    movenames(where: { language: { name: { _in: $languages } } }) {
      name
      language {
        name
      }
    }
  }
}
```

- **Costo de red:** **1 única petición POST** a `pokeApiGraphQlClient` (`https://graphql.pokeapi.co/v1beta2`) para los ~937 movimientos de toda la saga (~15–20 KB comprimidos), cacheada con:
  - `queryKey`: `[...queryKeys.pokemonDetail, 'move-names-v1', normalizedLang]`
  - `staleTime`: **24 horas** (`86_400_000 ms`, igual que `TOP_TIER_STALE_TIME_MS`) y persistida automáticamente en `AsyncStorage` por `PersistQueryClientProvider` (`gcTime: 72h`).
  - *Nota de implementación para `02-data`:* Verificar con un smoke test real contra `https://graphql.pokeapi.co/v1beta2` los nombres exactos de relación `move` → `movenames` → `language { name }` antes de cerrar `B7-DATA-02`.
- **Cadena defensiva de idiomas (`getPokeApiLanguageChain`):**
  - `'es'` → `['es', 'en']`
  - `'pt'` → `['pt-br', 'pt', 'en']` *(busca primero portugués si algún día se añade en PokéAPI y respalda limpiamente en `'en'` sin devolver vacíos)*
  - `'en'` → `['en']`
- **Resiliencia no bloqueante (Nivel 2):**
  - `PokemonDetail` añade `moveSlugs: string[]` (elevando el segmento de caché de detalle de `'detail-v2'` a `'detail-v3'` para aislar entradas antiguas en `AsyncStorage` sin `moveSlugs`).
  - `usePokemonDetail` ejecuta la consulta del detalle (`detail-v3`) y la del diccionario de movimientos (`move-names-v1`) en paralelo y combina ambos en `useMemo` vía `resolveLocalizedMoveNames(pokemon.moveSlugs, moveNamesMap)`.
  - Si la consulta GraphQL está cargando, falla por red o no contiene un slug específico, el adaptador devuelve `formatMoveFallbackLabel(slug)` (Title Case limpio, ej. `"Swords Dance"`), **sin bloquear jamás `About`, `Stats`, `Quick Preview` ni dejar filas vacías**.

### 3.5 Diseño UX del Selector de Idioma en Home (`03-ui`)
- **Disparador en cabecera de `HomeView.tsx`:** Alinear `headerTitle` (`Pokédex`) en una fila (`headerTopRow`: `flexDirection: 'row'`, `justifyContent: 'space-between'`, `alignItems: 'center'`) junto a un botón compacto en píldora (`backgroundColor: colors.overlayLight`, `borderRadius: radii.pill`, ícono `globe-outline` + etiqueta corta `AUTO` / `ES` / `EN` / `PT`, `hitSlop={metrics.hitSlop}`, `accessibilityRole="button"`).
- **Modal `LanguageSelectorModal` (privado en `src/features/home/components/`, ≤ 180 LOC):**
  - Misma arquitectura robusta de `Modal` con backdrop scrim (`Pressable` hermano) probada en `PokemonQuickPreviewModal` y `PokemonSearchOverlay` (cierre al tocar fuera, botón cerrar y Back nativo de Android).
  - Muestra título (`language.selectorTitle`), subtítulo (`language.selectorSubtitle`) y **4 opciones claras** en orden:
    1. **Automático (Sistema)** (`'system'`) — con subtítulo dinámico del idioma detectado (ej. `language.systemDetected`: `"Detectado: Español"` / `"Detected: English"` / `"Detectado: Português"`).
    2. **Español** (`'es'`) — nombre nativo + indicador de selección (`checkmark-circle`).
    3. **English** (`'en'`) — nombre nativo + indicador de selección.
    4. **Português** (`'pt'`) — nombre nativo + indicador de selección.
  - Al seleccionar cualquier opción, actualiza `useLanguageStore.setPreference(option)` y cierra el modal de inmediato; toda la app (`Home`, `News`, `Pokédex`, `Detail`, `Quick Preview`, `Favorites`, `Top Tier`, `Privacy`) se re-renderiza en caliente.

---

## 4. Tickets Atómicos Priorizados — Ciclo 7 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B7-DATA-01<br/>(02-data — language.types + useLanguageStore)"]
    P1["B7-PLAT-01<br/>(04-platform — pt.json, i18n, localeResolution, _layout)"]
    D2["B7-DATA-02<br/>(02-data — News sync/PT + About/Moves GraphQL)"]
    U1["B7-UI-01<br/>(03-ui — Home selector + polish Moves/Triggers/List)"]
    Q1["B7-QA-01<br/>(05-qa — Gate Track 1 + Paridad 3 idiomas)"]

    D1 --> P1
    P1 --> D2
    P1 --> U1
    D2 --> U1
    U1 --> Q1
```

---

### `B7-DATA-01` — [P0] Tipos compartidos de idioma y Store persistido Zustand v5 (`useLanguageStore`)
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (primer ticket ejecutable)
- **Archivos a crear/modificar:**
  - `src/shared/types/language.types.ts` *(nuevo)*
  - `src/shared/types/index.ts` *(re-exportar tipos y constantes de idioma)*
  - `src/shared/store/useLanguageStore.ts` *(nuevo)*
  - `src/shared/store/index.ts` *(re-exportar store, versión, helper de migración y tipos)*
- **Especificación técnica:**
  1. En `language.types.ts` definir y exportar `SUPPORTED_APP_LANGUAGES = ['en', 'es', 'pt'] as const`, `SupportedAppLanguage`, `LANGUAGE_PREFERENCES = ['system', 'en', 'es', 'pt'] as const`, `LanguagePreference` y el guard puro `isSupportedAppLanguage(value: string | null | undefined): value is SupportedAppLanguage`.
  2. En `useLanguageStore.ts` implementar Zustand v5 con `persist` + `createJSONStorage<PersistedLanguageState>(() => AsyncStorage)`:
     - Clave de almacenamiento: `'dexter-language-storage'` (`LANGUAGE_STORE_VERSION = 1`).
     - Estado inicial: `preference: 'system'`, `hasHydrated: false`.
     - Acciones: `setPreference(preference: LanguagePreference)`, `setHasHydrated(hydrated: boolean)`.
     - `partialize`: persistir **exclusivamente** `{ preference: state.preference }` (sin `hasHydrated` ni acciones).
     - Exportar helper puro `migratePersistedLanguage(persistedState: unknown): PersistedLanguageState` con type guards estrictos (`0` `any`), normalizando variantes regionales legacy/manuales (`'pt-BR'` → `'pt'`, `'es-MX'` → `'es'`, `'en-US'` → `'en'`, `'system'` → `'system'`) y cayendo a `{ preference: 'system' }` ante datos corruptos o no soportados.
     - `onRehydrateStorage`: garantizar `setHasHydrated(true)` tanto en éxito como en error (idéntico al patrón certificado de `useFavoritesStore.ts`).
- **Criterios de aceptación:**
  - `0` imports de `react-native`, `expo-*` o `@/shared/i18n` (sin ciclos).
  - `0` `any`, `npx tsc --noEmit` limpio, barrels `.ts` puros y 100% comentarios bilingües EN/ES.

---

### `B7-PLAT-01` — [P0] Soporte Portugués (`pt.json`), paridad 3 idiomas, resolución de locale efectivo y sincronización en `app/_layout.tsx`
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B7-DATA-01`
- **Archivos a crear/modificar:**
  - `src/shared/i18n/locales/pt.json` *(nuevo — traducción completa al portugués de todas las llaves)*
  - `src/shared/i18n/locales/en.json` *(agregar namespace `language.*`)*
  - `src/shared/i18n/locales/es.json` *(agregar namespace `language.*`)*
  - `src/shared/i18n/i18n.ts` *(registrar `'pt'`, validar `ptDictionary: TranslationDictionary`, mejorar `detectDeviceLanguage`)*
  - `src/shared/i18n/localeResolution.ts` *(nuevo — utilidades puras `resolveActiveAppLanguage`, `resolveEffectiveLocale`, `DEFAULT_REGION_BY_APP_LANGUAGE`)*
  - `src/shared/i18n/useSyncAppLanguage.ts` *(nuevo — hooks `useSyncAppLanguage` y `useEffectiveLocale`)*
  - `src/shared/i18n/index.ts` *(barrel `.ts` puro exportando los nuevos hooks y utilidades, manteniendo `locales/*.json` privados)*
  - `app/_layout.tsx` *(conectar `useSyncAppLanguage()` para arranque sin parpadeo y reacción automática a `AppState === 'active'`)*
- **Especificación técnica:**
  1. **Diccionarios (`en.json`, `es.json`, `pt.json`):**
     - Crear `pt.json` traduciendo al portugués natural las **187 llaves existentes** (incluyendo `privacy.*`, `pokemonDetail.*`, `pokedex.types.*`, `pokedex.generations.*`, `favorites.*`, `topTier.*`, `news.*`, `quickPreview.*`, `home.*`, `screens.*`, `tabs.*`, `common.*`).
     - Añadir el namespace `language` en los **3 archivos** con llaves idénticas y mismos placeholders `{{...}}`:
       - `language.buttonLabel` (accesibilidad del botón en Home, ej. `"Change language"` / `"Cambiar idioma"` / `"Alterar idioma"`)
       - `language.selectorTitle` (`"Language"` / `"Idioma"` / `"Idioma"`)
       - `language.selectorSubtitle` (`"Choose your preferred app language"` / `"Elige el idioma de la aplicación"` / `"Escolha o idioma do aplicativo"`)
       - `language.systemBadge` (`"AUTO"` / `"AUTO"` / `"AUTO"`)
       - `language.systemDetected` (`"Detected: {{language}}"` / `"Detectado: {{language}}"` / `"Detectado: {{language}}"`)
       - `language.options.system` (`"Automatic (System)"` / `"Automático (Sistema)"` / `"Automático (Sistema)"`)
       - `language.options.es` (`"Español"`)
       - `language.options.en` (`"English"`)
       - `language.options.pt` (`"Português"`)
     - En `i18n.ts`: reutilizar `SUPPORTED_APP_LANGUAGES` / `SupportedAppLanguage` de `@/shared/types` (manteniendo alias `SUPPORTED_LANGUAGES` / `SupportedLanguage` por retrocompatibilidad), declarar `const ptDictionary: TranslationDictionary = pt;` para exigir paridad en tiempo de compilación, y robustecer `detectDeviceLanguage()` inspeccionando `locale.languageCode` y el primer subtag de `locale.languageTag` (`pt-BR`, `pt_BR`, `pt-PT`, `es-*`, `en-*`).
  2. **Resolución pura (`localeResolution.ts`):**
     - `resolveActiveAppLanguage(preference, deviceLocale)`: devuelve `preference` si es manual (`en`/`es`/`pt`) o el idioma soportado de `deviceLocale.languageCode` con fallback a `'en'`.
     - `resolveEffectiveLocale(preference, deviceLocale)`: si `'system'`, retorna `deviceLocale` íntegro; si manual, conserva `deviceLocale.regionCode` cuando el idioma coincide o aplica la región por defecto (`en` → `US`, `es` → `ES`, `pt` → `BR`), actualizando `languageTag` y `cacheKey`.
  3. **Sincronización (`useSyncAppLanguage.ts` + `app/_layout.tsx`):**
     - `useEffectiveLocale()` combina `useLanguageStore((s) => s.preference)` + `useDeviceLocale()` vía `useMemo` + `resolveEffectiveLocale`.
     - `useSyncAppLanguage()` sincroniza `changeLanguage(targetLanguage)` tras `hasHydrated` y en cada cambio de `preference` o `deviceLocale.cacheKey` (`AppState === 'active'`), exponiendo `isLanguageReady` con guard de timeout (1500 ms) para prevenir bloqueo o parpadeo en `app/_layout.tsx`.
- **Criterios de aceptación:**
  - Paridad estricta 100% entre `en.json`, `es.json` y `pt.json` (mismas llaves, 0 vacíos, mismos placeholders `{{...}}`).
  - `npx tsc --noEmit` con 0 errores, `npx expo-doctor` 18/18, **0 paquetes npm nuevos**, 0 imports profundos en `app/_layout.tsx`, comentarios bilingües EN/ES.

---

### `B7-DATA-02` — [P0] Sincronización de News (override + respaldo PT) y localización PokéAPI (`About` + `Moves` vía GraphQL `v1beta2`)
- **Departamento dueño:** `02-data`
- **Dependencias:** `B7-DATA-01`, `B7-PLAT-01`
- **Archivos a modificar:**
  - `src/features/news/hooks/usePokemonNews.ts`
  - `src/features/news/services/news.adapter.ts`
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts`
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.service.ts`
  - `src/features/pokemon-detail/services/index.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
- **Especificación técnica:**
  1. **Pokémon News (`src/features/news/`):**
     - En `usePokemonNews.ts`: reemplazar `useDeviceLocale()` por `useEffectiveLocale()` (desde `@/shared/i18n`) para que la `queryKey` (`[...queryKeys.news, 'articles', effectiveLocale.cacheKey]`), el parámetro de `fetchPokemonNews(effectiveLocale)` y `localeTag` (`effectiveLocale.languageTag`) reaccionen en caliente al selector manual y al modo `'system'`.
     - En `news.adapter.ts`: agregar `PORTUGUESE_FALLBACK_TEMPLATES` (`https://www.pokemon.com/br`) y actualizar `buildFallbackNewsArticles(languageCode)` para soportar `'es'`, `'pt'` y fallback `'en'`.
  2. **Descripciones `About` (`pokemonDetail.adapter.ts`):**
     - Agregar y exportar `normalizeDetailLanguage(language?: string): SupportedAppLanguage` y `getPokeApiLanguageChain(language?: string): readonly string[]` (`'pt'` → `['pt-br', 'pt', 'en']`, `'es'` → `['es', 'en']`, `'en'` → `['en']`).
     - Actualizar `cleanFlavorText(entries, preferredLanguage)` para recorrer la cadena de candidatos en orden, descartando entradas cuyo texto saneado quede vacío, y cayendo a la primera entrada no vacía si ningún candidato coincide (garantizando 0 descripciones vacías en `'pt'` cuando exista inglés).
  3. **Movimientos localizados vía GraphQL `v1beta2` (`pokemon-detail`):**
     - En `pokemonDetail.dto.ts`: tipar `MoveLocalizedNameDto`, `MoveGraphQlRowDto` y `MoveNamesGraphQlResponseDto` (`0` `any`).
     - En `pokemonDetail.types.ts`: añadir `moveSlugs: string[]` a `PokemonDetail`.
     - En `pokemonDetail.service.ts`: implementar `fetchLocalizedMoveNamesMap(language: string): Promise<Readonly<Record<string, string>>>` usando `pokeApiGraphQlClient` (`https://graphql.pokeapi.co/v1beta2`) con 1 sola petición (`move` + `movenames`) filtrada por `getPokeApiLanguageChain(language)` (verificar el nombre exacto de relación contra el endpoint real antes de commitear). Ante fallo de red o error GraphQL, registrar warning solo en `__DEV__` y devolver `{}` (resiliencia silenciosa).
     - En `pokemonDetail.adapter.ts`:
       - Añadir `formatMoveFallbackLabel(slug: string): string` (convierte `'swords-dance'` → `'Swords Dance'`).
       - Añadir `adaptGraphQlMoveNamesToMap(rows, languageChain): Record<string, string>` (elige el primer nombre no vacío siguiendo la prioridad exacta de `languageChain`: `pt-br` → `pt` → `en`, o `es` → `en`).
       - Añadir `resolveLocalizedMoveNames(moveSlugs, moveNamesMap): string[]` (usa `moveNamesMap[slug]` si existe y no está vacío; si no, `formatMoveFallbackLabel(slug)`).
       - Actualizar `apiToPokemonDetail` para poblar `moveSlugs` (preservando el slug crudo) y `moves` inicializado con `formatMoveFallbackLabel`.
     - En `usePokemonDetail.ts`:
       - Normalizar idioma con `normalizeDetailLanguage(language)`.
       - Elevar `DETAIL_QUERY_CACHE_SEGMENT` a `'detail-v3'`.
       - Ejecutar en paralelo el query de diccionario de movimientos `queryKey: [...queryKeys.pokemonDetail, 'move-names-v1', normalizedLanguage]` con `staleTime: MOVE_NAMES_STALE_TIME_MS` (24h) y combinarlo con `data` mediante `useMemo` sin bloquear `isLoading` del detalle ni de Quick Preview.
- **Criterios de aceptación:**
  - `0` imports de `react-native` o `expo-*` en toda la capa `02-data`.
  - 1 sola petición GraphQL por idioma cacheada 24h en TanStack Query + `AsyncStorage`.
  - En `'es'`, movimientos como `swords-dance` / `razor-wind` / `thunderbolt` resuelven a nombres oficiales en español; en `'pt'`, caen limpiamente a inglés sin strings vacíos; sin red, caen a Title Case limpio.
  - `0` `any`, `npx tsc --noEmit` limpio, barrels `.ts` puros y 100% comentarios EN/ES.

---

### `B7-UI-01` — [P0] Botón y Modal Selector de Idioma en Home + Pulido de Localización en UI
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B7-DATA-01`, `B7-PLAT-01`, `B7-DATA-02`
- **Archivos a crear/modificar:**
  - `src/features/home/components/LanguageSelectorModal.tsx` *(nuevo, privado, ≤ 180 LOC)*
  - `src/features/home/components/LanguageSelectorModal.styles.ts` *(nuevo, privado)*
  - `src/features/home/components/HomeView.tsx` *(añadir botón de idioma en cabecera)*
  - `src/features/home/components/HomeView.styles.ts` *(estilos `headerTopRow`, `languageButton`, `languageButtonText` con tokens)*
  - `src/features/home/components/HomeContainer.tsx` *(conectar `useLanguageStore`, `useEffectiveLocale` y estado del modal)*
  - `src/features/pokemon-detail/components/PokemonMoves.tsx` *(quitar `textTransform: 'capitalize'` para respetar capitalización oficial localizada)*
  - `src/features/pokemon-detail/components/formatEvolutionTriggers.ts` *(traducir `condition.type` vía `t('pokedex.types.' + condition.type)` en `knowsMoveType` y `withType`)*
  - `src/features/pokemon-detail/components/PokemonDetailContainer.tsx` *(pasar `i18n.resolvedLanguage ?? i18n.language`)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewModal.tsx` *(pasar `i18n.resolvedLanguage ?? i18n.language`)*
  - `src/features/pokedex/components/PokemonListContainer.tsx` *(resolver título localizado de generación reactivamente desde `resolvedGeneration`)*
- **Especificación técnica:**
  1. **Botón en cabecera de `HomeView.tsx`:**
     - Añadir props `activeLanguageBadge: string` y `onOpenLanguageSelector: () => void` (más `languageModal?: React.ReactNode` o renderizado en `HomeContainer` siguiendo el patrón de `searchBar` / `newsSheet`).
     - Renderizar en `headerTopRow` el título `Pokédex` a la izquierda y el botón compacto de idioma a la derecha (`Ionicons` `globe-outline` + etiqueta corta `AUTO` / `ES` / `EN` / `PT`, `colors.overlayLight`, `colors.textInverse`, `radii.pill`, `accessibilityRole="button"`, `accessibilityLabel={t('language.buttonLabel')}`).
  2. **`LanguageSelectorModal.tsx` (≤ 180 LOC, `0` colores hardcodeados, `0` `any`):**
     - `Modal` transparente con `animationType="fade"`, `statusBarTranslucent`, `onRequestClose={onClose}` y scrim `Pressable` hermano para cierre al tocar fuera.
     - Lista de 4 opciones (`'system'`, `'es'`, `'en'`, `'pt'`) con estado seleccionado claro (`accessibilityState={{ selected }}`, borde/fondo `colors.primarySoft` + ícono `checkmark-circle` en `colors.primary`) y subtítulo dinámico en la opción `'system'` mostrando el idioma detectado del dispositivo (`t('language.systemDetected', { language: detectedLanguageLabel })`).
  3. **Pulido i18n en `pokemon-detail` y `pokedex`:**
     - Eliminar `textTransform: 'capitalize'` en `PokemonMoves.tsx:56` y asegurar `key` estable si hubiera nombres repetidos (`key={`${moveName}-${index}`}`).
     - Traducir `condition.type` en `formatEvolutionTriggers.ts` (`knowsMoveType`, `withType`).
     - Pasar `i18n.resolvedLanguage ?? i18n.language` en `PokemonDetailContainer.tsx` y `PokemonQuickPreviewModal.tsx`.
     - En `PokemonListContainer.tsx`, priorizar `t('pokedex.generations.' + resolvedGeneration + '.name', ...)` cuando `resolvedGeneration` exista antes del `resolvedTitleParam` estático.
- **Criterios de aceptación:**
  - Todos los archivos de componentes UI nuevos/modificados ≤ **180 LOC**.
  - `0` colores hardcodeados, `0` `any`, `0` textos visibles hardcodeados, `0` llamadas a API/TanStack Query desde UI.
  - `src/features/home/components/index.ts` y `src/features/home/index.ts` mantienen `LanguageSelectorModal` y estilos privados (solo `HomeContainer` público).
  - `npx tsc --noEmit` limpio y 100% comentarios bilingües EN/ES.

---

### `B7-QA-01` — [P0] Gate QA del Ciclo 7 — Internacionalización Total (EN / ES / PT) y Localización de PokéAPI
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B7-UI-01` (todos los tickets `B7-DATA-*`, `B7-PLAT-*`, `B7-UI-*` integrados)
- **Entregable:** `docs/audit/11_CYCLE7_I18N_QA.md`
- **Protocolo de verificación obligatorio:**
  1. **Salud estática y Expo SDK 54:**
     - `npx tsc --noEmit` → **0 errores**.
     - `npx expo-doctor` → **18/18 checks** (0 dependencias npm nuevas no autorizadas).
     - `0` `any`, `0` colores hardcodeados, `0` textos visibles hardcodeados en JSX (`app/` y `src/`), `0` imports de `react-native`/`expo-*` en `02-data`, `0` deep imports, **100% barrels `.ts` puros**, todos los componentes UI nuevos/modificados ≤ **180 LOC**, **100% comentarios bilingües EN/ES**.
  2. **Paridad estricta de 3 idiomas (`en.json` = `es.json` = `pt.json`):**
     - Script ejecutable confirmando mismo número de llaves hoja, **0 llaves faltantes o sobrantes**, **0 cadenas vacías**, y **placeholders `{{...}}` idénticos** en cada llave entre los 3 archivos.
  3. **Pruebas ejecutables en Node (lógica pura y smoke test GraphQL):**
     - `migratePersistedLanguage`: casos válido (`system`, `es`, `en`, `pt`), variante regional (`pt-BR` → `pt`, `es-MX` → `es`), código no soportado (`fr` → `system`) y payload corrupto (`null` / `{}` → `system`).
     - `resolveEffectiveLocale` y `resolveActiveAppLanguage`: matriz completa (`system` con `es-MX`, `pt-PT`, `fr-FR`, `ja-JP`; overrides manuales `en`, `es`, `pt` con región coincidente y no coincidente).
     - `cleanFlavorText`: selección en `es`, prioridad `pt-br` → `pt` → `en` (verificando no vacío cuando falta portugués), y descarte de entradas en blanco.
     - `fetchLocalizedMoveNamesMap` + `adaptGraphQlMoveNamesToMap` + `resolveLocalizedMoveNames`: smoke test real contra `https://graphql.pokeapi.co/v1beta2` confirmando nombres oficiales en español (ej. `swords-dance` → `"Danza Espada"`), fallback limpio a inglés para `'pt'` (0 vacíos), y fallback Title Case sin red.
     - `buildFallbackNewsArticles('pt')`: devuelve artículos offline en portugués con URL `pokemon.com/br`.
  4. **Matriz de validación manual en emulador Android (y/o iOS):**
     - Arranque en modo **Automático (Sistema)** con el teléfono en **Español**, **Portugués (`pt-BR` / `pt-PT`)**, **Inglés** y un idioma no soportado (**Francés** → UI en inglés + News en francés).
     - Cambio de idioma del SO en Ajustes y regreso a la app en modo **Automático** → la app actualiza idioma automáticamente.
     - Apertura del selector desde cabecera de **Home** → cambio en caliente entre **Automático**, **Español**, **English** y **Português**: verificar actualización inmediata en **Home**, **Pokémon News** (títulos RSS + fechas en PT/ES/EN), **Pokédex**, **Types**, **Generations**, **Detalle** (`About`, `Stats`, `Moves` localizados, `Evolution Chain`, `Type Matchups`), **Quick Preview**, **Favorites**, **Top Tier** y **Privacy Policy**.
     - Cierre forzado completo (*force-close*) y reapertura tras elegir **Português** y **Español** → la preferencia persiste y la app arranca directamente en el idioma elegido sin parpadeo visible.

---

## 5. Criterios de Cierre del Ciclo 7

El Ciclo 7 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Todos los tickets `B7-DATA-01`, `B7-PLAT-01`, `B7-DATA-02` y `B7-UI-01` estén integrados en `main`.
2. El Gate QA `B7-QA-01` (`docs/audit/11_CYCLE7_I18N_QA.md`) emita dictamen **APROBADO** con paridad 100% EN/ES/PT verificada.
3. El usuario confirme la validación manual en emulador Android/iOS (detección automática, selector persistido tras cierre completo, cobertura de pantallas, News RSS y localización de PokéAPI `About`/`Moves`).
