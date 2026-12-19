# 15 — Gate QA de Ciclo 11 / Track 1: Pestaña de Movimientos Enriquecida, Filtros y Paginación Progresiva (`B11-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B11-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/11_BLUEPRINT.md` (Ciclo 11 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `de9535b` (`01-architect`) · `3fb2f2b` (`B11-PLAT-01` — `04-platform`) · `289f8c4` (`B11-DATA-01` — `02-data`) · `0abc6c3` + `2f48b6c` (`B11-UI-01` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · TanStack Query v5 (`detail-v6`, `move-catalog-v2`) · PokéAPI REST + GraphQL `v1beta2` (`movedamageclass`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo del Track 1 del Ciclo 11 (`B11-DATA-01`, `B11-PLAT-01`, `B11-UI-01`): CLI estático y Expo SDK 54, línea base de dependencias contra `blueprint-10-complete`, auditoría AST/estática global, esquema GraphQL `movedamageclass` + casos de borde (`shadow` con `type: null`/`damageClass: null`, `levelLearnedAt === 0`, `includeMoveCatalog: false` en Quick Preview), convivencia de gestos y rendimiento de lista, paridad `241/241` con consumo real de las 20 llaves nuevas, suite Node y smoke tests reales PokéAPI |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B11-QA-01` (incluidos los 3 bloques específicos sobre esquema GraphQL/casos de borde, barra de filtros rediseñada en `2f48b6c`/rendimiento y paridad `241/241` sin huérfanas) sobre la integración de `B11-PLAT-01` (`3fb2f2b`), `B11-DATA-01` (`289f8c4`) y `B11-UI-01` (`0abc6c3` + `2f48b6c`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 cambios** en `package.json`/`package-lock.json`/`app.json` desde `blueprint-10-complete`), la auditoría AST/estática de los 168 archivos (`57/57` `.tsx` con 0 textos visibles hardcodeados), la paridad estricta **241/241** en los **10 diccionarios JSON** con **20/20 llaves nuevas consumidas** (incluida `allCategories` vía accesibilidad, `0` huérfanas), la verificación de gestos/rendimiento (único botón visible `All` en métodos + bandeja segmentada de 3 interruptores de categoría con `colors.moveCategories.*`, `0` `<ScrollView horizontal>`, `0` `FlatList` anidada, paginación `25` en `25`, `React.memo`), la suite en Node y los smoke tests reales contra PokéAPI GraphQL `v1beta2` (**938 movimientos** en 5 idiomas) y REST (`Pikachu`: `110`, `Mew`: `375`) aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B11-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y dependencias** | `npx expo-doctor --verbose` + `git diff blueprint-10-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **Auditoría AST/estática y fronteras** | Todo `app/` + `src/` (`168` archivos, `57` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados (`moveCategories` en `colors.ts`), `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `pokemon-detail/components/`, `0` deep imports, **36/36** barrels `.ts` puros (submódulos de Moves privados), máximo UI **164 LOC** ≤ 180 y **100%** comentarios EN/ES |
| 4 | **Paridad 10 idiomas + consumo real i18n** | 10 JSON (`locales/*.json`) + `PokemonMoves*` | ✅ Aprobado | **241 / 241** llaves hoja en los 10 idiomas (`0` faltantes/sobrantes, `0` vacías, placeholders `{{level}}`/`{{count}}`/`{{remaining}}` idénticos) y **20/20 llaves nuevas `pokemonDetail.moves.*` consumidas** (incluida `allCategories` en `accessibilityLabel`/`accessibilityHint`, `0` huérfanas) |
| 5 | **Barra de filtros (`2f48b6c`), gestos y rendimiento** | `PokemonMovesFilterBar`, `PokemonMoves`, `PokemonMoveRow`, `PokemonQuickPreviewModal` | ✅ Aprobado | Único botón visible `All` en métodos + 3 interruptores de categoría con `colors.moveCategories.*` en bandeja segmentada (`0` `<ScrollView horizontal>`), **0 `FlatList` anidada**, filas planas `React.memo`, paginación progresiva de `25` en `25`, degradación segura para `type: null`/`damageClass: null`, preservación `levelLearnedAt === 0` (`initialLevel`), `includeMoveCatalog: false` en Quick Preview, 0 regresiones en Hero (Ciclo 10) y Quick Preview (Ciclo 9) |
| 6 | **Suite Node + Smoke Test Real PokéAPI** | GraphQL `v1beta2` (`movedamageclass`) + REST `GET /pokemon/{25,151}` | ✅ Aprobado | Offline PASS + live GraphQL: **938/938** movimientos en `es`, `en`, `ja`, `zh-Hans`, `pt` (`18` `shadow` con `type: null`); live REST: Pikachu (`110`), Mew (`375`) ordenados `level-up` ascendente → `machine` → `egg` → `tutor` → `other` |

---

## 1. Validación CLI y Línea Base de Dependencias

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

### 1.3 Línea Base de Dependencias (`git diff blueprint-10-complete..HEAD`)
- **Comando ejecutado:** `git diff blueprint-10-complete..HEAD --stat -- package.json package-lock.json app.json`
- **Estado:** ✅ **APROBADO** (`0` archivos y `0` líneas modificadas — **0 dependencias npm nuevas**).

---

## 2. Paridad de 10 Diccionarios (`241/241`) y Consumo Real de las 20 Llaves Nuevas

Se auditaron los 10 diccionarios en `src/shared/i18n/locales/` (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`):
- **Conteo exacto:** **241 / 241 llaves hoja** en los 10 idiomas (`+20` llaves nuevas bajo `pokemonDetail.moves.*` sobre las `221` del Ciclo 10), `0` faltantes/sobrantes, `0` vacías y `0` discrepancias en `{{level}}`, `{{count}}` y `{{remaining}}`.
- **Traducciones genuinas verificadas** (muestra `physical`/`special`/`status` y `showMore`): EN (`Physical`/`Special`/`Status`), ES (`Físico`/`Especial`/`Estado`), PT (`Físico`/`Especial`/`Estado`), FR (`Physique`/`Spécial`/`Statut`), DE (`Physisch`/`Spezial`/`Status`), IT (`Fisico`/`Speciale`/`Stato`), JA (`物理`/`特殊`/`変化`), KO (`물리`/`특수`/`변화`), ZH-HANS (`物理`/`特殊`/`变化`), ZH-HANT (`物理`/`特殊`/`變化`).

### Auditoría de Consumo Real (20 / 20 llaves nuevas consumidas — 0 huérfanas)
| Grupo (`pokemonDetail.moves.*`) | Cantidad | Consumidor(es) real(es) verificado(s) |
|---|---:|---|
| `categories.{physical, special, status}` | `3` | `PokemonMovesFilterBar.tsx:67, 99` y `PokemonMoveRow.tsx:68` (`t(\`pokemonDetail.moves.categories.${...}\`)`) |
| `methods.{all, levelUp, machine, egg, tutor, other}` | `6` | `METHOD_LABEL_KEYS` (`PokemonMovesFilterBar.tsx:23–30`) y `METHOD_BADGE_KEYS` (`PokemonMoveRow.tsx:19–25`) |
| `levelBadge`, `initialLevel` | `2` | `PokemonMoveRow.tsx:61–63` (`levelLearnedAt > 0` → `levelBadge`; `levelLearnedAt === 0` → `initialLevel`) |
| `filters.{allCategories, count, emptyFiltered, reset, showMore}` | `5` | `PokemonMovesFilterBar.tsx:63, 95, 109` (`allCategories` en `accessibilityLabel` de `categoryTray` y `accessibilityHint` del toggle activo), `count`, `reset` y `PokemonMoves.tsx` (`emptyFiltered`, `reset`, `showMore`) |
| `metrics.{power, accuracy, pp, notAvailable}` | `4` | `PokemonMoveRow.tsx:51, 72–74` |

---

## 3. Auditoría Específica de Datos, Gestos y Rendimiento

### 3.1 Esquema GraphQL `movedamageclass` y Casos de Borde (`B11-DATA-01` — `289f8c4`)
- **Esquema real verificado (`pokemonDetail.service.ts:45–67`):** `LOCALIZED_MOVE_CATALOG_GRAPHQL_QUERY` consulta en **1 POST** los ~938 movimientos con `name`, `power`, `accuracy`, `pp`, `priority`, `type { name }`, **`movedamageclass { name }`** y `movenames` filtrado por `buildCaseTolerantGraphQlLanguages(languageChain)`, con fallback silencioso `{}` ante fallo de red.
- **Caché y optimización Quick Preview (`usePokemonDetail.ts:28–46, 74, 104`):** Eleva cachés a **`detail-v6`** y **`move-catalog-v2`** (`staleTime: 24h`), expone `EMPTY_ENRICHED_MOVES` estable y respeta `options?.includeMoveCatalog ?? true`; `PokemonQuickPreviewModal.tsx:13, 40` pasa `QUICK_PREVIEW_DETAIL_OPTIONS = { includeMoveCatalog: false } as const` evitando la petición del catálogo en vista rápida ✅
- **Preservación de `levelLearnedAt === 0`:** `extractPokemonMoveEntries` conserva `0` para ataques `level-up` aprendidos al nivel inicial/evolución (en vez de convertirlo a `null`), y `PokemonMoveRow.tsx:60–63` distingue exactamente `levelLearnedAt > 0` (`levelBadge`) frente a `levelLearnedAt === 0` (`initialLevel`) ✅
- **Degradación segura para `type: null` / `damageClass: null` (ej. movimientos `shadow`):** `adaptGraphQlMoveCatalogToMap` normaliza tipos no canónicos como `shadow` a `type: null` y clases ausentes a `damageClass: null`; `PokemonMoveRow.tsx:87–98, 110–119` renderiza `unknownTypeBadge` (`help-circle-outline`) y `categoryFallbackBadge` (`"—"`) sin crash ni fallos de tipado ✅

### 3.2 Barra de Filtros Rediseñada (`2f48b6c`), Convivencia de Gestos y Rendimiento (`B11-UI-01` — `0abc6c3` + `2f48b6c`)
- **`PokemonMovesFilterBar.tsx` (`155` LOC) y `.styles.ts` (`92` LOC — rediseño `2f48b6c`):**
  - Fila superior (`methodGroup`, `flexWrap: 'wrap'`): renderiza el **único botón visible `All`** (`methodOptions = ['all', ...availableMethods]`) seguido de los métodos presentes del Pokémon, sin duplicar `All` en la segunda fila ✅
  - Bandeja segmentada inferior (`categoryTray`, `flexWrap: 'wrap'`): renderiza los **3 interruptores de categoría** (`physical`, `special`, `status`) con color semántico `colors.moveCategories[category]` y comportamiento toggle (`onSelectCategory(isSelected ? 'all' : category)`), conectando `pokemonDetail.moves.filters.allCategories` en `accessibilityLabel` de la bandeja y `accessibilityHint` del toggle activo (`0` llaves huérfanas) ✅
  - **0 `<ScrollView horizontal>`**, garantizando cero conflictos con el swipe horizontal de `PokemonDetailTabs` ✅
- **`PokemonMoves.tsx` (`163` LOC):** **0 `FlatList` vertical anidada** dentro del `Animated.ScrollView`; renderiza filas planas memoizadas (`PokemonMoveRow`, `React.memo`, sin sombras) en bloques progresivos de **`MOVES_PAGE_SIZE = 25`** con botón *Show more* y reinicio automático de filtros/paginación en `useEffect([pokemonId])` ✅
- **Tokens semánticos (`src/shared/theme/colors.ts`):** Define `moveCategories: { physical, special, status }` en `ColorPalette`, `lightColors` y `darkColors` (`0` colores hardcodeados) ✅
- **No-regresión Ciclos 9 y 10:** `PokemonDetailView.tsx` mantiene intacta la arquitectura del hero circular (`ghostHeader` en `opacity: 1`, `ghostHeaderControls` en `opacity: 0`, `collapsable={false}`, `useDetailHeroGallery`), y `PokemonQuickPreviewModal` conserva `<GestureHandlerRootView>` y el carrusel de sprites de Quick Preview sin cambios destructivos ✅

### 3.3 Conteo LOC y Privacidad (`B11-UI-01` — `0abc6c3` + `2f48b6c`, Departamento `03-ui`)

| Archivo (`src/features/pokemon-detail/components/`) | LOC | Límite (≤ 180) | Privacidad en barrels | Estado |
|---|---:|:---:|:---:|:---:|
| `PokemonDetailView.tsx` | `164` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonMoves.tsx` | `163` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonMovesFilterBar.tsx` *(rediseñado en `2f48b6c`)* | `155` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonMoveRow.tsx` | `141` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonDetailContainer.tsx` | `133` | ≤ 180 | Público (`index.ts`) ✅ | ✅ |
| `PokemonDetailTabContent.tsx` | `121` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonQuickPreviewModal.tsx` | `113` | ≤ 180 | Público (`index.ts`) ✅ | ✅ |
| `PokemonMoveRow.styles.ts` | `98` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonMovesFilterBar.styles.ts` *(rediseñado en `2f48b6c`)* | `92` | ≤ 180 | Privado ✅ | ✅ |
| `moveFilters.ts` | `63` | ≤ 180 | Privado ✅ | ✅ |

- **Barrido global AST/estático (`168` archivos, `57` `.tsx`):** `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `pokemon-detail/components/`, `0` deep imports, **36/36** barrels `.ts` puros (`0` `index.tsx` y `0` fugas de submódulos privados) y **100%** comentarios bilingües EN/ES.

---

## 4. Resultados de la Suite en Node y Smoke Tests Reales PokéAPI

### 4.1 Suite Offline en Memoria (Node — ✅ PASS)
- `extractPokemonMoveEntries`: selecciona el mayor ID de `version_group` (`25` > `1`), preserva múltiples métodos por movimiento (`['level-up', 'machine']`) y mantiene `levelLearnedAt === 0` distinto de `null` ✅
- `adaptGraphQlMoveCatalogToMap`: mapea movimientos normales y degrada movimientos `shadow` / sin `movedamageclass` a `type: null` / `damageClass: null` ✅
- `resolveEnrichedPokemonMoves`: orden determinista `level-up` ascendente (`0` → `36`) → `machine` → `egg` → `tutor` → `other` y fallback Title Case limpio con catálogo `{}` ✅
- `getAvailableLearnMethods` y `filterPokemonMoves`: combinaciones método × categoría (incluido movimiento dual `level-up` + `machine`) y estado vacío filtrado ✅

### 4.2 Smoke Test en Vivo — PokéAPI GraphQL `v1beta2` (`movedamageclass`, ✅ 5/5 PASS)

| Idioma | Movimientos totales | `thunderbolt` (`electric` / `special` / `90` / `100` / `15` / `0`) | `swords-dance` (`status`) | Movs `shadow` (`type: null`) |
|---|---:|---|---|---:|
| `es` | `938` | `Rayo` | `Danza Espada` | `18` |
| `en` | `938` | `Thunderbolt` | `Swords Dance` | `18` |
| `ja` | `938` | `１０まんボルト` | `つるぎのまい` | `18` |
| `zh-Hans` | `938` | `十万伏特` | `剑舞` | `18` |
| `pt` | `938` | `Thunderbolt` *(respaldo limpio)* | `Swords Dance` *(respaldo limpio)* | `18` |

### 4.3 Smoke Test en Vivo — PokéAPI REST `GET /pokemon/{25, 151}` (✅ 2/2 PASS)

| Pokémon | Total movimientos (sin truncar a 10) | Métodos disponibles | Distribución Fís / Esp / Est | Primeros 3 (`level-up` ascendente) |
|---|---:|---|---|---|
| **Pikachu** (`#25`) | `110` | `level-up`, `machine`, `tutor`, `other` | `46` / `25` / `39` | `Agitacola (1)`, `Camaradería (1)`, `Gruñido (1)` |
| **Mew** (`#151`) | `375` | `level-up`, `machine`, `tutor` | `154` / `108` / `113` | `Clonatipo (1)`, `Confusión (1)`, `Destructor (1)` |

---

## 5. Matriz de Validación Manual en Emulador Android / iOS (Track 1)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, AST, pruebas en Node y smoke tests HTTPS reales sin emulador conectado. Todos los flujos han sido **verificados en código, Node y endpoints reales de PokéAPI**; la matriz queda lista para confirmación visual en emulador Android/iOS antes de iniciar el Track 2.

| Caso | Escenario (`11_BLUEPRINT.md` — Track 1) | Verificación técnica en código / Node / Live | Estado QA | Confirmación en Emulador |
|---|---|---|---|---|
| **Caso 1** | **Lista enriquecida completa + *Ver más* en Pokémon de 100+ ataques (Pikachu `#25` / Mew `#151`):** Muestra bloques de `25` con tipo, categoría, nivel/método y `PWR`/`ACC`/`PP`, revelando hasta el 100% sin truncar a 10 | `MOVES_PAGE_SIZE = 25`, `PokemonMoveRow` (`React.memo`), `110` ataques en Pikachu y `375` en Mew verificados en vivo | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 2** | **Filtros rápidos sin conflicto de gestos:** Único botón `All` en métodos + 3 interruptores de categoría con toggle actualizan el contador y permiten *Restablecer* sin activar accidentalmente swipe de pestañas ni interferir con el hero circular | `PokemonMovesFilterBar` (`2f48b6c`) con `methodGroup` + `categoryTray` (`flexWrap: 'wrap'`, `0` `<ScrollView horizontal>`), `0` `FlatList` anidada y hero del Ciclo 10 intacto | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 3** | **Reinicio en *Evolution Chain* y no-regresión Quick Preview:** Navegar a una evolución reinicia filtros/paginación; Quick Preview abre sin disparar catálogo GraphQL | `useEffect([pokemonId])` en `PokemonMoves.tsx` y `includeMoveCatalog: false` en `PokemonQuickPreviewModal.tsx` verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 4** | **Multi-idioma (`es`, `en`, `ja`, `zh-Hans`, `pt`):** Categorías, métodos, `Lv.`/`Nv.`, métricas y nombres de movimientos correctamente localizados | Paridad **241/241**, **20/20** llaves consumidas y catálogo GraphQL 5 idiomas verificados en vivo | ✅ Verificado | ⬜ Pendiente smoke test en emulador |

---

## 6. Dictamen Final por Departamento (Track 1 / Ciclo 11)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `11_BLUEPRINT.md` | ✅ APROBADO | Estrategia en 2 tracks, consulta única GraphQL y mitigación de trampas de scroll/gestos bien diseñadas. |
| **04 — Expo Platform Engineer** | `B11-PLAT-01` | ✅ APROBADO | Paridad exacta **241/241** en los 10 diccionarios JSON, **20/20** llaves nuevas consumidas (`0` huérfanas), `18/18` en `expo-doctor` y **0 dependencias npm nuevas**. |
| **02 — Data & API Engineer** | `B11-DATA-01` | ✅ APROBADO | `extractPokemonMoveEntries` (`version_group` más reciente y `levelLearnedAt === 0` preservado), consulta única GraphQL `movedamageclass` (`938` movimientos verificados en 5 idiomas), degradación limpia de `shadow` (`type: null`), cachés `detail-v6`/`move-catalog-v2`, `includeMoveCatalog`, `0` `any`, `0` imports RN/Expo y `100%` EN/ES. |
| **03 — UI/UX Specialist** | `B11-UI-01` (`0abc6c3`, `2f48b6c`) | ✅ APROBADO | Tokens `moveCategories` en `colors.ts`, `PokemonMovesFilterBar` rediseñada con único botón `All` + bandeja de 3 interruptores de categoría (`0` `<ScrollView horizontal>`, `allCategories` en accesibilidad), `PokemonMoves` sin `FlatList` anidada con revelación `25` en `25`, `PokemonMoveRow` `React.memo` con fallbacks seguros y `initialLevel`/`levelBadge`, `includeMoveCatalog: false` en Quick Preview, todos ≤ **164 LOC**, privados en barrels y `100%` EN/ES. |

### Conclusión del Gate (`B11-QA-01`)
**🟢 APROBADO.** El **Track 1 del Ciclo 11** (*Pestaña de Movimientos Enriquecida, Filtros Rápidos Rediseñados y Paginación Progresiva*, incluido `2f48b6c`) cumple el **100%** de los requisitos de `docs/architecture/11_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para validación manual en emulador y paso al Track 2 (*Move Detail Card*).

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/15_CYCLE11_MOVES_LIST_QA.md`.
