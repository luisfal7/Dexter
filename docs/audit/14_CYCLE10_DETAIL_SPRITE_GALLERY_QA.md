# 14 — Gate QA de Ciclo 10 / Track 1: Galería Circular de Sprites en el Hero de Detalle (`B10-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B10-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/10_BLUEPRINT.md` (Ciclo 10 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `8246b1c` (`01-architect`) · `140e87b` (`B10-DATA-01` — `02-data`) · `f8eb32e` (`B10-PLAT-01` — `04-platform`) · `fae2e8f` (`B10-UI-01` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · `react-native-gesture-handler` `~2.28.0` · `react-native-reanimated` `~4.1.1` · `@react-navigation/native` `^7.1.8` · `expo-image` `~3.0.11` · TanStack Query v5 (`detail-v5`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo del Track 1 del Ciclo 10 (`B10-DATA-01`, `B10-PLAT-01`, `B10-UI-01`): CLI estático y Expo SDK 54, línea base de dependencias contra `blueprint-09-complete`, auditoría AST/estática global, estabilidad de carga y respaldos (`EMPTY_HERO_SPRITES`, `selectDetailHeroSprites`, `useDetailHeroGallery`), guardas de rendimiento/Android (`isHeroVisibleShared`, `collapsable={false}`, `showHeroMedia={false}`, retrocompatibilidad `useSpriteCarouselMotion`), paridad `221/221` y consumo real de `pokemonDetail.hero.*`, suite Node y smoke test real PokéAPI |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B10-QA-01` (incluidos los 3 puntos específicos sobre estabilidad en carga/respaldos, guardas de rendimiento/Android y consumo real de i18n) sobre la integración de `B10-DATA-01` (`140e87b`), `B10-PLAT-01` (`f8eb32e`) y `B10-UI-01` (`fae2e8f`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 cambios** en `package.json`/`package-lock.json`/`app.json` desde `blueprint-09-complete`), la auditoría AST/estática de los 163 archivos (`55/55` `.tsx` con 0 textos visibles hardcodeados), la paridad estricta **221/221** en los **10 diccionarios JSON** con **2/2 llaves nuevas consumidas** (`0` huérfanas), la auditoría de rendimiento/gestos sin duplicación de imágenes en `ghostHeader`, la suite ejecutable en Node y el smoke test real contra PokéAPI (`GET /pokemon/{25,906,10034}`) aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B10-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y línea base de deps** | `npx expo-doctor --verbose` + `git diff blueprint-09-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **Auditoría AST/estática y fronteras** | Todo `app/` + `src/` (`163` archivos, `55` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` imports `../services` en `pokemon-detail/components/`, `0` deep imports, **36/36** barrels `.ts` puros (submódulos del hero estrictamente privados), máximo UI **162 LOC** ≤ 180 y **100%** comentarios EN/ES |
| 4 | **Paridad 10 idiomas + consumo real i18n** | 10 JSON (`locales/*.json`) + `PokemonDetailHeroGallery` + `PokemonDetailView` | ✅ Aprobado | **221 / 221** llaves hoja en los 10 idiomas (`0` faltantes/sobrantes, `0` vacías, `{{current}}`/`{{total}}` idénticos); `spriteCounter` solo si `total >= 2` y `swipeHint` solo en `accessibilityHint` (**2/2 consumidas, 0 huérfanas**) |
| 5 | **Estabilidad, rendimiento `O(1)` y Android** | `usePokemonDetail`, `selectDetailHeroSprites`, `useDetailHeroGallery`, `usePokemonDetailParallax`, `PokemonDetailView`, `useSpriteCarouselMotion` | ✅ Aprobado | `EMPTY_HERO_SPRITES` estable; respaldo `officialArtwork` (`isAnimated: false`) ignorando URLs vacías; `isHeroVisibleShared` (0 `runOnJS` por frame); `showHeroMedia={false}` (`0` `<Image>` en `ghostHeader`) + `collapsable={false}` en `heroGestureZone`; máx. **3 `<Image>`**, `autoplay={isCenter && isHeroVisible && isScreenFocused}`, `failOffsetY = 12`, **0 flechas**, **0 nombres de sprite** y 100% retrocompatible con `PokemonSpriteCarousel` |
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
  - `pokemonDetail.hero.swipeHint`: consumida exclusivamente en `PokemonDetailView.tsx:138` como `accessibilityHint={t('pokemonDetail.hero.swipeHint')}` sobre `heroGestureZone` (nunca renderizada visiblemente en pantalla).

---

## 3. Auditoría Específica de Estabilidad, Rendimiento y Guardas Android

### 3.1 Estabilidad en Carga y Respaldos (`02-data` + `03-ui`)
- **`usePokemonDetail.ts` (`line 30`):** Define y reutiliza la constante de módulo `const EMPTY_HERO_SPRITES: readonly PokemonSpriteItem[] = [];` tanto en `normalHeroSprites` (`line 106`) como en `shinyHeroSprites` (`line 120`) cuando `!pokemon`, evitando nuevas referencias entre renders durante la carga, y mantiene caché `detail-v5` sin nuevas peticiones HTTP ✅
- **`selectDetailHeroSprites` (`pokemonDetail.adapter.ts:803–864`):** Recorta e ignora URLs vacías o de solo espacios (`normalizedUrl.length === 0 || seenUrls.has(normalizedUrl)`), y cuando no hay coincidencias construye un único respaldo seguro con `category: 'officialArtwork'`, `variant: isShiny ? 'shiny' : 'front'` e `isAnimated: false` (o `[]` si tampoco hay URL de respaldo válida) ✅
- **`useDetailHeroGallery.ts` (`lines 40–55`):** `resolvedSprites` (`useMemo`) entrega el respaldo seguro de 1 sprite (`hero-fallback-${resetKey}`, `category: 'officialArtwork'`, `isAnimated: false`) mientras `sprites` llega vacío durante carga, y realiza clamp seguro en render (`const safeActiveIndex = total > 0 && activeIndex < total ? activeIndex : 0;`) ✅

### 3.2 Guardas de Rendimiento, Parallax y Android (`03-ui`)
- **`usePokemonDetailParallax.ts` (`lines 28, 57–61`):** Mantiene `isHeroVisibleShared = useSharedValue(true)` en el *UI thread* y solo invoca `runOnJS(setIsHeroVisible)(nextHeroVisible)` cuando `nextHeroVisible !== isHeroVisibleShared.value` (cruce único de umbral — **0 llamadas `runOnJS` por frame durante el scroll**) ✅
- **`PokemonDetailView.tsx` (`lines 92–144`):**
  - `headerLayer` monta la única instancia visual `<PokemonDetailHeroGallery>` (`pointerEvents="none"`).
  - `ghostHeader` monta `<PokemonHeader showHeroMedia={false} ... />` (**0 `<Image>` duplicadas**) y envuelve el `<GestureDetector>` sobre `<View style={styles.heroGestureZone} collapsable={false} accessible accessibilityRole="adjustable" accessibilityHint={t('pokemonDetail.hero.swipeHint')} />` (`collapsable={false}` garantiza que Android no elimine la vista transparente del árbol nativo) ✅
- **`PokemonDetailHeroGallery.tsx` (`lines 63–101`):** Máximo **3 `<Image>`** montados (`prev`/`active`/`next`) o `1` si `total <= 1`; `autoplay={isCenter && isHeroVisible && isScreenFocused}`; `cachePolicy="memory-disk"`; `0` botones de flechas y `0` nombres/categorías de sprites ✅
- **Prefetch `O(1)` (`useDetailHeroGallery.ts:67–75`):** Pre-carga exclusivamente `[resolvedSprites[prevIndex]?.url, resolvedSprites[nextIndex]?.url]` vía `Image.prefetch(urls, 'memory-disk')` ✅
- **Retrocompatibilidad de `useSpriteCarouselMotion.ts` (`lines 14–15, 46–52`):** Preserva exactamente `stageStep = SPRITE_STAGE_STEP`, `activeOffsetX = 12`, `failOffsetY = 20` y `resolvedResetKey = resetKey ?? pokemonId` para `PokemonSpriteCarousel` (Quick Preview del Ciclo 9), mientras Detalle configura `activeOffsetX = 14`, `failOffsetY = 12` (`≤ 14`) y `resetKey = '${pokemonId}-${isShiny ? 'shiny' : 'normal'}'`; intactos `cancelAnimation`, `if (finished)`, `onFinalize` y candado `isTransitioning` ✅

### 3.3 Conteo LOC y Privacidad (`B10-UI-01` — Departamento `03-ui`)

| Archivo (`src/features/pokemon-detail/components/`) | LOC | Límite (≤ 180) | Privacidad en barrels | Estado |
|---|---:|:---:|:---:|:---:|
| `PokemonDetailView.tsx` | `162` | ≤ 180 | Privado ✅ | ✅ |
| `useSpriteCarouselMotion.ts` | `158` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonHeader.tsx` | `147` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonDetailContainer.tsx` | `129` | ≤ 180 | Público (`index.ts`) ✅ | ✅ |
| `PokemonDetailHeroGallery.tsx` | `111` | ≤ 180 | Privado ✅ | ✅ |
| `usePokemonDetailParallax.ts` | `110` | ≤ 180 | Privado ✅ | ✅ |
| `useDetailHeroGallery.ts` | `95` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonHeader.styles.ts` | `90` | ≤ 180 | Privado ✅ | ✅ |
| `PokemonDetailHeroGallery.styles.ts` | `58` | ≤ 180 | Privado ✅ | ✅ |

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

## 5. Matriz de Validación Manual en Emulador Android / iOS (Trazabilidad + Protocolo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, AST, pruebas en Node y smoke tests HTTPS reales sin un emulador o dispositivo conectado. Todos los flujos han sido **verificados por código, pruebas unitarias y respuestas reales de PokéAPI**; la matriz queda lista para confirmación visual final en emulador Android/iOS.

| Caso | Escenario (`10_BLUEPRINT.md`) | Verificación técnica en código / Node / Live | Estado QA | Confirmación en Emulador / Dispositivo |
|---|---|---|---|---|
| **Caso 1** | **Inicio animado y bucle circular sin flechas (`#025`, `#006`, `#906`):** Arranca en sprite animado, swipe infinito sin flechas, solo contador discreto (`1 de N`) y sin nombre del sprite | `selectDetailHeroSprites` (`animated-showdown-front` en slot `0`), `PokemonDetailHeroGallery` (0 flechas, 0 nombres, contador solo si `total >= 2`) verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 2** | **Botón Shiny sincronizado:** Activar Shiny salta al animado shiny (`1 de M`) con solo sprites shiny; desactivar vuelve al animado normal (`1 de N`) | `resetKey = '${pokemonId}-${isShiny ? 'shiny' : 'normal'}'` reinicia `activeIndex = 0` y cancela animaciones; particiones disjuntas verificadas en vivo | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 3** | **Convivencia con los 3 estados de la hoja parallax y zoom `1.5x`:** Subir hoja (oculta hero y pausa GIFs, pestañas `About`/`Stats`/`Moves` sin conflictos) y bajar hoja (zoom `1.5x` nítido con contador trasladado sin escalar fuente) | `failOffsetY = 12`, `isHeroVisibleShared` + `useIsFocused()`, `animatedCounterStyle` solo `translateY`, `HERO_SPRITE_SIZE = 184` vs `HERO_ARTWORK_SIZE = 232` y `collapsable={false}` verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 4** | **Integridad de controles, Evolution Chain, Quick Preview y multi-idioma:** `Back`/`Shiny`/`Favorito` responden; evolución reinicia en `1 de N`; Quick Preview sin regresiones; `es`/`en`/`fr`/`ja`/`zh-Hans` | `heroGestureOverlay` bajo `headerContent`, `useSpriteCarouselMotion` retrocompatible, paridad `221/221` y `extractPokemonSprites` intacto | ✅ Verificado | ⬜ Pendiente smoke test en emulador |

---

## 6. Dictamen Final por Departamento (Track 1 / Ciclo 10)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `10_BLUEPRINT.md` | ✅ APROBADO | Separación visual/táctil (`headerLayer` vs `ghostHeader` sin duplicar imágenes), partición Normal/Shiny y arbitraje de gestos bien especificados. |
| **02 — Data & API Engineer** | `B10-DATA-01` | ✅ APROBADO | `isShinySpriteVariant`, `selectDetailHeroSprites` (prioridad animada, partición disjunta, descarte de URLs vacías y respaldo `officialArtwork`), `EMPTY_HERO_SPRITES` estable en `usePokemonDetail` reutilizando `detail-v5`, `0` peticiones extra, `0` `any`, `0` imports RN/Expo y `100%` EN/ES. |
| **04 — Expo Platform Engineer** | `B10-PLAT-01` | ✅ APROBADO | Paridad exacta **221/221** en los 10 diccionarios JSON, traducciones genuinas, **2/2** llaves consumidas (`0` huérfanas), `18/18` en `expo-doctor` y **0 dependencias npm nuevas** desde `blueprint-09-complete`. |
| **03 — UI/UX Specialist** | `B10-UI-01` | ✅ APROBADO | `PokemonDetailHeroGallery` `O(1)` sin flechas ni nombres de sprite, `0` `<Image>` en `ghostHeader` + `collapsable={false}`, `isHeroVisibleShared` (0 `runOnJS`/frame), `useDetailHeroGallery` con fallback y clamp, `useSpriteCarouselMotion` 100% retrocompatible con Quick Preview, todos ≤ **162 LOC**, privados en barrels y `100%` EN/ES. |

### Conclusión del Gate (`B10-QA-01`)
**🟢 APROBADO.** El Track 1 del Ciclo 10 (*Galería de Sprites con Swipe Circular Infinito en el Hero de Detalle*) cumple el **100%** de los requisitos de `docs/architecture/10_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para validación manual final en emulador y cierre del Ciclo 10.

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md`.
