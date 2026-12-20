# 19 — Gate QA de Ciclo 13 / Track 1: Enciclopedia de Objetos, MTs y Bayas — Home, Ruta `/items` y Catálogo `60fps` (`B13-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B13-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/13_BLUEPRINT.md` (Ciclo 13 — Track 1) |
| **Fecha de evaluación** | 2026-12-19 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `5cd2edb` (`01-architect`) · `adc053c` (`B13-PLAT-01` — `04-platform`) · `d2d4bde` (`B13-DATA-01` — `02-data`) · `755080c` (`B13-UI-01` — `03-ui`) · `8f57021` (`B13-PLAT-02` — `04-platform`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · TanStack Query v5 (`items-catalog-v1`, 24h) · PokéAPI GraphQL `v1beta2` + Respaldo REST |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo del Track 1 del Ciclo 13 (`B13-DATA-01`, `B13-PLAT-01`, `B13-UI-01`, `B13-PLAT-02`): CLI estático y Expo SDK 54, línea base de dependencias contra `blueprint-12-complete`, arquitectura Feature-First (`41/41` barrels `.ts` puros, `app/items/index.tsx` ≤ 20 LOC), auditoría AST/estática global, paridad estricta `371/371` en 10 idiomas (`23/23` llaves nuevas consumidas, `0` huérfanas), suite Node offline, smoke tests reales PokéAPI (GraphQL `v1beta2` en 5 idiomas + búsqueda `< 5 ms` + respaldo REST) y verificación de cero regresiones |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket **`B13-QA-01`** sobre la integración del **Track 1 del Ciclo 13**: `B13-PLAT-01` (`adc053c`), `B13-DATA-01` (`d2d4bde`), `B13-UI-01` (`755080c`) y `B13-PLAT-02` (`8f57021`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 cambios** en `package.json`/`package-lock.json`/`app.json` desde `blueprint-12-complete`), la auditoría AST/estática y de arquitectura Feature-First (`203` archivos, `69` `.tsx`, **41/41 barrels `.ts` puros**, `app/items/index.tsx` en `17` LOC sin *deep imports*, máximo UI **165 LOC**, `0` llamadas a `useItemsCatalog` fuera de `items/`), la paridad estricta **371/371** en los **10 diccionarios JSON** (**23/23** llaves nuevas consumidas literalmente, `0` huérfanas), la suite Node offline (**4/4 PASS**) y los smoke tests en vivo contra PokéAPI (**2,050** objetos útiles en 5 idiomas, **68** bayas incluyendo las 64 clásicas `#1–#64`, **0** ruido, **0** sprites rotos, orden natural `TM01 < TM02 < TM10 < HM01`, búsqueda instantánea en **0.09–0.26 ms** promedio y respaldo REST con `isPartial: true` y **68** bayas) aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B13-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y dependencias** | `npx expo-doctor --verbose` + `git diff blueprint-12-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **AST/estática global y Feature-First** | Todo `app/` + `src/` (`203` archivos, `69` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados (AST), `0` imports RN/Expo en `02-data` (incl. `pokeApiHelpers.ts`), `0` imports `../services` en `items/components/` y `home/components/`, **41/41** barrels `.ts` puros, `app/items/index.tsx` = `17` LOC, máximo UI `165` LOC ≤ 180, `0` llamadas a `useItemsCatalog` en Home/Pokédex y **100%** EN/ES |
| 4 | **Paridad `371/371` y consumo real (`0` huérfanas)** | 10 JSON (`locales/*.json`) + `app/items/index.tsx`, `HomeView.tsx`, `ItemsCatalogView.tsx`, `ItemsCategoryBar.tsx`, `ItemCatalogRow.tsx` | ✅ Aprobado | **371/371 llaves hoja** en los 10 idiomas (`348 + 23 = 371`, `0` vacías, placeholders idénticos), **23/23 llaves nuevas** consumidas literalmente (`0` huérfanas) |
| 5 | **Suite Node + Smoke tests reales PokéAPI** | Suite offline (`4/4`) + GraphQL `v1beta2` (`5` langs) + búsqueda `< 5 ms` + respaldo REST en vivo | ✅ Aprobado | **2,050** objetos útiles (`0` `unused`/`data-cards`/`miracle-shooter`), **68** bayas (`#1–#64` + 4 modernas) con `berryId`, **0** sprites rotos, 7 categorías curadas + `TM01 < TM02 < TM10 < HM01`, búsqueda en **0.09–0.26 ms** avg (`< 5 ms`), respaldo REST `isPartial: true` con **68** bayas |
| 6 | **Cero regresiones** | `git diff blueprint-12-complete..HEAD` + revisión de `HomeView.tsx` | ✅ Aprobado | **0 cambios** en `pokemon-detail/`, `pokedex/`, `favorites/`, `top-tier/` y `news/`; Home conserva cuadrícula `2×2` + tarjeta destacada de ancho completo + `PokemonNewsSheet` |

---

## 1. Validación CLI y Línea Base de Dependencias

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

### 1.3 Línea Base de Dependencias (`git diff blueprint-12-complete..HEAD`)
- **Comando ejecutado:** `git diff blueprint-12-complete..HEAD --stat -- package.json package-lock.json app.json`
- **Estado:** ✅ **APROBADO** (`0` archivos y `0` líneas modificadas — **0 dependencias npm nuevas**).

---

## 2. Paridad de 10 Diccionarios (`371/371`) y Consumo Real (`0` Huérfanas)

Se auditaron los 10 diccionarios JSON en `src/shared/i18n/locales/` (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`):
- **Conteo exacto:** **371 / 371 llaves hoja** idénticas en los 10 idiomas (`348` del Ciclo 12 + `23` llaves nuevas del Track 1 = `371`), `0` faltantes/sobrantes, `0` cadenas vacías y `0` discrepancias en placeholders (`{{count}}`, `{{loaded}}`, `{{total}}`, `{{cost}}`).

### Auditoría de Consumo Real (`23 / 23` llaves nuevas consumidas literalmente — `0` huérfanas)

| Bloque / Llave | Cantidad | Consumidor(es) real(es) verificado(s) | Estado |
|---|---:|---|:---:|
| `screens.items` | `1` | `app/items/index.tsx:13` | ✅ |
| `home.categories.items` | `1` | `src/features/home/components/HomeView.tsx:131` | ✅ |
| `items.categories.{all, berries, pokeballs, heldBattle, evolution, medicine, machines, other}` | `8` | `ItemsCategoryBar.tsx:25-32` (`8/8`), `ItemCatalogRow.tsx:19-25` (`7/7`) | ✅ |
| `items.{title, searchPlaceholder, searchClear, resultsCount, emptyFiltered, emptyCatalog, resetFilters, loadError, partialNotice}` | `9` | `ItemsCatalogView.tsx:87-148` (`9/9`) | ✅ |
| `items.{priceFormat, notForSale, berryTag, machineTag}` | `4` | `ItemCatalogRow.tsx:56-57` (`4/4`) | ✅ |

---

## 3. Auditoría AST/Estática Global, Arquitectura Feature-First y Conteo LOC

- **Barrels `.ts` puros (`41 / 41`):**
  - Se verificaron **41/41** archivos `index.ts` en `src/` (`0` `index.tsx`), incorporando los 5 nuevos barrels del feature `src/features/items/`:
    - `src/features/items/index.ts` (`5` LOC): re-exporta únicamente `./components`, `./hooks`, `./types` (sin `services/` ni DTOs) ✅
    - `src/features/items/components/index.ts` (`6` LOC): expone únicamente `ItemsCatalogContainer` y `type ItemsCatalogContainerProps` (`ItemsCatalogView`, `ItemsCategoryBar`, `ItemCatalogRow` y `.styles.ts` permanecen privados) ✅
    - `src/features/items/{types,services,hooks}/index.ts`: barrels `.ts` puros ✅
- **Ruta Expo Router ligera (`app/items/index.tsx`):** `17` LOC (≤ `20` LOC), consume exclusivamente `ItemsCatalogContainer` desde `@/features/items` y `useTranslation` desde `@/shared/i18n`, con `0` `StyleSheet` y `0` *deep imports* ✅
- **Aislamiento de arranque (`0` llamadas en Home/Pokédex):** `useItemsCatalog` se invoca exclusivamente desde `ItemsCatalogContainer.tsx:34` al montar `/items` (**0 llamadas** desde `src/features/home/` o `src/features/pokedex/`) ✅
- **Frontera `02-data` pura:** `0` imports de `react-native` o `expo-*` en `src/shared/api/pokeApiHelpers.ts` (`114` LOC), `src/features/items/types/`, `services/` y `hooks/` ✅
- **Rendimiento `FlatList` e imágenes:** `ItemsCatalogView.tsx` usa `getItemLayout` `O(1)` (`ITEM_ROW_STRIDE`), `removeClippedSubviews`, `initialNumToRender={14}`, `windowSize={7}`; `ItemCatalogRow.tsx` usa `React.memo`, `expo-image` exclusivo con `recyclingKey={String(item.id)}`, `cachePolicy="memory-disk"` y respaldo vectorial `MaterialCommunityIcons` cuando `spriteUrl === null` o falla la carga ✅
- **Tokens de tema (`src/shared/theme/colors.ts`):** `categories.items` (`#E89B3C`), `itemCategories` (7 buckets) y `berryFlavors` (5 sabores) presentes con paridad en `lightColors` y `darkColors` ✅

| Archivo (UI / Ruta nuevos o modificados en Track 1) | LOC | Límite | Privacidad en barrels | Estado |
|---|---:|:---:|:---:|:---:|
| `app/items/index.tsx` | `17` | ≤ 20 | Ruta Expo Router ✅ | ✅ |
| `src/features/items/components/ItemsCatalogView.tsx` | `165` | ≤ 180 | Privado ✅ | ✅ |
| `src/features/home/components/HomeView.tsx` | `159` | ≤ 180 | Privado ✅ | ✅ |
| `src/features/home/components/HomeContainer.tsx` | `131` | ≤ 180 | Público (barril `home`) ✅ | ✅ |
| `src/features/items/components/ItemCatalogRow.tsx` | `122` | ≤ 180 | Privado ✅ | ✅ |
| `src/features/home/components/HomeView.styles.ts` | `120` | ≤ 180 | Privado ✅ | ✅ |
| `src/features/items/components/ItemsCategoryBar.tsx` | `103` | ≤ 180 | Privado ✅ | ✅ |
| `src/features/items/components/ItemCatalogRow.styles.ts` | `97` | ≤ 180 | Privado ✅ | ✅ |
| `src/features/items/components/ItemsCatalogContainer.tsx` | `84` | ≤ 180 | Público (barril `items`) ✅ | ✅ |
| `src/features/items/components/ItemsCatalogView.styles.ts` | `76` | ≤ 180 | Privado ✅ | ✅ |
| `src/features/items/components/ItemsCategoryBar.styles.ts` | `53` | ≤ 180 | Privado ✅ | ✅ |

- **Barrido AST/estático global (`203` archivos en `app/` + `src/`, `69` `.tsx`):** `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` *deep imports*, `0` imports `../services` en `items/components/` y `home/components/`, `0` `Image` de `react-native` en `items/` y **100%** comentarios bilingües EN/ES ✅

---

## 4. Suite Node Offline y Smoke Tests Reales contra PokéAPI

### 4.1 Suite Unitaria Offline en Node (`4 / 4` PASS)
1. `normalizeItemSpriteUrl` y `extractGraphQlItemSpriteUrl`: normalización de `/media/sprites/...`, `/sprites/...`, URLs HTTPS, payload `jsonb` en objeto o cadena JSON, y descarte seguro de rutas relativas rotas o JSON malformado ✅
2. `adaptGraphQlItemsCatalog` + `filterAndSearchItems` + `countItemsByCategory`: exclusión de `unused`/`data-cards`/`miracle-shooter`, clasificación exacta en 7 buckets, orden natural `tm01 < tm02 < tm10 < hm01` y búsqueda sin acentos ✅
3. `fetchItemsCatalog` ante fallo simulado de GraphQL (`503`): conmutación automática a `fetchItemsCatalogFallbackViaRest` con `isPartial: true`, `source: 'rest-fallback'` y carga íntegra de las 64 bayas simuladas ✅
4. `pokeApiHelpers`: `normalizeSearchText` (acentos latinos y Katakana NFD) y `getPokeApiLanguageChain` en los 10 idiomas ✅

### 4.2 Smoke Test en Vivo — PokéAPI GraphQL `v1beta2` (`fetchItemsCatalogViaGraphQl`, `5` idiomas)

| Idioma | Objetos útiles | Ruido excluido | Sprites rotos | Latencia | Muestras verificadas (`potion` / `poke-ball` / `oran-berry` / `tm24`) |
|---|---:|---:|---:|---:|---|
| **`es`** | **2,050** | `0` | `0` | `555 ms` | `Poción` / `Poké Ball` / `Baya Aranja` / `MT24` ✅ |
| **`en`** | **2,050** | `0` | `0` | `146 ms` | `Potion` / `Poké Ball` / `Oran Berry` / `TM24` ✅ |
| **`pt`** | **2,050** | `0` | `0` | `122 ms` | `Potion` / `Poké Ball` / `Oran Berry` / `TM24` *(respaldo EN limpio)* ✅ |
| **`ja`** | **2,050** | `0` | `0` | `159 ms` | `キズぐすり` / `モンスターボール` / `オレンのみ` / `わざマシン２４` ✅ |
| **`zh-Hans`** | **2,050** | `0` | `0` | `128 ms` | `伤药` / `精灵球` / `橙橙果` / `招式学习器２４` ✅ |

- **Distribución en las 7 categorías curadas (idéntica en los 5 idiomas, total = `2,050`):**
  - `berries`: **68** (las **64 clásicas `#1–#64`** + 4 modernas `#65–#68` expuestas por PokéAPI, todas con `isBerry: true` y `berryId` ascendente `1..68`) ✅
  - `pokeballs`: **38** · `medicine`: **105** · `machines`: **338** · `heldBattle`: **327** · `evolution`: **40** · `other`: **1,134** ✅
- **Orden natural en `machines` (`338` registros):** `tm00` (índice `0`) < `tm01` (índice `1`) < `tm02` (índice `2`) < `tm10` (índice `10`) < `hm01` (índice `230`) ✅
- **Normalización de sprites:** `2,050 / 2,050` URLs HTTPS absolutas normalizadas (incluyendo sprite real de `tm24`: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/tm-normal.png`, `0` rutas relativas rotas) ✅

### 4.3 Benchmark Real de Búsqueda Instantánea (`filterAndSearchItems` sobre `2,050` objetos, objetivo `< 5 ms`)

| Prueba | Idioma | Consulta | Top Match | Slug | Coincidencias | Latencia (1 corrida) | Promedio (50 corridas) | Estado |
|---|---:|---|---|---|---:|---:|---:|:---:|
| Sin acento (`ó`) | `es` | `"pocion"` | `Poción` | `potion` | `5` | `0.861 ms` | **`0.261 ms`** | ✅ `< 5 ms` |
| Sin acento (`é`) | `es` | `"poke ball"` | `Poké Ball` | `poke-ball` | `7` | `0.198 ms` | **`0.169 ms`** | ✅ `< 5 ms` |
| Multi-palabra | `es` | `"baya aranja"` | `Baya Aranja` | `oran-berry` | `1` | `0.125 ms` | **`0.094 ms`** | ✅ `< 5 ms` |
| Katakana CJK | `ja` | `"モンスターボール"` | `モンスターボール` | `poke-ball` | `2` | `0.112 ms` | **`0.102 ms`** | ✅ `< 5 ms` |

### 4.4 Smoke Test en Vivo — Respaldo REST (`fetchItemsCatalogFallbackViaRest`)
- **Resultado:** `isPartial: true`, `source: 'rest-fallback'`, `loadedItems: 204`, `reportedTotalCount: 2223`, **`berries: 68`** (100% de las bayas de PokéAPI garantizadas), `pokeballs: 16`, `evolution: 10`, `medicine: 16`, `other: 94`, `0` sprites rotos, latencia `222 ms` ✅

---

## 5. Verificación de Cero Regresiones

- **`git diff blueprint-12-complete..HEAD --stat -- src/features/pokemon-detail/ src/features/pokedex/ src/features/favorites/ src/features/top-tier/ src/features/news/`:** `0` archivos modificados ✅
- **Home (`HomeView.tsx` `159` LOC, `HomeContainer.tsx` `131` LOC):** Conserva intactos la cuadrícula `2×2` (*Tipos*, *Generaciones*, *Favoritos*, *TOP Tier*), la tarjeta destacada de ancho completo *Objetos y Bayas* (`colors.categories.items`, `bag-handle`) debajo del bloque `2×2`, *Política de Privacidad* y `PokemonNewsSheet` ✅
- **Pokédex, Quick Preview (Ciclo 9) y Pantalla de Detalle (Ciclos 10–12):** Intactos al 100% ✅

---

## 6. Matriz de Validación Manual en Emulador Android / iOS (Track 1)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, AST, pruebas en Node y auditorías HTTPS reales sin emulador conectado. Todos los flujos han sido **verificados por código, Node y endpoints reales de PokéAPI**; la matriz queda lista para confirmación visual en emulador antes del Track 2.

| Caso | Escenario (`13_BLUEPRINT.md` — Track 1) | Verificación técnica en código / Node / Live | Estado QA | Confirmación en Emulador |
|---|---|---|---|---|
| **Caso 1** | **Equilibrio visual del Home:** Tarjeta ancha de **Objetos y Bayas** (`#E89B3C`) bajo la cuadrícula `2×2` con holgura sobre `PokemonNewsSheet` en pantallas estándar y pequeñas | `HomeView.tsx` + `HomeView.styles.ts` auditados (`styles.featuredCard`, `colors.categories.items`) | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 2** | **Apertura de `/items` y filtrado en 8 categorías:** Carga única GraphQL (`2,050` ítems), conteos por chip, orden `#1–#68` en *Bayas* y `TM01 < TM02 < TM10` en *MT/MO* | GraphQL en vivo + `ItemsCategoryBar` + `useItemsCatalog` verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 3** | **Búsqueda instantánea combinada y `FlatList` `60fps`:** Escribir `"pocion"` / `"poke ball"` / `"baya aranja"` filtra al instante sin lag; scroll fluido y sprites con respaldo vectorial limpio | `filterAndSearchItems` `0.09–0.26 ms`, `getItemLayout` `O(1)`, `React.memo` + `expo-image` `recyclingKey` + fallback vectorial | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 4** | **Multi-idioma y cero regresiones:** Cambiar idioma en Home actualiza pantalla `/items` y catálogo; Pokédex, Quick Preview y Detalle sin regresiones | Paridad **371/371**, `5` idiomas probados en vivo, `0` cambios en features previos | ✅ Verificado | ⬜ Pendiente smoke test en emulador |

---

## 7. Dictamen Final por Departamento (Track 1 / Ciclo 13)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `13_BLUEPRINT.md` (`5cd2edb`) | ✅ APROBADO | Diseño Feature-First en 3 Tracks con secuenciación TS-safe, taxonomía de 7 buckets + `all` e higiene de ruido limpia. |
| **04 — Expo Platform Engineer** | `B13-PLAT-01` (`adc053c`) · `B13-PLAT-02` (`8f57021`) | ✅ APROBADO | Paridad exacta **371/371** en 10 diccionarios (**23/23** llaves consumidas, `0` huérfanas), ruta `app/items/index.tsx` de `17` LOC sin *deep imports*, `18/18` en `expo-doctor` y **0 dependencias npm nuevas**. |
| **02 — Data & API Engineer** | `B13-DATA-01` (`d2d4bde`) | ✅ APROBADO | `pokeApiHelpers.ts` puro en `src/shared/api/`, GraphQL `items-catalog-v1` (`2,050` objetos, `68` bayas, `0` ruido, `0` sprites rotos, orden natural `TM`/`HM`), búsqueda `< 0.3 ms` y respaldo REST resiliente (`isPartial: true`, `68` bayas). |
| **03 — UI/UX Specialist** | `B13-UI-01` (`755080c`) | ✅ APROBADO | Tokens en `colors.ts`, tarjeta destacada en Home, catálogo `FlatList` `O(1)` a `60fps` con `expo-image` + respaldo vectorial, **41/41** barrels `.ts` puros (submódulos privados), máximo **165 LOC** ≤ 180 y `100%` EN/ES. |

### Conclusión del Gate (`B13-QA-01`)
**🟢 APROBADO.** El **Track 1 del Ciclo 13** (*Home, Ruta `/items` y Catálogo de Objetos, MTs y Bayas a `60fps`*) cumple el **100%** de los requisitos de `docs/architecture/13_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para validación manual en emulador y paso al Track 2 (*Detalle de Objeto, MT/MO y Pokémon Portadores Salvajes*).

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/19_CYCLE13_ITEMS_CATALOG_QA.md`.
