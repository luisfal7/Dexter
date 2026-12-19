# 14 — Gate QA de Ciclo 10 / Track 1: Galería Circular de Sprites en el Hero de Detalle (`B10-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B10-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/10_BLUEPRINT.md` (Ciclo 10 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `8246b1c` (`01-architect`) · `140e87b` (`B10-DATA-01` — `02-data`) · `f8eb32e` (`B10-PLAT-01` — `04-platform`) · `fae2e8f` + `1ea1dfa` (`B10-UI-01` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · `react-native-gesture-handler` `~2.28.0` · `react-native-reanimated` `~4.1.1` · `@react-navigation/native` `^7.1.8` · `expo-image` `~3.0.11` · TanStack Query v5 (`detail-v5`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo del Track 1 del Ciclo 10 (`B10-DATA-01`, `B10-PLAT-01`, `B10-UI-01`): CLI estático y Expo SDK 54, línea base de dependencias contra `blueprint-09-complete`, auditoría AST/estática global, estabilidad de carga y respaldos (`EMPTY_HERO_SPRITES`, `selectDetailHeroSprites`, `useDetailHeroGallery`), guardas de rendimiento/Android (`isHeroVisibleShared`, `collapsable={false}`, `showHeroMedia={false}`, retrocompatibilidad `useSpriteCarouselMotion`), paridad `221/221` y consumo real de `pokemonDetail.hero.*`, suite Node y smoke test real PokéAPI |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B10-QA-01` (incluidos los 3 puntos específicos sobre estabilidad en carga/respaldos, guardas de rendimiento/Android y consumo real de i18n, más la verificación delta del fix Android `1ea1dfa`) sobre la integración de `B10-DATA-01` (`140e87b`), `B10-PLAT-01` (`f8eb32e`) y `B10-UI-01` (`fae2e8f` + `1ea1dfa`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 cambios** en `package.json`/`package-lock.json`/`app.json` desde `blueprint-09-complete`), la auditoría AST/estática de los 163 archivos (`55/55` `.tsx` con 0 textos visibles hardcodeados), la paridad estricta **221/221** en los **10 diccionarios JSON** con **2/2 llaves nuevas consumidas** (`0` huérfanas), la auditoría de rendimiento/gestos sin duplicación de imágenes en `ghostHeader` (con `ghostHeader` en `opacity: 1` para RNGH Android y `opacity: 0` aislado en `ghostHeaderControls`), la suite ejecutable en Node, el smoke test real contra PokéAPI (`GET /pokemon/{25,906,10034}`) y la validación manual en emulador Android confirmada por el usuario aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B10-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y línea base de deps** | `npx expo-doctor --verbose` + `git diff blueprint-09-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **Auditoría AST/estática y fronteras** | Todo `app/` + `src/` (`163` archivos, `55` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `pokemon-detail/components/`, `0` deep imports, **36/36** barrels `.ts` puros (submódulos del hero estrictamente privados), máximo UI **159 LOC** ≤ 180 y **100%** comentarios EN/ES |
| 4 | **Paridad 10 idiomas + consumo real i18n** | 10 JSON (`locales/*.json`) + `PokemonDetailHeroGallery` + `PokemonDetailView` | ✅ Aprobado | **221 / 221** llaves hoja en los 10 idiomas (`0` faltantes/sobrantes, `0` vacías, `{{current}}`/`{{total}}` idénticos); `spriteCounter` solo si `total >= 2` y `swipeHint` solo en `accessibilityHint` (**2/2 consumidas, 0 huérfanas**) |
| 5 | **Estabilidad, rendimiento `O(1)` y Android (`1ea1dfa`)** | `usePokemonDetail`, `selectDetailHeroSprites`, `useDetailHeroGallery`, `usePokemonDetailParallax`, `PokemonDetailView`, `useSpriteCarouselMotion` | ✅ Aprobado | `EMPTY_HERO_SPRITES` estable; respaldo `officialArtwork` (`isAnimated: false`) ignorando URLs vacías; `isHeroVisibleShared` (0 `runOnJS` por frame); `ghostHeader` en `opacity: 1` (RNGH Android) con `opacity: 0` aislado en `ghostHeaderControls` (`showHeroMedia={false}`, `0` `<Image>`) + `collapsable={false}` en `heroGestureZone`; máx. **3 `<Image>`**, `autoplay={isCenter && isHeroVisible && isScreenFocused}`, `activeOffsetX = 8` / `failOffsetY = 14`, **0 flechas**, **0 nombres de sprite** y 100% retrocompatible con `PokemonSpriteCarousel` |
| 6 | **Suite Node + Smoke Test Real PokéAPI** | `isShinySpriteVariant`, `selectDetailHeroSprites`, `GET /pokemon/{25,906,10034}` | ✅ Aprobado | Offline PASS + live PokéAPI: `#25` (`24` normal / `10` shiny), `#906` (`8` / `7`), `#10034` (`10` / `7`), todos iniciando en `animated-showdown-front` / `animated-showdown-shiny`, `0` mezcla, `0` duplicados y paridad intacta de Quick Preview |

---

## 1. Validación CLI y Línea Base de Dependencias

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

### 1.3 Línea Base Exacta de Dependencias (`git diff blueprint-09-complete..HEAD`)
- **Comando ejecutado:** `git diff blueprint-09-complete..HEAD --stat -- package.json package-lock.json app.json`
- **Estado:** ✅ **APROBADO** (`0` archivos y `0` líneas modificadas — **0 dependencias npm nuevas**).

---

## 2. Paridad de 10 Diccionarios (`221/221`) y Consumo Real de `pokemonDetail.hero.*`

Se verificaron los 10 archivos JSON en `src/shared/i18n/locales/`:
- **Conteo exacto:** **221 / 221 llaves hoja** en los 10 idiomas (`+2` llaves nuevas: `pokemonDetail.hero.spriteCounter` y `pokemonDetail.hero.swipeHint`), `0` faltantes/sobrantes, `0` vacías y `0` discrepancias en `{{current}}`/`{{total}}`.
- **Traducciones genuinas verificadas:**
  - `spriteCounter`: `en` (`"{{current}} of {{total}}"`), `es`/`pt` (`"{{current}} de {{total}}"`), `fr` (`"{{current}} sur {{total}}"`), `de` (`"{{current}} von {{total}}"`), `it` (`"{{current}} di {{total}}"`), `ja`/`ko`/`zh-Hans`/`zh-Hant` (`"{{current}} / {{total}}"`).
  - `swipeHint`: traducción natural en los 10 idiomas.
- **Consumo real y ausencia de llaves huérfanas (`2/2` consumidas):**
  - `pokemonDetail.hero.spriteCounter`: consumida en `PokemonDetailHeroGallery.tsx:95` dentro de `{hasMultipleSprites ? (...) : null}` (solo visible cuando `total >= 2`).
  - `pokemonDetail.hero.swipeHint`: consumida exclusivamente en `PokemonDetailView.tsx:137` como `accessibilityHint={t('pokemonDetail.hero.swipeHint')}` sobre `heroGestureZone` (nunca renderizada visiblemente en pantalla).

---

## 3. Auditoría Específica de Estabilidad, Rendimiento y Guardas Android

### 3.1 Estabilidad en Carga y Respaldos (`02-data` + `03-ui`)
- **`usePokemonDetail.ts` (`line 30`):** Define y reutiliza la constante de módulo `const EMPTY_HERO_SPRITES: readonly PokemonSpriteItem[] = [];` tanto en `normalHeroSprites` (`line 106`) como en `shinyHeroSprites` (`line 120`) cuando `!pokemon`, evitando nuevas referencias entre renders durante la carga, y mantiene caché `detail-v5` sin nuevas peticiones HTTP ✅
- **`selectDetailHeroSprites` (`pokemonDetail.adapter.ts:803–864`):** Recorta e ignora URLs vacías o de solo espacios (`normalizedUrl.length === 0 || seenUrls.has(normalizedUrl)`), y cuando no hay coincidencias construye un único respaldo seguro con `category: 'officialArtwork'`, `variant: isShiny ? 'shiny' : 'front'` e `isAnimated: false` (o `[]` si tampoco hay URL de respaldo válida) ✅
- **`useDetailHeroGallery.ts` (`lines 40–55`):** `resolvedSprites` (`useMemo`) entrega el respaldo seguro de 1 sprite (`hero-fallback-${resetKey}`, `category: 'officialArtwork'`, `isAnimated: false`) mientras `sprites` llega vacío durante carga, y realiza clamp seguro en render (`const safeActiveIndex = total > 0 && activeIndex < total ? activeIndex : 0;`) ✅

### 3.2 Guardas de Rendimiento, Parallax y Android (`03-ui`)
- **`usePokemonDetailParallax.ts` (`lines 28, 57–61`):** Mantiene `isHeroVisibleShared = useSharedValue(true)` en el *UI thread* y solo invoca `runOnJS(setIsHeroVisible)(nextHeroVisible)` cuando `nextHeroVisible !== isHeroVisibleShared.value` (cruce único de umbral — **0 llamadas `runOnJS` por frame durante el scroll**) ✅
- **`PokemonDetailView.tsx` (`lines 92–141`) y `PokemonDetailView.styles.ts` (`lines 34–48`):**
  - `headerLayer` monta la única instancia visual `<PokemonDetailHeroGallery>` (`pointerEvents="none"`).
  - `ghostHeader` mantiene **`opacity: 1`** (full alpha para superar `minimumAlphaForTraversal` en `GestureHandlerOrchestrator` de Android), aislando `opacity: 0` exclusivamente en `<View style={styles.ghostHeaderControls}>` alrededor de `<PokemonHeader {...sharedHeaderProps} showHeroMedia={false} />` (**0 `<Image>` duplicadas**).
  - `<GestureDetector gesture={heroGallery.panGesture}>` envuelve directamente `<View style={styles.heroGestureZone} collapsable={false} accessible accessibilityRole="adjustable" accessibilityHint={t('pokemonDetail.hero.swipeHint')} />` (`opacity: 1`, `collapsable={false}` evitando que Android optimice/elimine la vista transparente) ✅
- **`PokemonDetailHeroGallery.tsx` (`lines 63–101`):** Máximo **3 `<Image>`** montados (`prev`/`active`/`next`) o `1` si `total <= 1`; `autoplay={isCenter && isHeroVisible && isScreenFocused}`; `cachePolicy="memory-disk"`; `0` botones de flechas y `0` nombres/categorías de sprites ✅
- **Prefetch `O(1)` (`useDetailHeroGallery.ts:67–75`):** Pre-carga exclusivamente `[resolvedSprites[prevIndex]?.url, resolvedSprites[nextIndex]?.url]` vía `Image.prefetch(urls, 'memory-disk')` ✅
- **Retrocompatibilidad de `useSpriteCarouselMotion.ts` (`lines 14–15, 46–52`):** Preserva exactamente `stageStep = SPRITE_STAGE_STEP`, `activeOffsetX = 12`, `failOffsetY = 20` y `resolvedResetKey = resetKey ?? pokemonId` para `PokemonSpriteCarousel` (Quick Preview del Ciclo 9), mientras Detalle configura `activeOffsetX = 8`, `failOffsetY = 14` (`≤ 14`) y `resetKey = '${pokemonId}-${isShiny ? 'shiny' : 'normal'}'`; intactos `cancelAnimation`, `if (finished)`, `onFinalize` y candado `isTransitioning` ✅

### 3.3 Conteo LOC y Privacidad (`B10-UI-01` — `fae2e8f` + `1ea1dfa`, Departamento `03-ui`)

| Archivo (`src/features/pokemon-detail/components/`) | LOC | Límite (≤ 180) | Privacidad en barrels | Estado |
|---|---:|:---:|:---:|:---:|
| `PokemonDetailView.tsx` *(tocado en `1ea1dfa`)* | `159` | ≤ 180 | Privado ✅ | ✅ |
| `useSpriteCarouselMotion.ts` | `158` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonHeader.tsx` *(tocado en `1ea1dfa`)* | `140` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonDetailContainer.tsx` | `129` | ≤ 180 | Público (`index.ts`) ✅ | ✅ |
| `PokemonDetailHeroGallery.tsx` | `111` | ≤ 180 | Privado ✅ | ✅ |
| `usePokemonDetailParallax.ts` | `110` | ≤ 180 | Privado ✅ | ✅ |
| `useDetailHeroGallery.ts` *(tocado en `1ea1dfa`)* | `95` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonHeader.styles.ts` *(tocado en `1ea1dfa`)* | `85` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonDetailView.styles.ts` *(tocado en `1ea1dfa`)* | `73` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonDetailHeroGallery.styles.ts` | `58` | ≤ 180 | Privado ✅ | ✅ |

### 3.4 Verificación Delta del Fix Android (`1ea1dfa` — `B10-UI-01`)
- **Alcance auditado (5 archivos):** `PokemonDetailView.tsx` (`159` LOC), `PokemonDetailView.styles.ts` (`73` LOC), `PokemonHeader.tsx` (`140` LOC), `PokemonHeader.styles.ts` (`85` LOC) y `useDetailHeroGallery.ts` (`95` LOC) — todos muy por debajo del tope de **180 LOC**.
- **CLI y dependencias tras `1ea1dfa`:** `npx tsc --noEmit` (**0 errores**) y `git diff blueprint-09-complete..HEAD --stat -- package.json package-lock.json app.json` (**0 cambios**).
- **Corrección RNGH Android verificada:** `ghostHeader` permanece a `opacity: 1` (sin propiedad `opacity` que bloquee `minimumAlphaForTraversal` en Android), `ghostHeaderControls` aísla `opacity: 0` sobre `<PokemonHeader showHeroMedia={false} />` (`0` `<Image>` duplicadas), se eliminó el prop intermedio `heroGestureOverlay` de `PokemonHeader`, `heroGestureZone` mantiene `collapsable={false}` y `useDetailHeroGallery.ts` fija `HERO_PAN_ACTIVE_OFFSET_X = 8` y `HERO_PAN_FAIL_OFFSET_Y = 14`.
- **Fronteras y AST tras `1ea1dfa`:** `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (`55/55` `.tsx`), `0` deep imports, **36/36** barrels `.ts` puros y **100%** comentarios bilingües EN/ES.

- **Barrido global AST/estático (`163` archivos, `55` `.tsx`):** `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `pokemon-detail/components/`, `0` deep imports, **36/36** barrels `.ts` puros (`0` `index.tsx` y `0` fugas de submódulos privados) y **100%** comentarios bilingües EN/ES.

---

## 4. Resultados de la Suite en Node y Smoke Test Real contra PokéAPI

### 4.1 Suite Offline en Memoria (Node — ✅ PASS)
- `isShinySpriteVariant`: valida las 4 variantes shiny (`true`) y las 4 normales (`false`) ✅
- `selectDetailHeroSprites`: orden exacto Normal (`animated-showdown-front` → `animated-gen5-front` → `animated-showdown-back` → `official-artwork-front` → `home-front` → `default-front` → `classic-gen1-red-blue`) y Shiny (`animated-showdown-shiny` → `animated-gen5-shiny` → `animated-showdown-shiny-back` → `official-artwork-shiny` → `home-shiny` → `default-shiny`), partición disjunta estricta, deduplicación por URL y descarte de URLs vacías/espacios ✅
- Payloads sintéticos sin animados caen limpiamente a `officialArtwork` → `home` → `default`; sin sprites shiny devuelven 1 respaldo `officialArtwork` (`isAnimated: false`) usando `fallbackShinyArtworkUrl` → `fallbackArtworkUrl` (o `[]` si ambos vacíos) ✅
- No regresión Quick Preview: `extractPokemonSprites` mantiene el debut clásico en slot `0` (= `resolveClassicSpriteUrl`) ✅

### 4.2 Smoke Test en Vivo — PokéAPI `GET /pokemon/{25, 906, 10034}` (✅ 3/3 PASS)

| Pokémon (Endpoint real) | Quick Preview (slot `0`) | Hero Normal (total / slot `0` → `1`) | Hero Shiny (total / slot `0` → `1`) | Mezcla / Duplicados |
|---|---|---|---|:---:|
| **Pikachu** (`#25`) | `34` · `classic-gen1-red-blue` | `24` · `animated-showdown-front` → `animated-gen5-front` | `10` · `animated-showdown-shiny` → `animated-gen5-shiny` | `0 / 0` ✅ |
| **Sprigatito** (`#906`) | `15` · `classic-gen5-black-white` | `8` · `animated-showdown-front` → `animated-gen5-front` | `7` · `animated-showdown-shiny` → `animated-gen5-shiny` | `0 / 0` ✅ |
| **Mega Charizard X** (`#10034`) | `17` · `classic-gen5-black-white` | `10` · `animated-showdown-front` → `animated-gen5-front` | `7` · `animated-showdown-shiny` → `animated-gen5-shiny` | `0 / 0` ✅ |

---

## 5. Matriz de Validación Manual en Emulador Android (Confirmada por el Usuario)

> [!NOTE]
> Tras integrar el fix de Android `1ea1dfa` (`ghostHeader` en `opacity: 1` con `opacity: 0` aislado en `ghostHeaderControls` y umbrales `activeOffsetX = 8` / `failOffsetY = 14`), los **4 casos** de la matriz fueron confirmados satisfactoriamente por el usuario en emulador Android.

| Caso | Escenario (`10_BLUEPRINT.md`) | Verificación técnica en código / Node / Live | Estado QA | Confirmación en Emulador Android |
|---|---|---|---|---|
| **Caso 1** | **Inicio animado y bucle circular sin flechas (`#025`, `#006`, `#906`):** Arranca en sprite animado, swipe infinito sin flechas, solo contador discreto (`1 de N`) y sin nombre del sprite | `selectDetailHeroSprites` (`animated-showdown-front` en slot `0`), `PokemonDetailHeroGallery` (0 flechas, 0 nombres, contador solo si `total >= 2`) verificados | ✅ Verificado | ✅ Confirmado por el usuario en emulador Android |
| **Caso 2** | **Botón Shiny sincronizado:** Activar Shiny salta al animado shiny (`1 de M`) con solo sprites shiny; desactivar vuelve al animado normal (`1 de N`) | `resetKey = '${pokemonId}-${isShiny ? 'shiny' : 'normal'}'` reinicia `activeIndex = 0` y cancela animaciones; particiones disjuntas verificadas en vivo | ✅ Verificado | ✅ Confirmado por el usuario en emulador Android |
| **Caso 3** | **Convivencia con los 3 estados de la hoja parallax y zoom `1.5x`:** Subir hoja (oculta hero y pausa GIFs, pestañas `About`/`Stats`/`Moves` sin conflictos) y bajar hoja (zoom `1.5x` nítido con contador trasladado sin escalar fuente) | `activeOffsetX = 8`, `failOffsetY = 14`, `ghostHeader` en `opacity: 1`, `isHeroVisibleShared` + `useIsFocused()`, `animatedCounterStyle` solo `translateY`, `HERO_SPRITE_SIZE = 184` vs `HERO_ARTWORK_SIZE = 232` y `collapsable={false}` verificados | ✅ Verificado | ✅ Confirmado por el usuario en emulador Android |
| **Caso 4** | **Integridad de controles, Evolution Chain, Quick Preview y multi-idioma:** `Back`/`Shiny`/`Favorito` responden; evolución reinicia en `1 de N`; Quick Preview sin regresiones; `es`/`en`/`fr`/`ja`/`zh-Hans` | `ghostHeaderControls` (`opacity: 0`, `showHeroMedia={false}`) separado de `heroGestureZone`, `useSpriteCarouselMotion` retrocompatible, paridad `221/221` y `extractPokemonSprites` intacto | ✅ Verificado | ✅ Confirmado por el usuario en emulador Android |

---

## 6. Dictamen Final por Departamento (Track 1 / Ciclo 10)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `10_BLUEPRINT.md` | ✅ APROBADO | Separación visual/táctil (`headerLayer` vs `ghostHeader` sin duplicar imágenes), partición Normal/Shiny y arbitraje de gestos bien especificados. |
| **02 — Data & API Engineer** | `B10-DATA-01` | ✅ APROBADO | `isShinySpriteVariant`, `selectDetailHeroSprites` (prioridad animada, partición disjunta, descarte de URLs vacías y respaldo `officialArtwork`), `EMPTY_HERO_SPRITES` estable en `usePokemonDetail` reutilizando `detail-v5`, `0` peticiones extra, `0` `any`, `0` imports RN/Expo y `100%` EN/ES. |
| **04 — Expo Platform Engineer** | `B10-PLAT-01` | ✅ APROBADO | Paridad exacta **221/221** en los 10 diccionarios JSON, traducciones genuinas, **2/2** llaves consumidas (`0` huérfanas), `18/18` en `expo-doctor` y **0 dependencias npm nuevas** desde `blueprint-09-complete`. |
| **03 — UI/UX Specialist** | `B10-UI-01` (`fae2e8f`, `1ea1dfa`) | ✅ APROBADO | `PokemonDetailHeroGallery` `O(1)` sin flechas ni nombres de sprite, `ghostHeader` en `opacity: 1` (RNGH Android) con `opacity: 0` aislado en `ghostHeaderControls` (`showHeroMedia={false}`, `0` `<Image>`) + `collapsable={false}`, umbrales `activeOffsetX = 8` / `failOffsetY = 14`, `isHeroVisibleShared` (0 `runOnJS`/frame), `useDetailHeroGallery` con fallback y clamp, `useSpriteCarouselMotion` 100% retrocompatible con Quick Preview, todos ≤ **159 LOC**, privados en barrels y `100%` EN/ES. |

### Conclusión del Gate (`B10-QA-01`)
**🟢 APROBADO.** El Track 1 del Ciclo 10 (*Galería de Sprites con Swipe Circular Infinito en el Hero de Detalle*, incluido el fix Android `1ea1dfa`) cumple el **100%** de los requisitos de `docs/architecture/10_BLUEPRINT.md` y `AGENTS.md`, con los 4 casos de validación manual confirmados en emulador Android. Listo para cierre y archivo del Ciclo 10.

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md`.
