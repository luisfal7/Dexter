# 16 — Gate QA Final de Ciclo 11 / Track 2: Tarjeta Detallada por Ataque (`Move Detail Card` — `B11-QA-02`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B11-QA-02` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/11_BLUEPRINT.md` (Ciclo 11 — Track 2 y Cierre de Ciclo) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `7b6b5d7` (`B11-PLAT-02` — `04-platform`) · `b16bd29` (`B11-DATA-02` — `02-data`) · `9420526` (`B11-UI-02` — `03-ui`) *(acumulado sobre Track 1 aprobado en `15_CYCLE11_MOVES_LIST_QA.md`)* |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · TanStack Query v5 (`move-detail-v1`, 24h) · PokéAPI REST `GET /api/v2/move/{slug}` |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA final del Track 2 y cierre técnico del Ciclo 11 (`B11-DATA-02`, `B11-PLAT-02`, `B11-UI-02`): CLI estático y Expo SDK 54, línea base de dependencias contra `blueprint-10-complete`, auditoría AST/estática global (`173` archivos, `59` `.tsx`), carga diferida real de `useMoveDetail` + 0ms en cabecera/4 stats, paridad `295/295` en los 10 idiomas (`54/54` llaves consumidas sin duplicar generaciones/stats), integridad Android de `MoveDetailModal`/`MoveDetailCard`, suite Node y 9 smoke tests reales contra PokéAPI × 5 idiomas |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del Gate QA final **`B11-QA-02`** sobre la integración del **Track 2 del Ciclo 11**: `B11-PLAT-02` (`7b6b5d7`), `B11-DATA-02` (`b16bd29`) y `B11-UI-02` (`9420526`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 cambios** en `package.json`/`package-lock.json`/`app.json` desde `blueprint-10-complete`), la auditoría AST/estática global sobre los 173 archivos (`59/59` `.tsx` con 0 textos visibles hardcodeados), la paridad estricta **295/295** en los **10 diccionarios JSON** (**54/54 llaves nuevas** bajo `pokemonDetail.moveDetail.*` consumidas sin duplicar generaciones ni estadísticas), la verificación de carga 100% diferida, integridad de modal Android, la suite offline en Node y los **9 smoke tests reales × 5 idiomas** contra `GET /api/v2/move/{slug}` aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B11-QA-02`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y dependencias** | `npx expo-doctor --verbose` + `git diff blueprint-10-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **Auditoría AST/estática y fronteras** | Todo `app/` + `src/` (`173` archivos, `59` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `pokemon-detail/components/`, `0` deep imports, **36/36** barrels `.ts` puros (submódulos Track 2 privados), máximo UI **173 LOC** ≤ 180 y **100%** comentarios EN/ES |
| 4 | **Paridad 10 idiomas (`295/295`) y consumo real** | 10 JSON (`locales/*.json`) + `MoveDetailCard` + `formatMoveMechanics` | ✅ Aprobado | **295 / 295** llaves hoja en los 10 idiomas (`0` faltantes/sobrantes, `0` vacías, placeholders idénticos), **54/54 llaves nuevas consumidas** (`0` huérfanas), **0 duplicación** de generaciones ni estadísticas (reutiliza `pokedex.generations.*` y `pokemonDetail.stats.*`) |
| 5 | **Carga diferida, modal Android y no-regresión** | `useMoveDetail`, `MoveDetailModal`, `MoveDetailCard`, `PokemonMoves` | ✅ Aprobado | `enabled: normalizedSlug.length > 0` (`0` requests hasta tocar fila); cabecera + 4 stats (`PWR`/`ACC`/`PP`/`PRI`) a **0 ms** desde `PokemonMoveSummary`; scrim `<Pressable>` hermano externo en Android; `maxHeight` (`82%`) con botón cerrar fijo; filtros/scroll intactos al cerrar y cierre automático al cambiar `pokemonId`; Track 1 (`2f48b6c`), Hero (Ciclo 10) y Quick Preview (Ciclo 9) intactos |
| 6 | **Suite Node + 9 Smoke Tests Reales PokéAPI × 5 idiomas** | `apiToPokemonMoveDetail`, `formatMoveMechanics`, `GET /api/v2/move/{slug}` | ✅ Aprobado | Offline PASS (`$effect_chance`, coherencia multi-idioma, 14 targets, 19 ailments, omisión de nulos/`0`) + **45/45 combinaciones reales PASS** (`9` ataques × `es`/`en`/`pt`/`ja`/`zh-Hans`, `0` filtraciones de inglés) |

---

## 1. Validación CLI y Línea Base de Dependencias

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

### 1.3 Línea Base de Dependencias (`git diff blueprint-10-complete..HEAD`)
- **Comando ejecutado:** `git diff blueprint-10-complete..HEAD --stat -- package.json package-lock.json app.json`
- **Estado:** ✅ **APROBADO** (`0` archivos y `0` líneas modificadas en ambos Tracks del Ciclo 11 — **0 dependencias npm nuevas**).

---

## 2. Paridad de 10 Diccionarios (`295/295`) y Consumo Real (`54/54`)

Se auditaron los 10 diccionarios JSON en `src/shared/i18n/locales/` (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`):
- **Conteo exacto:** **295 / 295 llaves hoja** en los 10 idiomas (`+54` llaves nuevas bajo `pokemonDetail.moveDetail.*` sobre las `241` del Track 1), `0` faltantes/sobrantes, `0` vacías y `0` discrepancias en placeholders (`{{value}}`, `{{min}}`, `{{max}}`, `{{chance}}`).
- **Cero duplicación:** Confirmado `0` llaves duplicadas de generaciones o estadísticas base bajo `pokemonDetail.moveDetail.*`; `formatMoveMechanics.ts` reutiliza directamente `pokedex.generations.${generationNumber}.name` (`line 65`) y `pokemonDetail.stats.${statKey}` (`line 28`) añadiendo solo `statAccuracy` y `statEvasion` ✅

### Auditoría de Consumo Real (54 / 54 llaves nuevas consumidas — 0 huérfanas)
| Grupo (`pokemonDetail.moveDetail.*`) | Cantidad | Consumidor(es) real(es) verificado(s) |
|---|---:|---|
| Etiquetas y formatos (`priority`, `mechanicsTitle`, `effectTitle`, `noDescription`, `loadError`, `target`, `debutGeneration`, `ailment`, `flinchChance`, `critRate`, `drain`, `recoil`, `healing`, `hits`, `turns`, `statChanges`, `statAccuracy`, `statEvasion`, `percentValue`, `rangeValue`, `chanceSuffix`) | `21` | `MoveDetailCard.tsx` (`priority`, `noDescription`, `loadError`, `effectTitle`, `mechanicsTitle`) y `formatMoveMechanics.ts` (16 llaves literales restantes) |
| `targets.*` (14 objetivos canónicos de PokéAPI) | `14` | `formatMoveMechanics.ts:57` (`t(\`pokemonDetail.moveDetail.targets.${slug}\`)`) — 14/14 verificadas en Node |
| `ailments.*` (19 estados alterados canónicos) | `19` | `formatMoveMechanics.ts:72` (`t(\`pokemonDetail.moveDetail.ailments.${mechanics.ailment}\`)`) — 19/19 verificadas en Node |

---

## 3. Auditoría de Carga Diferida, UI Android y No-Regresiones

### 3.1 Carga Diferida y Coherencia Multi-Idioma (`B11-DATA-02` — `b16bd29`)
- **`useMoveDetail.ts` (`73` LOC, `lines 35–55`):** Calcula `isEnabled = normalizedSlug.length > 0` y configura `enabled: isEnabled` con `staleTime: MOVE_NAMES_STALE_TIME_MS` (`24h`) en `move-detail-v1`. Mientras `selectedMove === null`, `MoveDetailModal` pasa `move?.slug` (`undefined`) → **0 peticiones HTTP a `/move/{slug}`** hasta que el usuario toca una fila ✅
- **`apiToPokemonMoveDetail` (`pokemonDetail.adapter.ts:1582–1732`):**
  - Selecciona `flavor_text_entries` más reciente (mayor ID de `version_group`) siguiendo `getPokeApiLanguageChain(language)`.
  - `resolveMoveEffectText` busca `effect_entries` estrictamente en los códigos del idioma activo (sustituyendo `$effect_chance` por `dto.effect_chance`) y retorna `null` cuando `hasDescription === true` en idiomas no-inglés — evitando mezclar texto en inglés sobre descripciones en español, japonés, chino, portugués, etc., y respaldando solo si `description` faltara por completo ✅
  - Normaliza `ailment: 'none' | 'unknown'` → `null`, `stat_changes` con `change === 0` omitidos y valores no finitos saneados; `0` imports de RN/Expo y `0` `any` ✅

### 3.2 Integridad de UI, Android y Cero Regresiones (`B11-UI-02` — `9420526`)
- **`MoveDetailModal.tsx` (`88` LOC, `lines 47–67`):** `<Pressable style={styles.backdrop} onPress={onClose} />` es **hermano externo** de `<MoveDetailCard />` dentro de `<View style={styles.modalRoot}>`, asegurando cierre por scrim/Back Android sin interceptar el `<ScrollView>` interno en Android ✅
- **`MoveDetailCard.tsx` (`170` LOC, `lines 57–163`):**
  - Acota altura con `maxHeight: Math.round(windowHeight * 0.82)` dejando el header (y su botón `close`) y la barra de 4 stats **fijos y siempre visibles** por encima de `<ScrollView style={styles.bodyScroll}>` ✅
  - Pinta cabecera temática (`displayName`, `TypeBadge`, categoría, método/nivel) y las **4 estadísticas (`PWR`, `ACC`, `PP`, `PRI`) a 0 ms** directamente desde `move: PokemonMoveSummary` mientras `useMoveDetail` carga (`<LoadingState fullScreen={false} />` solo en el cuerpo inferior, o `<EmptyState>` con botón *Reintentar* en error) ✅
- **`PokemonMoves.tsx` (`173` LOC, `lines 43–52, 93–102, 152`):**
  - `handleCloseMoveModal` ejecuta únicamente `setSelectedMove(null)`, conservando filtros activos (`selectedMethod`, `selectedCategory`), paginación (`visibleCount`) y posición de scroll intactos ✅
  - `useEffect([pokemonId])` cierra automáticamente cualquier modal abierto (`setSelectedMove(null)`) y reinicia filtros/paginación al cambiar de Pokémon (ej. desde *Evolution Chain*) ✅
- **No-regresión verificada:** Permanecen intactos la barra de filtros rediseñada del Track 1 (`2f48b6c`), el hero circular del Ciclo 10 (`1ea1dfa`) y Quick Preview del Ciclo 9 (`includeMoveCatalog: false`) ✅

### 3.3 Conteo LOC y Privacidad (`B11-UI-02` — Departamento `03-ui`)

| Archivo (`src/features/pokemon-detail/components/`) | LOC | Límite (≤ 180) | Privacidad en barrels | Estado |
|---|---:|:---:|:---:|:---:|
| `PokemonMoves.tsx` | `173` | ≤ 180 | Privado ✅ | ✅ |
| `MoveDetailCard.tsx` | `170` | ≤ 180 | Privado ✅ | ✅ |
| `MoveDetailCard.styles.ts` | `127` | ≤ 180 | Privado ✅ | ✅ |
| `formatMoveMechanics.ts` | `123` | ≤ 180 | Privado ✅ | ✅ |
| `MoveDetailModal.tsx` | `88` | ≤ 180 | Privado ✅ | ✅ |

- **Barrido global AST/estático (`173` archivos, `59` `.tsx`):** `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `pokemon-detail/components/`, `0` deep imports, **36/36** barrels `.ts` puros (`0` `index.tsx` y `0` fugas de submódulos privados) y **100%** comentarios bilingües EN/ES.

---

## 4. Resultados de la Suite en Node y 9 Smoke Tests Reales PokéAPI

### 4.1 Suite Offline en Memoria (Node — ✅ PASS)
- `apiToPokemonMoveDetail`: verificada sustitución de `$effect_chance` (`"Has a 10% chance to paralyze the target."` en `en`), selección del mayor `version_group` (`25 > 1`), `effectText === null` en `es` cuando existe `flavorText` en español, y fallback limpio de `effectText` (con `$effect_chance` sustituido) cuando `flavor_text_entries` está vacío ✅
- `formatMoveMechanics`: verificadas las **14** llaves `targets.*`, **19** llaves `ailments.*`, reutilización de `pokedex.generations.*` y `pokemonDetail.stats.*` + `statAccuracy`/`statEvasion`, `drain > 0` (`+50%`) vs `drain < 0` (`recoil: 33%`), y omisión total de campos `null`/`0`/`none` (ataque simple genera solo `['target', 'debutGeneration']`) ✅

### 4.2 Smoke Tests en Vivo — `GET /api/v2/move/{slug}` (9 Ataques × 5 Idiomas = 45/45 PASS)

| Ataque (`slug`) | `es` / `ja` / `zh-Hans` / `pt` | Filas generadas por `formatMoveMechanics` (`es` — sin ruido) | `effectText` en `es`/`pt`/`ja`/`zh-Hans` vs `en` |
|---|---|---|---|
| `thunderbolt` | `Rayo` · `１０まんボルト` · `十万伏特` · `Thunderbolt` | `Objetivo elegido`, `Generación I`, `Parálisis (10%)` | `null` en 4 idiomas · presente sin `$effect_chance` en `en` ✅ |
| `swords-dance` | `Danza Espada` · `つるぎのまい` · `剑舞` · `Swords Dance` | `Usuario`, `Generación I`, `Ataque +2` (`power: null`, `status`) | `null` en 4 idiomas · presente en `en` ✅ |
| `giga-drain` | `Gigadrenado` · `ギガドレイン` · `终极吸取` · `Giga Drain` | `Objetivo elegido`, `Generación II`, `drain: +50%` | `null` en 4 idiomas · presente en `en` ✅ |
| `flare-blitz` | `Envite Ígneo` · `フレアドライブ` · `闪焰冲锋` · `Flare Blitz` | `Objetivo elegido`, `Generación IV`, `Quemadura (10%)`, `recoil: 33%` | `null` en 4 idiomas · presente en `en` ✅ |
| `recover` | `Recuperación` · `じこさいせい` · `自我再生` · `Recover` | `Usuario`, `Generación I`, `healing: +50%` | `null` en 4 idiomas · presente en `en` ✅ |
| `fury-swipes` | `Golpes Furia` · `みだれひっかき` · `乱抓` · `Fury Swipes` | `Objetivo elegido`, `Generación I`, `hits: 2–5` | `null` en 4 idiomas · presente en `en` ✅ |
| `wrap` | `Constricción` · `まきつく` · `紧束` · `Wrap` | `Objetivo elegido`, `Generación I`, `Atadura (100%)`, `turns: 2–4` *(valor real PokéAPI `min_turns: 2, max_turns: 4`)* | `null` en 4 idiomas · presente en `en` ✅ |
| `bite` | `Mordisco` · `かみつく` · `咬住` · `Bite` | `Objetivo elegido`, `Generación I`, `flinchChance: 30%` | `null` en 4 idiomas · presente en `en` ✅ |
| `slash` | `Cuchillada` · `きりさく` · `劈开` · `Slash` | `Objetivo elegido`, `Generación I`, `critRate: +1` | `null` en 4 idiomas · presente en `en` ✅ |

---

## 5. Matriz de Validación Manual en Emulador Android / iOS (Track 2 y Cierre de Ciclo 11)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, AST, pruebas en Node y smoke tests HTTPS reales sin emulador conectado. Todos los flujos han sido **verificados en código, Node y endpoints reales de PokéAPI**; la matriz queda lista para la confirmación visual final en emulador Android/iOS para archivar el Ciclo 11.

| Caso | Escenario (`11_BLUEPRINT.md` — Track 2) | Verificación técnica en código / Node / Live | Estado QA | Confirmación en Emulador |
|---|---|---|---|---|
| **Caso 1** | **Apertura instantánea (0 ms) + carga diferida:** Tocar ataques de distintas categorías/mecánicas (`thunderbolt`, `swords-dance`, `giga-drain`, `flare-blitz`, `fury-swipes`, `wrap`, `bite`, `slash`) muestra al instante cabecera temática + 4 stats (`PWR`/`ACC`/`PP`/`PRI`) y carga descripción + mecánicas aplicables sin ruido | `useMoveDetail` (`enabled: normalizedSlug.length > 0`), `MoveDetailCard` (resumen a 0 ms) y 9 smoke tests reales + `formatMoveMechanics` verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 2** | **Scroll interno en Android y cierre limpio:** Deslizar la tarjeta en textos largos funciona sin que el scrim cierre el modal; botón `X` siempre visible, scrim exterior y Back Android cierran conservando filtros y posición de scroll en `Moves` | `<Pressable backdrop>` hermano externo en `MoveDetailModal`, `maxHeight: 82%` con header fijo en `MoveDetailCard`, `setSelectedMove(null)` sin alterar filtros/scroll en `PokemonMoves` | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 3** | **Coherencia multi-idioma (`es`, `en`, `pt`, `ja`, `zh-Hans`):** Sin texto de efecto en inglés mezclado en otros idiomas cuando existe descripción oficial; generaciones y stats localizados | 45/45 combinaciones reales verificadas + paridad **295/295** y **54/54** llaves consumidas | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 4** | **Cero regresiones acumuladas:** Filtros rediseñados Track 1 (`2f48b6c`), hero circular del Ciclo 10 (`1ea1dfa`), Quick Preview del Ciclo 9 (`includeMoveCatalog: false`) y cierre automático del modal al navegar en *Evolution Chain* | `useEffect([pokemonId])` cierra `selectedMove`, cero cambios destructivos en filtros/hero/Quick Preview | ✅ Verificado | ⬜ Pendiente smoke test en emulador |

---

## 6. Dictamen Final por Departamento (Track 2 y Cierre del Ciclo 11)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `11_BLUEPRINT.md` | ✅ APROBADO | Separación en 2 Tracks, arquitectura híbrida 1-POST GraphQL + REST diferido y reglas de coherencia multi-idioma sólidas. |
| **04 — Expo Platform Engineer** | `B11-PLAT-02` (`7b6b5d7`) | ✅ APROBADO | Paridad exacta **295/295** en los 10 diccionarios JSON, **54/54** llaves nuevas consumidas (`0` huérfanas, `0` duplicación de generaciones/stats), `18/18` en `expo-doctor` y **0 dependencias npm nuevas**. |
| **02 — Data & API Engineer** | `B11-DATA-02` (`b16bd29`) | ✅ APROBADO | `MoveDetailDto`, `apiToPokemonMoveDetail` (sustitución `$effect_chance`, mayor `version_group`, coherencia estricta de `effectText`, 9 ataques × 5 idiomas verificados en vivo), `useMoveDetail` estrictamente diferido (`move-detail-v1`, 24h), `0` `any`, `0` imports RN/Expo y `100%` EN/ES. |
| **03 — UI/UX Specialist** | `B11-UI-02` (`9420526`) | ✅ APROBADO | `MoveDetailModal` (scrim hermano externo para Android), `MoveDetailCard` (cabecera + 4 stats a 0 ms, `maxHeight` 82% con cierre fijo), `formatMoveMechanics` sin ruido, `PokemonMoves` preservando filtros/scroll y cerrando al cambiar `pokemonId`, todos ≤ **173 LOC**, privados en barrels y `100%` EN/ES. |

### Conclusión del Gate (`B11-QA-02`)
**🟢 APROBADO.** El **Track 2 del Ciclo 11** (*Move Detail Card bajo demanda*) cumple el **100%** de los requisitos de `docs/architecture/11_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para validación manual final en emulador y cierre/archivo del Ciclo 11.

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/16_CYCLE11_MOVE_DETAIL_CARD_QA.md`.
