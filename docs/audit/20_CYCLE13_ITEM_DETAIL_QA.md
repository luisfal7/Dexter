# 20 — Gate QA de Ciclo 13 / Track 2: Detalle Bajo Demanda de Objeto, MT/MO y Pokémon Portadores Salvajes (`B13-QA-02`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B13-QA-02` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/13_BLUEPRINT.md` (Ciclo 13 — Track 2) |
| **Fecha de evaluación** | 2026-12-19 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `89aa88c` (`B13-PLAT-03` — `04-platform`) · `fefcd9e` (`B13-DATA-02` — `02-data`) · `1b8afb1` (`B13-UI-02` — `03-ui`) *(acumulado sobre Track 1 `5cd2edb`, `adc053c`, `d2d4bde`, `755080c`, `8f57021`, `4d2d807`)* |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · TanStack Query v5 (`items-catalog-v1`, `item-detail-v1`, 24h) · PokéAPI REST (`/item/{slug}`, `/machine/{id}`, `/move/{slug}`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo del Track 2 del Ciclo 13 (`B13-DATA-02`, `B13-PLAT-03`, `B13-UI-02`): CLI estático y Expo SDK 54, línea base acumulada de dependencias contra `blueprint-12-complete`, carga 100% diferida en `useItemDetail`, integridad modal Android en `ItemDetailModal`/`ItemDetailCard`/`ItemDetailExtras`/`ItemsCatalogContainer`, paridad estricta `389/389` en 10 idiomas (`18/18` llaves nuevas consumidas, `0` huérfanas, reutilización sin duplicación), auditoría AST/estática global, suite Node offline, smoke tests reales PokéAPI (`7` objetos × `5` idiomas = `35` combinaciones + verificación de precio `prices[]` en vivo) y cero regresiones |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket **`B13-QA-02`** sobre la integración del **Track 2 del Ciclo 13**: `B13-PLAT-03` (`89aa88c`), `B13-DATA-02` (`fefcd9e`) y `B13-UI-02` (`1b8afb1`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 cambios** en `package.json`/`package-lock.json`/`app.json` desde `blueprint-12-complete`), la carga estrictamente diferida en `useItemDetail` (`item-detail-v1`, 24h, `enabled: normalizedSlug.length > 0`), la integridad Android de `ItemDetailModal`/`ItemDetailCard`/`ItemDetailExtras`/`ItemsCatalogContainer`, la paridad estricta **389/389** en los **10 diccionarios JSON** (**18/18** llaves nuevas consumidas literalmente, `0` huérfanas, `0` duplicación de llaves compartidas), la auditoría AST/estática global (`209` archivos, `72` `.tsx`, **41/41** barrels `.ts` puros, máximo UI **165 LOC**), la suite Node offline (**4/4 PASS**) y los smoke tests en vivo contra PokéAPI (**35/35** combinaciones de `7` objetos × `5` idiomas con **0 filtraciones** de `effectText` en inglés y **0 placeholders `"N/A"`** de `legends-za`) aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B13-QA-02`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y dependencias** | `npx expo-doctor --verbose` + `git diff blueprint-12-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **Carga diferida e integridad Android** | `useItemDetail.ts`, `ItemDetailModal.tsx`, `ItemDetailCard.tsx`, `ItemDetailExtras.tsx`, `ItemsCatalogContainer.tsx` | ✅ Aprobado | `item-detail-v1` (24h) con `enabled: normalizedSlug.length > 0` (`0` HTTP hasta tocar); scrim `<Pressable>` hermano externo, cabecera a `0 ms`, `maxHeight: 84%`, `effectiveCost = detail.cost > 0 ? detail.cost : item.cost`, conservación de búsqueda/categoría/scroll al cerrar y cierre previo a `/pokemon/[id]` |
| 4 | **Paridad `389/389` y consumo real (`0` huérfanas)** | 10 JSON (`locales/*.json`) + `ItemDetailCard.tsx` + `ItemDetailExtras.tsx` | ✅ Aprobado | **389/389 llaves hoja** en los 10 idiomas (`371 + 18 = 389`, `0` vacías, placeholders `{{rarity}}` idénticos), **18/18 llaves nuevas** consumidas literalmente (`0` huérfanas), reutilización limpia de `pokedex.types.*`, `pokemonDetail.moves.*` y `common.*` |
| 5 | **AST/estática global y fronteras** | Todo `app/` + `src/` (`209` archivos, `72` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `0` textos JSX hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `items/components/`, **41/41** barrels `.ts` puros (`ItemDetailModal`/`Card`/`Extras` privados), máximo UI `165` LOC ≤ 180 y **100%** EN/ES |
| 6 | **Suite Node + Smoke tests reales PokéAPI** | Suite offline (`4/4`) + `7` objetos × `5` idiomas (`35` combos) + `ultra-ball` precio real | ✅ Aprobado | `master-ball`, `potion`, `leftovers`, `light-ball`, `fire-stone`, `tm24` y `tm01` verificados en vivo en `es`/`en`/`pt`/`ja`/`zh-Hans`: **0 filtraciones** de `effectText` EN, **0 placeholders `"N/A"`**, soporte dual `cost`/`prices[]` y captura defensiva de `/machine/` |
| 7 | **Cero regresiones** | `git diff blueprint-12-complete..HEAD` + revisión Track 1 | ✅ Aprobado | **0 cambios** en `pokemon-detail/`, `pokedex/`, `favorites/`, `top-tier/` y `news/`; Track 1 (Home, `/items`, 8 categorías, búsqueda) intacto |

---

## 1. Validación CLI y Línea Base de Dependencias

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

### 1.3 Línea Base de Dependencias (`git diff blueprint-12-complete..HEAD`)
- **Comando ejecutado:** `git diff blueprint-12-complete..HEAD --stat -- package.json package-lock.json app.json`
- **Estado:** ✅ **APROBADO** (`0` archivos y `0` líneas modificadas — **0 dependencias npm nuevas** en todo el Ciclo 13).

---

## 2. Paridad de 10 Diccionarios (`389/389`) y Consumo Real (`0` Huérfanas)

Se auditaron los 10 diccionarios JSON en `src/shared/i18n/locales/` (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`):
- **Conteo exacto:** **389 / 389 llaves hoja** idénticas en los 10 idiomas (`371` de Track 1 + `18` llaves nuevas de Track 2 = `389`), `0` faltantes/sobrantes, `0` cadenas vacías y `0` discrepancias en placeholders (`{{rarity}}`).
- **Reutilización sin duplicación confirmada:**
  - `pokedex.types.*` → `ItemDetailExtras.tsx:74` ✅
  - `pokemonDetail.moves.categories.*` → `ItemDetailExtras.tsx:88` ✅
  - `pokemonDetail.moves.metrics.*` → `ItemDetailExtras.tsx:45,53-55` ✅
  - `common.loading` / `common.retry` / `common.close` → `ItemDetailCard.tsx:109,117,122-123` y `ItemDetailModal.tsx:56` ✅

### Auditoría de Consumo Real (`18 / 18` llaves nuevas consumidas literalmente — `0` huérfanas)

| Bloque (`items.*`) | Cantidad | Consumidor(es) real(es) verificado(s) | Estado |
|---|---:|---|:---:|
| `items.attributes.{countable, consumable, usableOverworld, usableInBattle, holdable, holdablePassive, holdableActive, underground}` | `8` | `ItemDetailCard.tsx:38-45` (`ATTRIBUTE_LABEL_KEYS`, `8/8`) | ✅ |
| `items.detail.{price, attributesTitle, effectTitle, noDescription, loadError}` | `5` | `ItemDetailCard.tsx:83,120,130,136,142` (`5/5`) | ✅ |
| `items.detail.{tmSectionTitle, teachesMove, heldByTitle, heldByRarity, heldByTapHint}` | `5` | `ItemDetailExtras.tsx:63,66,113-114,117,126` (`5/5`) | ✅ |

---

## 3. Carga Diferida, Integridad Modal Android, AST y Conteo LOC

- **`useItemDetail.ts` (`66` LOC):** Segmento `ITEM_DETAIL_QUERY_CACHE_SEGMENT = 'item-detail-v1'`, `staleTime: ITEMS_CATALOG_STALE_TIME_MS` (24h), guarda `const isEnabled = normalizedSlug.length > 0` conectada a `enabled: isEnabled` → **0 peticiones HTTP a `/item/{slug}` o `/machine/`** hasta que el usuario toca una fila ✅
- **`ItemDetailModal.tsx` (`90` LOC):** `<Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>` con scrim `<Pressable style={styles.backdrop} onPress={onClose} />` como **hermano externo** de `<ItemDetailCard />` dentro de `<View style={styles.modalRoot}>` (no intercepta el `<ScrollView>` interior en Android) ✅
- **`ItemDetailCard.tsx` (`162` LOC):** Pinta la cabecera a **0 ms** (`detail?.name ?? item.name`, `detail?.spriteUrl ?? item.spriteUrl`, categoría y botón cerrar fijo), acota altura con `CARD_MAX_HEIGHT_RATIO = 0.84` (`84%`) y calcula precio efectivo `detail && detail.cost > 0 ? detail.cost : item.cost` ✅
- **`ItemDetailExtras.tsx` (`146` LOC):** Renderiza bloque condicional de MT/MO con `TypeBadge` + categoría + `PWR`/`ACC`/`PP` y cuadrícula condicional de Pokémon portadores salvajes con `expo-image` (`recyclingKey`), rareza `%` y `chevron-forward` ✅
- **`ItemsCatalogContainer.tsx` (`127` LOC):** `handleCloseDetail` únicamente ejecuta `setSelectedItem(null)` (conservando búsqueda, categoría y posición de scroll intactos); `handleSelectHeldByPokemon` ejecuta `setSelectedItem(null)` **antes** de `router.push({ pathname: '/pokemon/[id]', ... })` ✅

| Archivo (`src/features/items/components/`) | LOC | Límite (≤ 180) | Privacidad en barrels | Estado |
|---|---:|:---:|:---:|:---:|
| `ItemsCatalogView.tsx` | `165` | ≤ 180 | Privado ✅ | ✅ |
| `ItemDetailCard.tsx` | `162` | ≤ 180 | Privado ✅ | ✅ |
| `ItemDetailExtras.tsx` | `146` | ≤ 180 | Privado ✅ | ✅ |
| `ItemsCatalogContainer.tsx` | `127` | ≤ 180 | Público (barril `items`) ✅ | ✅ |
| `ItemDetailCard.styles.ts` | `116` | ≤ 180 | Privado ✅ | ✅ |
| `ItemDetailModal.tsx` | `90` | ≤ 180 | Privado ✅ | ✅ |
| `ItemDetailExtras.styles.ts` | `71` | ≤ 180 | Privado ✅ | ✅ |

- **Barrido AST/estático global (`209` archivos en `app/` + `src/`, `72` `.tsx`):** `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` *deep imports*, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `items/components/`, `0` `Image` de `react-native` en `items/`, **41/41** barrels `.ts` puros (`ItemDetailModal`, `ItemDetailCard`, `ItemDetailExtras` privados) y **100%** comentarios bilingües EN/ES ✅

---

## 4. Suite Node Offline y Smoke Tests Reales contra PokéAPI

### 4.1 Suite Unitaria Offline en Node (`4 / 4` PASS)
1. `apiToItemDetail`: lectura de `entry.text`, descarte de placeholder `"N/A"` de `legends-za` seleccionando la entrada válida más reciente, coherencia estricta de `effectText` (`null` en `es` con descripción oficial, conservado en `en`/`de`, respaldo si `description` está vacía), soporte dual `cost`/`prices[]` por último `version_group` y mapeo deduplicado de los 8 atributos canónicos ✅
2. `extractHeldByPokemon`: deduplicación por `pokemonId` conservando `maxRarity`, orden descendente por rareza con desempate `pokemonId` ascendente y `spriteUrl` válida ✅
3. `selectLatestMachineUrl`: selección determinista de la URL `/machine/{id}` con mayor `version_group` ID ✅
4. `fetchItemDetail`: captura defensiva cuando `/machine/` devuelve fallo `500` — resuelve el detalle completo del objeto con `machineInfo: null` sin romper la tarjeta ✅

### 4.2 Smoke Test en Vivo — PokéAPI REST (`7` objetos × `5` idiomas = `35/35` PASS, `0` filtraciones de `effectText`, `0` placeholders `"N/A"`)

> [!NOTE]
> **Observación upstream de PokéAPI (`cost` → `prices[]`):** PokéAPI REST v2 migró el campo legacy `cost` al arreglo `prices[]` (`purchase_price` por `version_group`) y actualmente solo 16 objetos en su base de datos tienen `purchase_price > 0` poblado (ej. `ultra-ball` = `₽ 600` y `tm01` = `₽ 3,000` verificados en vivo tanto en GraphQL como en REST, mientras que `potion` devuelve `prices: []` en upstream). `resolveItemDetailCost` soporta ambos formatos (`cost` legacy y `prices[]` moderno) y `ItemDetailCard` aplica `effectiveCost = detail.cost > 0 ? detail.cost : item.cost`, degradando limpiamente a *No a la venta* cuando upstream omite el precio y reflejando el precio real automáticamente en cuanto existe.

| Objeto (`slug`) | Precio REST / Catálogo | Atributos reales | Portadores salvajes | Movimiento MT/MO (`en` / `es` / `ja` / `zh-Hans`) | `effectText` (`en` / `es`·`pt`·`ja`·`zh-Hans`) |
|---|---|---|---|---|---|
| **`master-ball`** | `0` / `0` | `countable`, `consumable`, `usableInBattle`, `holdable` | `0` (`[]`) ✅ | `null` | ✅ EN / `null` (`0` leaks) |
| **`potion`** | `0` / `0` *(ver nota)* | `countable`, `consumable`, `usableOverworld`, `usableInBattle`, `holdable` | `2` (`#263 Zigzagoon 50%`, `#264 Linoone 50%`) ✅ | `null` | ✅ EN / `null` (`0` leaks) |
| **`leftovers`** | `0` / `0` | `holdable`, `holdableActive` ✅ | `2` (`#143 Snorlax 100%`, `#446 Munchlax 100%`) ✅ | `null` | ✅ EN / `null` (`0` leaks) |
| **`light-ball`** | `0` / `0` | `holdable` | `14` (`#25 Pikachu 5%`, + variantes) ✅ | `null` | ✅ EN / `null` (`0` leaks) |
| **`fire-stone`** | `0` / `0` | `underground` (`evolution`) ✅ | `0` (`[]`) | `null` | ✅ EN / `null` (`0` leaks) |
| **`tm24`** | `0` / `0` | `[]` | `0` (`[]`) | `Ice Punch` / `Puño Hielo` / `れいとうパンチ` / `冰冻拳` (`ice` · `physical` · `75/100/15`) ✅ | ✅ EN / `null` (`0` leaks, `"N/A"` descartado) |
| **`tm01`** | `3000` / `3000` ✅ | `[]` | `0` (`[]`) | `Headbutt` / `Golpe Cabeza` / `ずつき` / `头锤` (`normal` · `physical` · `70/100/15`) ✅ | ✅ EN / `null` (`0` leaks, `"N/A"` descartado) |

- **Verificación adicional en vivo de `prices[]`:** `ultra-ball` devolvió `catalogCost: 600` (GraphQL `itemprices`) y `restDetailCost: 600` (REST `prices[]`), y `tm01` devolvió `3000` en ambos canales ✅

---

## 5. Verificación de Cero Regresiones

- **`git diff blueprint-12-complete..HEAD --stat -- src/features/pokemon-detail/ src/features/pokedex/ src/features/favorites/ src/features/top-tier/ src/features/news/`:** `0` archivos modificados ✅
- **Track 1 (Home, `/items`, 8 categorías, búsqueda instantánea `FlatList` `O(1)`) y Ciclos 9–12 (Quick Preview, Hero, Moves, Defensas, Crianza/Entrenamiento y Habilidades):** 100% intactos ✅

---

## 6. Matriz de Validación Manual en Emulador Android / iOS (Track 2)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, AST, pruebas en Node y auditorías HTTPS reales sin emulador conectado. Todos los flujos han sido **verificados por código, Node y endpoints reales de PokéAPI**; la matriz queda lista para confirmación visual en emulador antes del Track 3.

| Caso | Escenario (`13_BLUEPRINT.md` — Track 2) | Verificación técnica en código / Node / Live | Estado QA | Confirmación en Emulador |
|---|---|---|---|---|
| **Caso 1** | **Apertura a `0 ms`, carga diferida y reintento:** Tocar `master-ball`, `potion`, `leftovers`, `light-ball`, `fire-stone` y `tm24`/`tm01` pinta cabecera al instante, dispara `/item/{slug}` solo al tocar y ofrece *Reintentar* si falla la red | `useItemDetail` (`enabled: normalizedSlug.length > 0`), `ItemDetailCard` cabecera `0 ms` + `<EmptyState>` con reintento | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 2** | **Scroll interno Android sin cierre por scrim:** Desplazar contenido largo en `ItemDetailCard` (`light-ball` con 14 portadores o `tm24`) sin cerrar accidentalmente el modal | Scrim `<Pressable>` hermano externo en `ItemDetailModal`, `maxHeight: 84%`, `onRequestClose={onClose}` | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 3** | **Conservación de estado y navegación a portador:** Cerrar el modal mantiene búsqueda, categoría y posición de scroll exactas; tocar `#25 Pikachu` o `#143 Snorlax` cierra el modal y abre `/pokemon/[id]` | `handleCloseDetail` no altera filtros/lista; `handleSelectHeldByPokemon` cierra modal antes de `router.push('/pokemon/[id]')` | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 4** | **Multi-idioma y cero regresiones:** Verificar `es`/`en`/`pt`/`ja`/`zh-Hans` sin filtración de inglés en `effectText` ni `"N/A"` en MTs, y confirmar intactos Track 1 y Ciclos 9–12 | `389/389` JSON, `35/35` combos REST (`0` leaks, `0` `"N/A"`), `0` cambios en features previos | ✅ Verificado | ⬜ Pendiente smoke test en emulador |

---

## 7. Dictamen Final por Departamento (Track 2 / Ciclo 13)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `13_BLUEPRINT.md` | ✅ APROBADO | Identificación temprana de `entry.text` en Items, patrón modal Android-safe y separación limpia en `ItemDetailCard` + `ItemDetailExtras`. |
| **04 — Expo Platform Engineer** | `B13-PLAT-03` (`89aa88c`) | ✅ APROBADO | Paridad exacta **389/389** en 10 diccionarios (**18/18** llaves consumidas, `0` huérfanas, sin duplicar `pokedex.types.*`/`pokemonDetail.moves.*`/`common.*`), `18/18` en `expo-doctor` y **0 dependencias npm nuevas**. |
| **02 — Data & API Engineer** | `B13-DATA-02` (`fefcd9e`) | ✅ APROBADO | `useItemDetail` diferido (`item-detail-v1`, 24h), `apiToItemDetail` con `entry.text`, descarte de `"N/A"`, soporte dual `cost`/`prices[]`, **0 filtraciones** de `effectText` EN en `35/35` combinaciones reales, deduplicación de `held_by_pokemon` y captura defensiva de `/machine/`. |
| **03 — UI/UX Specialist** | `B13-UI-02` (`1b8afb1`) | ✅ APROBADO | `ItemDetailModal` Android-safe (scrim hermano externo), `ItemDetailCard` (`0 ms`, `84%`, `effectiveCost`), `ItemDetailExtras` (MT/MO + portadores navegables), estado de lista preservado en `ItemsCatalogContainer`, todos ≤ **165 LOC**, privados en **41/41** barrels `.ts` y `100%` EN/ES. |

### Conclusión del Gate (`B13-QA-02`)
**🟢 APROBADO.** El **Track 2 del Ciclo 13** (*Detalle Bajo Demanda de Objeto, MT/MO y Pokémon Portadores Salvajes*) cumple el **100%** de los requisitos de `docs/architecture/13_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para validación manual en emulador y paso al Track 3 (*Perfil Enriquecido de Bayas* y cierre del Ciclo 13).

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/20_CYCLE13_ITEM_DETAIL_QA.md`.
