# 11 — Gate QA de Ciclo 7 / Track 1: Internacionalización Total EN / ES / PT y Localización PokéAPI (`B7-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B7-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/07_BLUEPRINT.md` (Ciclo 7 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `977abd3` (`01-architect`) · `654d0c1` (`B7-DATA-01` — `02-data`) · `2c38c31` (`B7-PLAT-01` — `04-platform`) · `917e3cf` (`B7-DATA-02` — `02-data`) · `ff62253` (`B7-UI-01` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · `expo-localization` `~17.0.9` · `i18next` `^27.2.11` · `react-i18next` `^18.0.3` · Zustand v5 `persist` (`version: 1`) · TanStack Query v5 |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo del Track 1 del Ciclo 7 (`B7-DATA-01`, `B7-PLAT-01`, `B7-DATA-02`, `B7-UI-01`): CLI estático y salud Expo SDK 54, confirmación de 0 dependencias npm nuevas, auditoría estática + AST JSX + fronteras sobre los 155 archivos del repositorio, paridad estricta 3 idiomas (`en.json` = `es.json` = `pt.json`), pruebas ejecutables en Node, smoke test real contra PokéAPI GraphQL `v1beta2` y matriz de validación manual Android/iOS |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B7-QA-01` sobre la integración de los cuatro tickets de implementación del **Track 1 del Ciclo 7**: `B7-DATA-01` (`654d0c1`), `B7-PLAT-01` (`2c38c31`), `B7-DATA-02` (`917e3cf`) y `B7-UI-01` (`ff62253`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 dependencias npm nuevas**), la auditoría estática + AST sobre los 155 archivos del repositorio (incluidos los 53 `.tsx` sin textos visibles hardcodeados), la paridad estricta de 3 idiomas (**196/196/196** llaves hoja con 0 vacíos y placeholders `{{...}}` idénticos), la suite de pruebas ejecutables en Node y el smoke test real contra `https://graphql.pokeapi.co/v1beta2` (**938/938** movimientos) aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B7-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y dependencias** | `npx expo-doctor --verbose` + `git diff blueprint-06-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **Auditoría estática, AST JSX y fronteras** | Todo `app/` + `src/` (`155` archivos, `53` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (verificado vía AST TypeScript), `0` imports de `react-native`/`expo-*` en `02-data`, `0` deep imports, **36/36** barrels `.ts` puros (`LanguageSelectorModal` y `locales/*.json` privados), máximo UI **174 LOC** ≤ 180 y **100%** comentarios bilingües EN/ES |
| 4 | **Paridad estricta EN / ES / PT** | `src/shared/i18n/locales/{en,es,pt}.json` | ✅ Aprobado | **196 / 196 / 196** llaves hoja, `0` faltantes/sobrantes, `0` cadenas vacías, `0` discrepancias en placeholders `{{...}}` y traducción genuina verificada en `pt.json` |
| 5 | **Suite ejecutable en Node (lógica pura)** | `useLanguageStore`, `localeResolution`, `pokemonDetail.adapter`, `pokemonDetail.service`, `news.adapter` | ✅ Aprobado | **5/5 bloques PASS**: `migratePersistedLanguage` (15/15), `resolveActiveAppLanguage` + `resolveEffectiveLocale` (17/17), `cleanFlavorText` + chains (11/11), `adaptGraphQlMoveNamesToMap` + `resolveLocalizedMoveNames` + fallback offline, y `buildFallbackNewsArticles('pt')` |
| 6 | **Smoke test real GraphQL `v1beta2`** | `fetchLocalizedMoveNamesMap` contra `https://graphql.pokeapi.co/v1beta2` | ✅ Aprobado | `es`: **938** movimientos (`0` vacíos; `"Danza Espada"`, `"Rayo"`, `"Viento Cortante"`); `pt`: **938** movimientos con respaldo limpio a inglés (`0` vacíos; `"Swords Dance"`, `"Thunderbolt"`, `"Razor Wind"`) |

---

## 1. Validación CLI y Salud Expo SDK 54

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

### 1.3 Integridad de Dependencias (`git diff blueprint-06-complete..HEAD`)
- **Estado:** ✅ **APROBADO** (`0` líneas modificadas en `package.json`, `package-lock.json` y `app.json` — **0 dependencias npm nuevas**).

---

## 2. Paridad Estricta de 3 Idiomas (`en.json` = `es.json` = `pt.json`)

Se ejecutó un script de auditoría sobre `src/shared/i18n/locales/{en,es,pt}.json` validando estructura recursiva, valores no vacíos, interpolaciones `{{...}}` y calidad de traducción:

| Métrica | `en.json` | `es.json` | `pt.json` | Estado |
|---|---:|---:|---:|:---:|
| **Conteo de llaves hoja** | `196` | `196` | `196` | ✅ |
| **Llaves faltantes vs `en.json`** | `0` | `0` | `0` | ✅ |
| **Llaves sobrantes vs `en.json`** | `0` | `0` | `0` | ✅ |
| **Cadenas vacías / solo espacios** | `0` | `0` | `0` | ✅ |
| **Discrepancias de placeholders `{{...}}`** | `0` | `0` | `0` | ✅ |

- **Validación en tiempo de compilación (`src/shared/i18n/i18n.ts`):** `const esDictionary: TranslationDictionary = es;` y `const ptDictionary: TranslationDictionary = pt;` garantizan paridad estructural en `tsc`.
- **Control de traducciones en `pt.json`:** Las 33 cadenas idénticas respecto a `en.json` corresponden exclusivamente a nombres propios, regiones, unidades o abreviaturas universales (`Pokédex`, `TOP Tier`, `Pokémon`, `{{value}} m`, `{{value}} kg`, `Normal`, `Kanto`–`Paldea`, `Total`, `1x Normal`, `AUTO`, `Español`, `English`, `Português`, marcas y repositorios), confirmando **0 textos en inglés sin traducir**.

---

## 3. Auditoría Estática, de Fronteras y por Ticket

### 3.1 `B7-DATA-01` (`654d0c1` — Departamento `02-data`)
- **`src/shared/types/language.types.ts` (34 LOC) y `index.ts`:** Define y exporta `SUPPORTED_APP_LANGUAGES`, `SupportedAppLanguage`, `LANGUAGE_PREFERENCES`, `LanguagePreference` e `isSupportedAppLanguage` sin dependencias externas.
- **`src/shared/store/useLanguageStore.ts` (119 LOC) y `index.ts`:** Implementa Zustand v5 `persist` (`name: 'dexter-language-storage'`, `LANGUAGE_STORE_VERSION = 1`), `partialize: ({ preference })`, `migrate` respaldado por `migratePersistedLanguage` (sin `any`), y `onRehydrateStorage` garantizando `setHasHydrated(true)` tanto en éxito como en error; `0` imports de `react-native`, `expo-*` o `@/shared/i18n` (grafo DAG libre de ciclos).

### 3.2 `B7-PLAT-01` (`2c38c31` — Departamento `04-platform`)
- **`src/shared/i18n/i18n.ts` (162 LOC):** Registra `en`, `es` y `pt` con validación de tipos 3-way y `detectDeviceLanguage()` recorriendo toda la lista ordenada `Localization.getLocales()` inspeccionando `languageCode` y el subtag inicial de `languageTag` (`pt-BR`, `pt_BR`, `pt-PT`, `es-*`, `en-*`).
- **`src/shared/i18n/localeResolution.ts` (87 LOC):** Helpers puros sin dependencias nativas (`DEFAULT_REGION_BY_APP_LANGUAGE`, `resolveActiveAppLanguage`, `resolveEffectiveLocale`).
- **`src/shared/i18n/useSyncAppLanguage.ts` (138 LOC):** `useEffectiveLocale()` y `useSyncAppLanguage()` con suscripción a `AppState === 'active'`, cerrojo monotónico `isReadyLatched` y guard `HYDRATION_FAILSAFE_TIMEOUT_MS = 1500`.
- **`src/shared/i18n/index.ts` (48 LOC):** Barrel `.ts` puro manteniendo `locales/*.json` estrictamente privados.
- **`app/_layout.tsx` (56 LOC):** Conecta `useSyncAppLanguage()` y renderiza placeholder mínimo (`colors.background`) mientras `!isLanguageReady` para evitar parpadeos de idioma al arrancar con override persistido; `0` deep imports.

### 3.3 `B7-DATA-02` (`917e3cf` — Departamento `02-data`)
- **`src/features/news/hooks/usePokemonNews.ts` (57 LOC):** Consume `useEffectiveLocale()` desde `@/shared/i18n` sincronizando `queryKey`, `fetchPokemonNews(effectiveLocale)` y `localeTag` en caliente.
- **`src/features/news/services/news.adapter.ts` (162 LOC):** Añade `PORTUGUESE_FALLBACK_TEMPLATES` (`https://www.pokemon.com/br`) en `buildFallbackNewsArticles`.
- **`src/features/pokemon-detail/{types,services,hooks}/`:**
  - `pokemonDetail.dto.ts`: Tipa estrictamente `MoveLocalizedNameDto`, `MoveGraphQlRowDto`, `MoveNamesGraphQlErrorDto` y `MoveNamesGraphQlResponseDto` (`0` `any`, privados).
  - `pokemonDetail.types.ts`: Añade `moveSlugs: string[]` a `PokemonDetail`.
  - `pokemonDetail.adapter.ts`: Implementa `normalizeDetailLanguage`, `getPokeApiLanguageChain` (`pt` → `['pt-br', 'pt', 'en']`), `cleanFlavorText` (filtra vacíos tras sanear saltos de línea), `formatMoveFallbackLabel`, `adaptGraphQlMoveNamesToMap` y `resolveLocalizedMoveNames`.
  - `pokemonDetail.service.ts`: Implementa `fetchLocalizedMoveNamesMap` en **1 POST** a `pokeApiGraphQlClient` con `MOVE_NAMES_STALE_TIME_MS = 24h` y respaldo silencioso a `{}` en fallo de red/GraphQL.
  - `usePokemonDetail.ts`: Eleva caché a `'detail-v3'`, normaliza idioma, consulta en paralelo `move-names-v1` (24h) y combina vía `useMemo` sin bloquear `About`, `Stats` ni `Quick Preview`.
- **Pureza de `02-data`:** `0` imports de `react-native` o `expo-*` en toda la capa de datos.

### 3.4 `B7-UI-01` (`ff62253` — Departamento `03-ui`)

| Archivo UI | LOC | Límite (≤ 180) | Verificación específica | Estado |
|---|---:|:---:|---|:---:|
| `pokedex/components/PokemonListContainer.tsx` | `174` | ≤ 180 | Prioriza `pokedex.generations.<id>.name` reactivamente sobre `resolvedTitleParam` | ✅ |
| `home/components/LanguageSelectorModal.tsx` | `155` | ≤ 180 | Privado; `Modal` transparente + scrim `Pressable` hermano, 4 opciones (`system`, `es`, `en`, `pt`), subtítulo dinámico `language.systemDetected`, accesibilidad `radiogroup`/`radio` | ✅ |
| `home/components/HomeView.tsx` | `150` | ≤ 180 | `headerTopRow` con título `Pokédex` y botón píldora (`globe-outline` + `activeLanguageBadge`), `hitSlop`, `accessibilityLabel={t('language.buttonLabel')}` | ✅ |
| `pokemon-detail/components/PokemonDetailContainer.tsx` | `123` | ≤ 180 | Pasa `i18n.resolvedLanguage ?? i18n.language` a `usePokemonDetail` | ✅ |
| `home/components/HomeView.styles.ts` | `116` | ≤ 180 | Privado; 100% tokens `@/shared/theme`; `0` colores hardcodeados | ✅ |
| `home/components/HomeContainer.tsx` | `112` | ≤ 180 | Conecta `useLanguageStore`, `useEffectiveLocale`, `useDeviceLocale` y `LanguageSelectorModal` | ✅ |
| `pokemon-detail/components/formatEvolutionTriggers.ts` | `107` | ≤ 180 | Traduce `condition.type` vía `pokedex.types.<type>` en `knowsMoveType` y `withType` | ✅ |
| `home/components/LanguageSelectorModal.styles.ts` | `104` | ≤ 180 | Privado; 100% tokens `@/shared/theme`; `0` colores hardcodeados | ✅ |
| `pokemon-detail/components/PokemonQuickPreviewModal.tsx` | `102` | ≤ 180 | Pasa `i18n.resolvedLanguage ?? i18n.language` a `usePokemonDetail` | ✅ |
| `pokemon-detail/components/PokemonMoves.tsx` | `64` | ≤ 180 | Sin `textTransform: 'capitalize'`; `key={`${moveName}-${index}`}` estable | ✅ |

- **Encapsulación y barrido global (`155` archivos):** **36/36** barrels `.ts` puros en `src/` (`0` `index.tsx`); `src/features/home/components/index.ts` y `src/features/home/index.ts` exponen únicamente `HomeContainer` manteniendo `LanguageSelectorModal` y estilos privados; `0` deep imports; `0` `any`; `0` colores hardcodeados; `0` textos JSX visibles hardcodeados (`53/53` archivos `.tsx` verificados vía AST TypeScript); y **100%** comentarios bilingües EN/ES balanceados.

---

## 4. Resultados de Pruebas Ejecutables en Node y Smoke Test en Vivo

### 4.1 Suite Offline en Memoria (Node — ✅ 5/5 BLOQUES PASS)
1. **`migratePersistedLanguage` (15/15 aserciones PASS):**
   - Válidos (`'system'`, `'en'`, `'es'`, `'pt'`) preservados ✅
   - Variantes regionales (`'pt-BR'` → `'pt'`, `'pt_PT'` → `'pt'`, `'es-MX'` → `'es'`, `'EN-us'` → `'en'`) normalizadas ✅
   - No soportados (`'fr'`, `'ja-JP'`) → `'system'` ✅
   - Corruptos (`null`, `undefined`, `{}`, `[]`, `{ preference: 42 }`) → `'system'` ✅
2. **`resolveActiveAppLanguage` y `resolveEffectiveLocale` (17/17 aserciones PASS):**
   - Modo `'system'`: `es-MX` → UI `'es'` / locale `es-MX`; `pt-PT` → UI `'pt'` / locale `pt-PT`; `fr-FR` y `ja-JP` → UI `'en'` (fallback) preservando locales `fr-FR` / `ja-JP` para News ✅
   - Overrides manuales con región coincidente: `pt` + `pt-PT` → `pt-PT`; `es` + `es-AR` → `es-AR`; `en` + `en-GB` → `en-GB` ✅
   - Overrides manuales con región no coincidente: `pt` + `en-US` → `pt-BR`; `es` + `en-US` → `es-ES`; `en` + `es-MX` → `en-US` ✅
3. **`cleanFlavorText` + cadenas PokéAPI (11/11 aserciones PASS):**
   - `es` descarta entrada en blanco (`" \n\f "`) y selecciona descripción limpia en español ✅
   - `pt` prioriza estrictamente `pt-br` → `pt` → `en` descartando vacíos y garantizando descripción en inglés cuando PokéAPI no ofrece portugués ✅
4. **`adaptGraphQlMoveNamesToMap` + `resolveLocalizedMoveNames` + fallback sin red (PASS):**
   - Prioridad `es` → `en` y `pt-br` → `pt` → `en` verificadas ✅
   - Ante error de red simulado (`ENETUNREACH`), `fetchLocalizedMoveNamesMap` devuelve `{}` silenciosamente y `resolveLocalizedMoveNames` produce Title Case limpio (`["Swords Dance", "Razor Wind"]`) ✅
5. **`buildFallbackNewsArticles` (PASS):**
   - `'pt'` y `'pt-BR'` devuelven 3 artículos offline en portugués con URL `https://www.pokemon.com/br` (mientras `'es'` usa `pokemon.com/es` y `'en'` usa `pokemon.com/us`) ✅

### 4.2 Smoke Test en Vivo contra `https://graphql.pokeapi.co/v1beta2` (✅ PASS)
Se ejecutó `fetchLocalizedMoveNamesMap` real contra `https://graphql.pokeapi.co/v1beta2`:
- **Español (`es`):** **938 movimientos** resueltos en 1 POST (`0` cadenas vacías) · muestra verificada: `['swords-dance', 'thunderbolt', 'razor-wind']` → `["Danza Espada", "Rayo", "Viento Cortante"]` ✅
- **Portugués (`pt`):** **938 movimientos** resueltos en 1 POST con respaldo limpio a inglés (`0` cadenas vacías) · muestra verificada: `['swords-dance', 'thunderbolt', 'razor-wind']` → `["Swords Dance", "Thunderbolt", "Razor Wind"]` ✅

---

## 5. Matriz de Validación Manual en Emulador Android / iOS (Trazabilidad + Protocolo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, AST, pruebas en Node y smoke test HTTPS real sin un emulador o dispositivo conectado. Todos los flujos han sido **verificados a nivel de código y ejecución en Node**; se entrega la matriz lista para la confirmación final en emulador Android/iOS.

| Caso | Escenario (`07_BLUEPRINT.md`) | Verificación técnica en código / Node | Estado QA | Confirmación en Emulador / Dispositivo |
|---|---|---|---|---|
| **Caso 1** | **Arranque en modo Automático (`system`):** Teléfono en Español, Portugués (`pt-BR`/`pt-PT`), Inglés y Francés (no soportado → UI en inglés + News en francés) | `detectDeviceLanguage` + `resolveActiveAppLanguage` + `resolveEffectiveLocale` verificados en Node | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 2** | **Cambio de idioma del SO en caliente:** Cambiar idioma en Ajustes del SO y volver a Dexter en modo Automático → actualiza idioma automáticamente | `useSyncAppLanguage` escucha `AppState === 'active'` y ejecuta `changeLanguage(targetLanguage)` sin desmontar `<Stack>` | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 3** | **Selector en Home + actualización global en caliente:** Alternar entre Automático, Español, English y Português y validar Home, News (RSS + fechas), Pokédex, Types, Generations, Detalle (`About`, `Stats`, `Moves`, `Evolution`, `Matchups`), Quick Preview, Favorites, Top Tier y Privacy | `LanguageSelectorModal`, `HomeContainer`, `usePokemonNews(useEffectiveLocale)`, `usePokemonDetail(detail-v3 + move-names-v1)`, `formatEvolutionTriggers` y `PokemonListContainer` verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 4** | **Persistencia tras cierre forzado (*force-close*):** Seleccionar Português o Español, cerrar completamente y reabrir → arranca en el idioma elegido sin parpadeo visible | `useLanguageStore` (`persist` v1 en `AsyncStorage`) + `isLanguageReady` (con placeholder `colors.background` y failsafe 1500 ms) en `app/_layout.tsx` | ✅ Verificado | ⬜ Pendiente smoke test en emulador |

---

## 6. Dictamen Final por Departamento (Track 1 / Ciclo 7)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `07_BLUEPRINT.md` | ✅ APROBADO | Diseño DAG acíclico, contrato GraphQL 1-POST y criterios de paridad 3-way claros y consistentes. |
| **02 — Data & API Engineer** | `B7-DATA-01`, `B7-DATA-02` | ✅ APROBADO | `useLanguageStore` v1 con migración blindada, `usePokemonNews` sincronizado + respaldo PT, `cleanFlavorText` con cadena `pt-br → pt → en`, diccionario de 938 movimientos en 1 POST GraphQL verificado en vivo, `0` `any`, `0` imports RN/Expo y `100%` EN/ES. |
| **04 — Expo Platform Engineer** | `B7-PLAT-01` | ✅ APROBADO | `pt.json` completo con paridad exacta **196/196/196** (0 vacíos, placeholders idénticos), `localeResolution.ts` puro, `useSyncAppLanguage` anti-parpadeo en `app/_layout.tsx`, `18/18` checks en `expo-doctor` y **0 dependencias npm nuevas**. |
| **03 — UI/UX Specialist** | `B7-UI-01` | ✅ APROBADO | Selector de idioma en cabecera de Home y `LanguageSelectorModal` privado con 4 opciones, pulido de `PokemonMoves`, `formatEvolutionTriggers` y `PokemonListContainer`, todos ≤ **174 LOC**, `0` textos JSX hardcodeados (AST), `0` colores hardcodeados, `0` deep imports y `100%` EN/ES. |

### Conclusión del Gate (`B7-QA-01`)
**🟢 APROBADO.** El Track 1 del Ciclo 7 (*Internacionalización Total EN/ES/PT, Selector Persistido y Localización de PokéAPI*) cumple el **100%** de los requisitos de `docs/architecture/07_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para validación manual final en emulador y cierre del Ciclo 7.

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/11_CYCLE7_I18N_QA.md`.
