# 13 — Gate QA de Ciclo 9 / Track 1: Galería de Sprites con Gesto Swipe Circular (`B9-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B9-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/09_BLUEPRINT.md` (Ciclo 9 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `a56b7be` (`01-architect`) · `0b7baa7` (`B9-DATA-01` — `02-data`) · `9d44a06` (`B9-PLAT-01` — `04-platform`) · `303f563` (`B9-UI-01` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · `react-native-gesture-handler` `~2.28.0` · `react-native-reanimated` `~4.1.1` · `expo-image` `~3.0.11` · TanStack Query v5 (`detail-v5`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo del Track 1 del Ciclo 9 (`B9-DATA-01`, `B9-PLAT-01`, `B9-UI-01`): CLI estático y Expo SDK 54, línea base de dependencias contra `blueprint-08-complete`, auditoría AST/estática global, auditoría dedicada de `useSpriteCarouselMotion.ts` y rendimiento `O(1)`, resguardo en carga y consumo real de las 16 llaves `quickPreview.sprites.*`, paridad estricta `219/219` en 10 idiomas, suite Node y smoke test real contra PokéAPI |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B9-QA-01` (incluidos los 3 puntos específicos sobre línea base de dependencias, auditoría de `useSpriteCarouselMotion.ts` y resguardo en carga + consumo real de i18n) sobre la integración de `B9-DATA-01` (`0b7baa7`), `B9-PLAT-01` (`9d44a06`) y `B9-UI-01` (`303f563`).

Todas las verificaciones CLI (`npx tsc --noEmit` con **0 errores**, `npx expo-doctor --verbose` con **18/18 checks** y **0 cambios** en `package.json`/`package-lock.json`/`app.json` desde `blueprint-08-complete`), la auditoría AST/estática de los 160 archivos (`54/54` `.tsx` con 0 textos visibles hardcodeados), la paridad estricta **219/219** en los **10 diccionarios JSON** con **16/16 llaves nuevas consumidas** (`0` huérfanas), la auditoría de gestos/memoria `O(1)` en `useSpriteCarouselMotion.ts` y `PokemonSpriteCarousel.tsx`, la suite ejecutable en Node y el smoke test real contra PokéAPI (`GET /pokemon/{25,906,10034}`) aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B9-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **TypeScript Estricto** | `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54 y línea base de deps** | `npx expo-doctor --verbose` + `git diff blueprint-08-complete..HEAD` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados** (`v1.21.9`); **0 cambios** en `package.json`, `package-lock.json` y `app.json` (**0 dependencias npm nuevas**) |
| 3 | **Auditoría AST/estática y fronteras** | Todo `app/` + `src/` (`160` archivos, `54` `.tsx`) | ✅ Aprobado | `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (AST), `0` imports RN/Expo en `02-data`, `0` deep imports, `0` imports de `../services` en `pokemon-detail/components/`, **36/36** barrels `.ts` puros (submódulos del carrusel estrictamente privados), máximo UI **166 LOC** ≤ 180 y **100%** comentarios bilingües EN/ES |
| 4 | **Paridad 10 idiomas + consumo real i18n** | 10 JSON (`locales/*.json`) + `PokemonSpriteCarousel` + `formatSpriteLabel` | ✅ Aprobado | **219 / 219** llaves hoja en los 10 idiomas (`0` faltantes/sobrantes, `0` vacías, `0` discrepancias en `{{current}}`/`{{total}}`), traducciones genuinas y **16/16 llaves `quickPreview.sprites.*` consumidas** (`0` llaves huérfanas) |
| 5 | **Rendimiento `O(1)`, `useSpriteCarouselMotion.ts` y resguardo en carga** | `PokemonQuickPreviewModal`, `PokemonQuickPreviewCard`, `PokemonSpriteCarousel`, `useSpriteCarouselMotion` | ✅ Aprobado | `<GestureHandlerRootView>` en `<Modal>`, máximo **3 `<Image>`** montados, `autoplay={isCenter}`, `cachePolicy="memory-disk"`, prefetch solo `[prev, next]`, `Gesture.Pan()` memoizado, `cancelAnimation`, `if (finished)`, recuperación `onFinalize`, candado compartido `isTransitioning`, fallback de 1 sprite en carga y clamp de índice en render |
| 6 | **Suite Node + Smoke Test Real PokéAPI** | `extractPokemonSprites`, `spriteCarouselMath`, `formatSpriteLabel`, `GET /pokemon/{25,906,10034}` | ✅ Aprobado | **4/4 bloques offline PASS** + live PokéAPI: Pikachu (`34` sprites, `6` GIF, `6` hembra), Sprigatito (`15` sprites), Mega Charizard X (`17` sprites); `0` duplicados, `0` `icons`/`.svg`/`gray`, slot `0` idéntico a `resolveClassicSpriteUrl` |

---

## 1. Validación CLI y Línea Base de Dependencias

### 1.1 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.2 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

### 1.3 Línea Base Exacta de Dependencias (`git diff blueprint-08-complete..HEAD`)
- **Comando ejecutado:** `git diff blueprint-08-complete..HEAD --stat -- package.json package-lock.json app.json`
- **Estado:** ✅ **APROBADO** (`0` archivos y `0` líneas modificadas — **0 dependencias npm nuevas**).

---

## 2. Paridad de 10 Diccionarios (`219/219`) y Consumo Real de las 16 Llaves

Se verificaron los 10 archivos JSON en `src/shared/i18n/locales/` (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`):
- **Conteo exacto:** **219 / 219 llaves hoja** en los 10 idiomas (`+16` llaves nuevas bajo `quickPreview.sprites.*`).
- **Integridad:** `0` llaves faltantes, `0` sobrantes, `0` cadenas vacías y `0` discrepancias en los placeholders `{{current}}` / `{{total}}`.
- **Traducciones genuinas verificadas** (muestra de `swipeHint` / `shiny`): EN (`"Swipe to explore sprites"` / `"Shiny"`), ES (`"Desliza para ver sprites"` / `"Variocolor"`), PT (`"Deslize para explorar sprites"` / `"Brilhante"`), FR (`"Glissez pour explorer les sprites"` / `"Chromatique"`), DE (`"Wische, um Sprites zu entdecken"` / `"Schillernd"`), IT (`"Scorri per esplorare gli sprite"` / `"Cromatico"`), JA (`"スワイプしてスプライトを見る"` / `"色違い"`), KO (`"스와이프하여 스프라이트 보기"` / `"색이 다른 모습"`), ZH-HANS (`"左右滑动浏览精灵图"` / `"异色"`), ZH-HANT (`"左右滑動瀏覽精靈圖"` / `"異色"`).

### Auditoría de Consumo Real (16 / 16 llaves consumidas — 0 huérfanas)
| Grupo de llaves (`quickPreview.sprites.*`) | Cantidad | Consumidor real verificado |
|---|---:|---|
| `swipeHint`, `previous`, `next`, `counter` | `4` | `PokemonSpriteCarousel.tsx` (`accessibilityHint`, botones `<`/`>` y píldora `{{current}} / {{total}}`) |
| `categories.{default, animated, home, officialArtwork}` | `4` | `formatSpriteLabel.ts` (`t(\`quickPreview.sprites.categories.${sprite.category}\`)`) — 4/4 probadas en Node |
| `variants.{front, back, shiny, shinyBack, female, femaleBack, shinyFemale, shinyFemaleBack}` | `8` | `formatSpriteLabel.ts` (`t(\`quickPreview.sprites.variants.${sprite.variant}\`)`) — 8/8 probadas en Node |

---

## 3. Auditoría de Arquitectura, `useSpriteCarouselMotion.ts` y Rendimiento `O(1)`

### 3.1 `B9-DATA-01` (`0b7baa7` — Departamento `02-data`)
- **`pokemonDetail.dto.ts` y `pokemonDetail.types.ts` + `types/index.ts`:** Amplía `PokemonSpritesDto` con variantes raíz (`back_*`, `*_shiny`, `*_female`), `other.home`, `other.showdown` y `generation-v.black-white.animated`; expone `PokemonSpriteCategory`, `PokemonSpriteVariant`, `PokemonSpriteItem` y añade `sprites: PokemonSpriteItem[]` a `PokemonDetail`.
- **`pokemonDetail.adapter.ts` y `services/index.ts`:** Implementa `extractPokemonSprites(detailDto)` deduplicando por URL exacta (`Set<string>`), fijando slot `0` idéntico a `resolveClassicSpriteUrl(detailDto)`, excluyendo `icons`/`dream_world`/`gray` y garantizando `sprites.length >= 1`.
- **`usePokemonDetail.ts`:** Eleva `DETAIL_QUERY_CACHE_SEGMENT` de `'detail-v4'` a **`'detail-v5'`**. `0` peticiones HTTP nuevas, `0` imports de RN/Expo y `0` `any`.

### 3.2 `B9-UI-01` (`303f563` — Departamento `03-ui`) — Conteo LOC y Privacidad

| Archivo (`src/features/pokemon-detail/components/`) | LOC | Límite (≤ 180) | Privacidad en barrels | Verificación específica | Estado |
|---|---:|:---:|:---:|---|:---:|
| `PokemonSpriteCarousel.tsx` | `166` | ≤ 180 | Privado ✅ | Máx. **3 `<Image>`** (`prev`/`active`/`next`) o `1` si `total <= 1`; clamp `safeActiveIndex` en render; `autoplay={isCenter}`; `cachePolicy="memory-disk"`; prefetch exclusivo `[prev, next]`; reset a `0` al cambiar `pokemonId`; `triggerLightImpact()` vía `@/shared/platform` | ✅ |
| `useSpriteCarouselMotion.ts` | `163` | ≤ 180 | Privado ✅ | Auditoría detallada en Sección 3.3 | ✅ |
| `PokemonQuickPreviewCard.tsx` | `152` | ≤ 180 | Privado ✅ | `carouselSprites` (`useMemo`) entrega fallback seguro de **1 sprite** (`loading-fallback-${pokemon.id}`) mientras `detail` carga | ✅ |
| `PokemonQuickPreviewCard.styles.ts` | `143` | ≤ 180 | Privado ✅ | Estilos del carrusel extraídos limpiamente; 100% tokens `@/shared/theme` | ✅ |
| `PokemonSpriteCarousel.styles.ts` | `131` | ≤ 180 | Privado ✅ | `SPRITE_STAGE_STEP` compartido con Reanimated; `overflow: 'hidden'`; 100% tokens `@/shared/theme` | ✅ |
| `PokemonQuickPreviewModal.tsx` | `105` | ≤ 180 | Público (`index.ts`) ✅ | `<GestureHandlerRootView style={styles.modalRoot}>` envolviendo el contenido de `<Modal>` para gestos en Android + `<Pressable style={styles.backdrop} />` hermano externo | ✅ |
| `spriteCarouselMath.ts` | `62` | ≤ 180 | Privado ✅ | Puro (`getCircularSpriteIndex`, `getVisibleDotIndices`), sin dependencias RN/Expo | ✅ |
| `formatSpriteLabel.ts` | `60` | ≤ 180 | Privado ✅ | Puro; compone `pokedex.generations.<n>.name` + `gameTag` + categorías/variantes omitiendo `Front` redundante | ✅ |

### 3.3 Auditoría Específica de `useSpriteCarouselMotion.ts` (Rendimiento y Gestos)
- **Memoización de `Gesture.Pan()`:** Envuelto en `useMemo` (`lines 91–155`) con `.enabled(hasMultipleSprites)`, `.activeOffsetX([-12, 12])` y `.failOffsetY([-20, 20])` ✅
- **Limpieza `cancelAnimation`:** Ejecutado en `useEffect([pokemonId])` al cambiar de Pokémon **y** en la función de limpieza al desmontar (`lines 47–54`), además de `useLayoutEffect([activeIndex])` antes del repintado nativo (`lines 58–62`) para reinicio sin parpadeo ✅
- **Chequeo `if (finished)`:** Presente en ambos callbacks de `withTiming` (`animateStep` en línea 77 y `panGesture.onEnd` en línea 132), restaurando `translateX.value = 0` e `isTransitioning.value = false` si la animación se cancela ✅
- **Recuperación en `onFinalize`:** Cuando el gesto se interrumpe (`!success && !isTransitioning.value && translateX.value !== 0`, líneas 146–153), retorna suavemente a `0` con `withTiming(0, { duration: 140 })` ✅
- **Candado compartido `isTransitioning`:** `useSharedValue(false)` compartido entre las flechas `<`/`>` (`animateStep`) y el gesto táctil (`onUpdate`, `onEnd`, `onFinalize`), impidiendo doble avance o corrupción de desplazamiento ✅

### 3.4 Barrido Global AST y Estático (`160` archivos, `54` `.tsx`)
- `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados (`54/54` `.tsx` vía AST TypeScript), `0` imports de RN/Expo en `02-data`, `0` deep imports, `0` imports de `../services` en `pokemon-detail/components/`, **36/36** barrels `.ts` puros en `src/` (`0` `index.tsx` y `0` fugas de submódulos privados) y **100%** comentarios bilingües EN/ES.

---

## 4. Resultados de la Suite en Node y Smoke Test Real contra PokéAPI

### 4.1 Suite Offline en Memoria (Node — ✅ 4/4 BLOQUES PASS)
1. **`extractPokemonSprites` (PASS):** Invariante `sprites.length === 1` con todos los campos `null` (respaldo `official-artwork`), deduplicación estricta por URL, exclusión confirmada de `dream_world` (`.svg`), `front_gray`, `generation-vii.icons` y `generation-viii.icons`, y paridad exacta `sprites[0].url === resolveClassicSpriteUrl(dto)` (`14` sprites únicos en payload sintético) ✅
2. **`getCircularSpriteIndex` (6/6 aserciones PASS):** `last + 1 → 0`, `0 - 1 → last`, pasos múltiples negativos (`-6`) y positivos (`+13`), `total === 1 → 0` y `total <= 0 → 0` ✅
3. **`getVisibleDotIndices` (PASS):** Tamaños `1`, `2`, `5` y los 20 índices posibles de una lista de `20` sprites — nunca excede `maxDots = 5` e incluye siempre `activeIndex` dentro de `[0..19]` ✅
4. **`formatSpriteLabel` (PASS):** Probadas las 5 categorías y 8 variantes en `es`, `ja` y `zh-Hans`, confirmando consumo real de las **12/12 llaves dinámicas** (`categories.*` + `variants.*`) ✅

### 4.2 Smoke Test en Vivo — PokéAPI `GET /pokemon/{25, 906, 10034}` (✅ 3/3 PASS)

| Pokémon (Endpoint real) | Total sprites únicos | Categorías extraídas | GIFs / Hembra | Debut slot `0` (= `resolveClassicSpriteUrl`) | `icons`/`.svg`/`gray` |
|---|---:|---|---:|---|:---:|
| **Pikachu** (`#25` — Gen I) | `34` | `classic: 14`, `default: 8`, `animated: 6`, `home: 4`, `officialArtwork: 2` | `6` / `6` | `classic-gen1-red-blue` (`generation-i/red-blue/transparent/25.png`) | `0` ✅ |
| **Sprigatito** (`#906` — Gen IX) | `15` | `classic: 1`, `default: 4`, `animated: 6`, `home: 2`, `officialArtwork: 2` | `6` / `0` | `classic-gen5-black-white` (`generation-v/black-white/906.png`) | `0` ✅ |
| **Mega Charizard X** (`#10034` — Forma alterna) | `17` | `classic: 3`, `default: 4`, `animated: 6`, `home: 2`, `officialArtwork: 2` | `6` / `0` | `classic-gen5-black-white` (`generation-v/black-white/10034.png`) | `0` ✅ |

---

## 5. Matriz de Validación Manual en Emulador Android / iOS (Trazabilidad + Protocolo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, AST, pruebas en Node y smoke tests HTTPS reales sin un emulador o dispositivo conectado. Todos los flujos han sido **verificados por código, pruebas unitarias y respuestas reales de PokéAPI**; la matriz queda lista para confirmación visual final en emulador Android/iOS.

| Caso | Escenario (`09_BLUEPRINT.md`) | Verificación técnica en código / Node / Live | Estado QA | Confirmación en Emulador / Dispositivo |
|---|---|---|---|---|
| **Caso 1** | **Pokémon con muchos sprites (Pikachu `#025` / Charizard `#006`):** Abre en debut `1 / N`, swipe circular infinito en ambas direcciones sin parpadeo, flechas `<`/`>` con háptica ligera y GIFs fluidos | `extractPokemonSprites` (`34` sprites en `#25`), `useSpriteCarouselMotion` (`useLayoutEffect` reset + candado compartido), `autoplay={isCenter}` y prefetch `[prev, next]` verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 2** | **Pokémon con pocos o 1 sprite (Gen IX / carga inicial):** Degradación limpia sin flechas, puntos ni gesto cuando `total === 1` | `PokemonQuickPreviewCard` entrega fallback seguro de `1` sprite en carga; `PokemonSpriteCarousel` omite `GestureDetector`, flechas, dots y contador cuando `total <= 1` | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 3** | **Sin interferencia en el modal:** Scrim, `X` y Back Android cierran; Cry reproduce; *Ver detalle completo* navega; abrir otro Pokémon reinicia siempre en `1 / N` | `<GestureHandlerRootView>` con `<Pressable backdrop>` hermano externo, `activeOffsetX([-12, 12])` / `failOffsetY([-20, 20])` y reset en `useEffect([pokemonId])` verificados | ✅ Verificado | ⬜ Pendiente smoke test en emulador |
| **Caso 4** | **Multi-idioma (`es`, `en`, `ja`, `zh-Hans`, etc.):** Etiquetas localizadas y contador `{{current}} / {{total}}` sin truncamiento roto | Paridad **219/219** en 10 idiomas + `16/16` llaves consumidas + `formatSpriteLabel` verificado en `es`, `ja` y `zh-Hans` | ✅ Verificado | ⬜ Pendiente smoke test en emulador |

---

## 6. Dictamen Final por Departamento (Track 1 / Ciclo 9)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `09_BLUEPRINT.md` | ✅ APROBADO | Diseño `O(1)` de 3 slots, hallazgo preventivo de `<GestureHandlerRootView>` en `<Modal>` Android y modelo composicional de sprites. |
| **02 — Data & API Engineer** | `B9-DATA-01` | ✅ APROBADO | `extractPokemonSprites` deduplicado, paridad slot `0`, invariante `>= 1`, caché `detail-v5`, `0` peticiones extra, `0` `any`, `0` imports RN/Expo y `100%` EN/ES. |
| **04 — Expo Platform Engineer** | `B9-PLAT-01` | ✅ APROBADO | Paridad exacta **219/219** en los 10 diccionarios JSON, traducciones genuinas, **16/16** llaves consumidas (`0` huérfanas), `18/18` en `expo-doctor` y **0 dependencias npm nuevas** desde `blueprint-08-complete`. |
| **03 — UI/UX Specialist** | `B9-UI-01` | ✅ APROBADO | Carrusel circular `O(1)` con `useSpriteCarouselMotion.ts` (163 LOC) memoizado, con `cancelAnimation`, `if (finished)`, `onFinalize` y candado compartido; fallback en carga + clamp en render; todos los archivos ≤ **166 LOC**, privados en barrels, `0` textos JSX hardcodeados y `100%` EN/ES. |

### Conclusión del Gate (`B9-QA-01`)
**🟢 APROBADO.** El Track 1 del Ciclo 9 (*Galería de Sprites con Gesto Swipe Circular en la Quick Preview Card*) cumple el **100%** de los requisitos de `docs/architecture/09_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para validación manual final en emulador y cierre del Ciclo 9.

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/13_CYCLE9_SPRITE_GALLERY_QA.md`.
