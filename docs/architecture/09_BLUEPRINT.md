# 09 — Blueprint del Ciclo 9: Galería de Sprites con Gesto Swipe Circular en la Quick Preview Card (`B9-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 completado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 9:** Prefijo único **`B9-`** (`B9-DATA-XX`, `B9-PLAT-XX`, `B9-UI-XX`, `B9-QA-XX`)

---

## 1. Objetivo del Ciclo 9

Evolucionar la **Quick Preview Card** (activada por *Long Press* en Pokédex, Favoritos y Top Tier) para reemplazar el único sprite estático por una **galería interactiva de todos los sprites disponibles del Pokémon** con **gesto *swipe* en bucle circular continuo**, diseñada con ingeniería liviana (`O(1)` en memoria, **0 peticiones de red extra**, **0 dependencias npm nuevas**) y coherencia total con los **10 idiomas oficiales** de Dexter:

1. **Galería completa y curada (0 peticiones extra):** Extraer y deduplicar todos los sprites raster/animados disponibles del payload `GET /pokemon/{id}` que ya descarga `usePokemonDetail` (debut clásico en posición `0`, sprites estándar/shiny/back/hembra, sprites animados GIF de Gen V y Showdown, eras históricas Gen I–VII, Pokémon HOME y Official Artwork).
2. **Swipe circular fluido a 60/120fps con degradación limpia:** Navegación horizontal en bucle infinito (`último → primero` y `primero → último`) corriendo en el *UI thread* mediante `react-native-gesture-handler` + `react-native-reanimated`, con botones accesibles `<` / `>`, feedback háptico ligero (`triggerLightImpact`) y degradación estática limpia cuando solo existe `1` sprite.
3. **Claridad visual sin sobrecargar la tarjeta:** Etiqueta localizada del sprite activo (reutilizando `pokedex.generations.<n>.name` + llaves composicionales `quickPreview.sprites.*`), contador `actual / total` e indicador de puntos acotado (*windowed dots*, máx. 5 puntos), sin interferir con el cierre por scrim, botón cerrar, Back Android, Quick Cry ni navegación al detalle.

### Índice de Tracks del Ciclo 9

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Galería de sprites en Quick Preview Card con extracción deduplicada (`0` req extra), motor circular `O(1)` en Reanimated/GestureHandler (`0` deps nuevas), paridad 10 idiomas y validación de rendimiento | **P0** | `B9-DATA-01`, `B9-PLAT-01`, `B9-UI-01`, `B9-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [13_CYCLE9_SPRITE_GALLERY_QA.md](../audit/13_CYCLE9_SPRITE_GALLERY_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Diagnóstico Exacto) — ✅ TRACK 1 COMPLETADO

> **Cierre de Track 1 y Ciclo 9 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B9-DATA-01` (`0b7baa7`), `B9-PLAT-01` (`9d44a06`) y `B9-UI-01` (`303f563`) fueron integrados, aprobados por el Gate QA `B9-QA-01` en [13_CYCLE9_SPRITE_GALLERY_QA.md](../audit/13_CYCLE9_SPRITE_GALLERY_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks con 0 dependencias npm nuevas desde `blueprint-08-complete`, paridad estricta **219/219 llaves en los 10 idiomas** con 16/16 llaves nuevas consumidas, 0 textos JSX hardcodeados vía AST en 54 `.tsx`, auditoría de rendimiento `O(1)` y `useSpriteCarouselMotion.ts` PASS, 4/4 bloques Node PASS, smoke test real PokéAPI `#25`/`#906`/`#10034` PASS, 36/36 barrels `.ts` puros, todos los UI ≤ 166 LOC y 100% comentarios EN/ES) y **validados manualmente en emulador Android**, confirmando la galería circular de sprites con swipe fluido, degradación limpia con 1 sprite, etiquetas en los 10 idiomas y cero regresiones en Cry, cierre y navegación al detalle.

Se auditaron `PokemonQuickPreviewModal.tsx`, `PokemonQuickPreviewCard.tsx`, `PokemonQuickPreviewCard.styles.ts`, `pokemonDetail.{dto,types,adapter}.ts`, `usePokemonDetail.ts`, `src/shared/platform/{haptics,index}.ts`, `src/shared/i18n/locales/en.json` y `package.json`:

1. **Payload ya disponible en red (`pokemonDetail.dto.ts:67-76` y `pokemonDetail.adapter.ts:362-397`):**
   - `GET /pokemon/{idOrName}` ya entrega el objeto completo `sprites` (sprites raíz `front_*`/`back_*`, `other.home`, `other.showdown`, `other['official-artwork']` y `versions['generation-i'..'generation-vii']`), pero `PokemonSpritesDto` solo tipa `front_default`, `official-artwork` y `versions` (frente), y `apiToPokemonDetail` solo conserva `classicSpriteUrl` (1 URL).
   - **Caché:** `usePokemonDetail.ts:21` usa `DETAIL_QUERY_CACHE_SEGMENT = 'detail-v4'`. Añadir `sprites: PokemonSpriteItem[]` requiere elevar el segmento a **`'detail-v5'`** para no hidratar entradas persistidas en `AsyncStorage` del Ciclo 8 sin `sprites`.
2. **Hallazgo crítico de gestos en Android dentro de `<Modal>` (`PokemonQuickPreviewModal.tsx:54-62`):**
   - Actualmente `<Modal>` renderiza `<View style={styles.modalRoot}>` como raíz interna. En **Android**, React Native `<Modal>` crea una ventana nativa `Dialog` independiente **fuera** del `<GestureHandlerRootView>` raíz de `app/_layout.tsx:24`.
   - Si no se envuelve el contenido interno del `<Modal>` con `<GestureHandlerRootView style={styles.modalRoot}>`, `GestureDetector` (`Gesture.Pan()`) **no dispara gestos en Android** aunque funcione en iOS.
3. **Presupuesto de líneas en UI (`PokemonQuickPreviewCard.tsx`: 175 LOC; `.styles.ts`: 171 LOC):**
   - Ambos archivos están a pocos renglones del límite estricto de **180 LOC**. La galería circular **debe extraerse** a subcomponentes privados (`PokemonSpriteCarousel.tsx`, `.styles.ts`, `spriteCarouselMath.ts`, `formatSpriteLabel.ts`) dentro de `src/features/pokemon-detail/components/`, reduciendo `PokemonQuickPreviewCard.tsx` a ~155 LOC.
4. **Plataforma e i18n listos sin dependencias nuevas:**
   - `src/shared/platform/haptics.ts:25` **ya implementa y exporta `triggerLightImpact()`** vía `@/shared/platform` (`0` cambios requeridos en `src/shared/platform/`).
   - `react-native-gesture-handler ~2.28.0`, `react-native-reanimated ~4.1.1` y `expo-image ~3.0.11` (con `Image.prefetch`, `cachePolicy="memory-disk"`, `recyclingKey` y `autoplay` nativo para GIFs) ya están certificados (**0 dependencias npm nuevas**).
   - Los 10 diccionarios (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`) tienen actualmente **203 llaves hoja** cada uno y ya incluyen `pokedex.generations.1..9.name` traducidos en los 10 idiomas.

---

## 3. Decisiones Técnicas y Diseño Arquitectónico (Ingeniería Optimizada)

### 3.1 Comparativa de Estrategias de Renderizado Circular

| Estrategia evaluada | `<Image>` montadas | Bucle circular | Memoria (RAM / GPU / GIFs) | Bundle / Deps | Decisión |
|---|---:|---|---|---|---|
| **A. `FlatList` / `ScrollView` con `pagingEnabled` y clonado de bordes** | 3–10+ slides | Salto imperativo `scrollToIndex` propenso a parpadeos en Android al deslizar rápido | Media–Alta (mantiene bitmaps y decoders GIF fuera de pantalla) | 0 deps | ❌ Descartada |
| **B. Librería externa de carrusel (`reanimated-carousel`, `pager-view`)** | Variable | Bueno | Media–Alta | +Dependencia nativa/JS y riesgo `expo-doctor` | ❌ Descartada |
| **C. Pista virtual de 3 slots `O(1)` con `Gesture.Pan()` + Reanimated (`PokemonSpriteCarousel`)** | **Máximo `3` (`prev`, `active`, `next`) y `1` si `total === 1`** | **Matemáticamente infinito** (`((i + step) % n + n) % n`), cero clonado, cero saltos | **Mínima y constante `O(1)`** (incl. `autoplay={isCenter}` para pausar GIFs en slots vecinos) | **0 deps nuevas** | ✅ **SELECCIONADA** |

### 3.2 Extracción Curada, Ordenada y Deduplicada de Sprites (`02-data`)

En lugar de volcar recursivamente 70–90+ URLs crudas (muchas duplicadas, cajas opacas `front_gray`, íconos diminutos 68×56 `generation-vii/viii.icons`, o SVGs `dream_world` con rendimiento/filtrado inconsistente en Glide Android), `extractPokemonSprites(detailDto)` produce una lista **limpia, determinista y deduplicada por URL exacta (`Set<string>`)**:

1. **Posición `0` garantizada — Sprite clásico de debut:** Exactamente el mismo sprite histórico prioritario que `resolveClassicSpriteUrl` (conservando la continuidad visual del Ciclo 6 y manteniendo `classicSpriteUrl = sprites[0].url`).
2. **Grupo 1 — Sprites estándar y variantes (`category: 'default'`):** `front_default`, `back_default`, `front_shiny`, `back_shiny`, `front_female`, `back_female`, `front_shiny_female`, `back_shiny_female`.
3. **Grupo 2 — Sprites animados GIF (`category: 'animated'`, `isAnimated: true`):** `versions['generation-v']['black-white'].animated` (`front_default`, `front_shiny`) y `other.showdown` (`front_default`, `front_shiny`, `back_default`, `back_shiny`).
4. **Grupo 3 — Eras históricas restantes Gen I → Gen VII (`category: 'classic'`):** 1 sprite nítido por edición (`front_transparent ?? front_default`) recorriendo `Red / Blue`, `Yellow`, `Gold`, `Silver`, `Crystal`, `Ruby / Sapphire`, `Emerald`, `FireRed / LeafGreen`, `Diamond / Pearl`, `Platinum`, `HeartGold / SoulSilver`, `Black / White`, `X / Y`, `OR / AS` y `US / UM` (excluyendo explícitamente `icons` y `gray`).
5. **Grupo 4 — Renders modernos y Artwork oficial:** `other.home` (`front_default`, `front_shiny`, `category: 'home'`) y `other['official-artwork']` (`front_default`, `front_shiny`, `category: 'officialArtwork'`).
6. **Invariante no vacía:** Siempre `sprites.length >= 1` (respaldo final `getOfficialArtworkUrl(detailDto.id, false)`).

**Modelo de dominio composicional (`pokemonDetail.types.ts`) — sin inflar diccionarios:**
```typescript
export type PokemonSpriteCategory =
  | 'classic'
  | 'default'
  | 'animated'
  | 'home'
  | 'officialArtwork';

export type PokemonSpriteVariant =
  | 'front'
  | 'back'
  | 'shiny'
  | 'shinyBack'
  | 'female'
  | 'femaleBack'
  | 'shinyFemale'
  | 'shinyFemaleBack';

export interface PokemonSpriteItem {
  readonly id: string;
  readonly url: string;
  readonly category: PokemonSpriteCategory;
  readonly variant: PokemonSpriteVariant;
  readonly generationNumber?: number;
  readonly gameTag?: string;
  readonly isAnimated: boolean;
}
```

### 3.3 Motor de Gesto Circular Sin Parpadeo y Gestión de Caché (`03-ui`)

```mermaid
flowchart TD
    Modal["PokemonQuickPreviewModal (03-ui)<br/>Modal -> GestureHandlerRootView (Android fix)<br/>Backdrop Pressable hermano + PokemonQuickPreviewCard"]
    Card["PokemonQuickPreviewCard (≤ 160 LOC)<br/>Header (Cry + Close) · PokemonSpriteCarousel · Types · About · Metrics · CTA"]
    Carousel["PokemonSpriteCarousel (privado ≤ 170 LOC)<br/>O(1): 1 slot si total=1 · 3 slots (prev/active/next) si total>=2<br/>Gesture.Pan() UI-thread + Reanimated translateX + useLayoutEffect reset"]
    Perf["Optimizaciones de Memoria y Red<br/>Image.prefetch solo vecinos [prev, next] ('memory-disk')<br/>expo-image autoplay={isCenter} (0 CPU en GIFs vecinos)<br/>triggerLightImpact() al confirmar paso · reset a index 0 al cambiar Pokémon"]

    Modal --> Card --> Carousel --> Perf
```

**Invariantes técnicos de `PokemonSpriteCarousel`:**
1. **Zona táctil cómoda:** El `GestureDetector` envuelve la franja horizontal completa de `spriteSection` (con `<` / `>` flanqueando el medallón circular) usando `Gesture.Pan().activeOffsetX([-12, 12]).failOffsetY([-20, 20])` para responder con precisión a gestos horizontales sin capturar toques en Cry/Close/CTA ni en el backdrop exterior.
2. **Transición sin flash de 1 frame:** Al superar el umbral de arrastre (`36 px`) o velocidad (`450 px/s`), `translateX` anima con `withTiming(-direction * STAGE_STEP, { duration: 180 })` bloqueado por `isTransitioning = useSharedValue(true)`. Al terminar, `runOnJS(commitStep)(direction)` actualiza `activeIndex` de forma circular y **`useLayoutEffect([activeIndex])`** reinicia síncronamente `translateX.value = 0` e `isTransitioning.value = false` antes del repintado nativo — **0 frames de parpadeo**.
3. **Prefetch acotado a vecinos (`O(1)` red/RAM):** En cada cambio de `activeIndex` (cuando `total > 1`), se pre-carga únicamente `[sprites[prevIndex].url, sprites[nextIndex].url]` con `Image.prefetch(urls, 'memory-disk').catch(() => undefined)` — **nunca** los 20+ sprites de golpe.
4. **Control de GIFs:** Cada `<Image>` pasa `autoplay={isCenter}` y `cachePolicy="memory-disk"`, manteniendo pausado cualquier GIF vecino fuera del centro.
5. **Degradación limpia con 1 sprite:** Cuando `sprites.length <= 1`, no se monta `Gesture.Pan()`, ni flechas `<`/`>`, ni puntos ni contador; se muestra el medallón limpio con su etiqueta localizada.
6. **Reset determinista:** Al cambiar `pokemonId` (o reabrir el modal con otro Pokémon), `activeIndex` se restablece a `0` (debut clásico) y `translateX.value = 0`.
7. **Indicador de posición limpio y escalable:** Debajo del medallón se muestra:
   - Etiqueta localizada del sprite (`formatSpriteLabel(activeSprite, t)`, ej. `"Generación I · Red / Blue"`, `"Estándar · Shiny"`, `"Animado · Showdown"`, `"Pokémon HOME · Shiny"`).
   - Fila compacta con **windowed dots** (máximo **5 puntos** centrados alrededor del índice activo vía `getVisibleDotIndices(activeIndex, total, 5)`, con punto activo en `accentColor`) + píldora de contador **`1 / 18`** (`t('quickPreview.sprites.counter', { current, total })`).

---

## 4. Tickets Atómicos Priorizados — Ciclo 9 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B9-DATA-01<br/>(02-data — PokemonSpritesDto, PokemonSpriteItem, extractPokemonSprites, detail-v5)"]
    P1["B9-PLAT-01<br/>(04-platform — 16 llaves quickPreview.sprites.* en los 10 diccionarios -> 219/219)"]
    U1["B9-UI-01<br/>(03-ui — GestureHandlerRootView en Modal + PokemonSpriteCarousel O(1) + Card)"]
    Q1["B9-QA-01<br/>(05-qa — Gate Track 1 + Paridad 10 langs + Perf/Memory + Live PokéAPI)"]

    D1 --> U1
    P1 --> U1
    U1 --> Q1
```

*(Nota: `B9-DATA-01` y `B9-PLAT-01` no comparten archivos ni dependen entre sí; pueden ejecutarse en **paralelo**.)*

---

### `B9-DATA-01` — [P0] DTO completo de sprites, modelo `PokemonSpriteItem`, extractor deduplicado y caché `detail-v5`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B9-PLAT-01`)
- **Archivos a modificar:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts`
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts`
  - `src/features/pokemon-detail/types/index.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`
  - `src/features/pokemon-detail/services/index.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
- **Especificación técnica:**
  1. En `pokemonDetail.dto.ts`:
     - Ampliar `PokemonSpritesDto` con campos opcionales anulables: `back_default`, `front_shiny`, `back_shiny`, `front_female`, `back_female`, `front_shiny_female`, `back_shiny_female`; `other.home` (`front_default`, `front_shiny`, `front_female`, `front_shiny_female`); `other.showdown` (`front_default`, `back_default`, `front_shiny`, `back_shiny`, `front_female`, `back_female`, `front_shiny_female`, `back_shiny_female`); y en `versions['generation-v']['black-white']` añadir `animated?: { front_default?: string | null; front_shiny?: string | null }`.
  2. En `pokemonDetail.types.ts` y `types/index.ts`:
     - Definir y exportar `PokemonSpriteCategory`, `PokemonSpriteVariant` y `PokemonSpriteItem`.
     - Añadir `sprites: PokemonSpriteItem[]` a `PokemonDetail` conservando `classicSpriteUrl: string`.
  3. En `pokemonDetail.adapter.ts` y `services/index.ts`:
     - Implementar y exportar **`extractPokemonSprites(detailDto: PokemonDetailDto): PokemonSpriteItem[]`** siguiendo estrictamente el orden de la Sección 3.2:
       - Índice `0` = sprite clásico de debut (exacta paridad con `resolveClassicSpriteUrl`).
       - Deduplicación estricta por URL recortada (`Set<string>`), ignorando cadenas vacías/`null`, `icons` y SVGs `dream_world`.
       - Invariante garantizada `sprites.length >= 1` (respaldo final `getOfficialArtworkUrl(detailDto.id, false)`).
     - Mantener `resolveClassicSpriteUrl(detailDto)` 100% retrocompatible.
     - Poblar `sprites` y `classicSpriteUrl: sprites[0].url` en `apiToPokemonDetail(...)`.
  4. En `usePokemonDetail.ts`:
     - Elevar `DETAIL_QUERY_CACHE_SEGMENT` de `'detail-v4'` a **`'detail-v5'`**.
- **Criterios de aceptación:**
  - `0` peticiones HTTP nuevas, `0` imports de `react-native` o `expo-*`, `0` `any`.
  - `npx tsc --noEmit` con 0 errores, barrels `.ts` puros y 100% comentarios bilingües EN/ES.

---

### `B9-PLAT-01` — [P0] Etiquetas localizadas de la galería de sprites con paridad estricta en los 10 idiomas (`219/219`)
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B9-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/en.json`
  - `src/shared/i18n/locales/es.json`
  - `src/shared/i18n/locales/pt.json`
  - `src/shared/i18n/locales/fr.json`
  - `src/shared/i18n/locales/de.json`
  - `src/shared/i18n/locales/it.json`
  - `src/shared/i18n/locales/ja.json`
  - `src/shared/i18n/locales/ko.json`
  - `src/shared/i18n/locales/zh-Hans.json`
  - `src/shared/i18n/locales/zh-Hant.json`
- **Especificación técnica:**
  - Añadir exactamente **16 llaves hoja** bajo `quickPreview.sprites` en los **10 archivos JSON** (elevando el total de `203` a **`219` llaves hoja** por diccionario), con traducción genuina y natural en cada idioma y placeholders idénticos:
    - `quickPreview.sprites.counter`: `"{{current}} / {{total}}"`
    - `quickPreview.sprites.swipeHint`
    - `quickPreview.sprites.previous`
    - `quickPreview.sprites.next`
    - `quickPreview.sprites.categories.{default, animated, home, officialArtwork}`
    - `quickPreview.sprites.variants.{front, back, shiny, shinyBack, female, femaleBack, shinyFemale, shinyFemaleBack}`
- **Criterios de aceptación:**
  - **219 / 219** llaves hoja idénticas en los **10 diccionarios JSON** (`0` faltantes/sobrantes, `0` vacías, `0` discrepancias en `{{current}}`/`{{total}}`).
  - `npx tsc --noEmit` (0 errores vía `TranslationDictionary`), `npx expo-doctor` (18/18 checks) y **0 dependencias npm nuevas**.

---

### `B9-UI-01` — [P0] Carrusel circular `O(1)` con Reanimated/GestureHandler en la Quick Preview Card
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B9-DATA-01`, `B9-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/features/pokemon-detail/components/spriteCarouselMath.ts` *(nuevo, privado, ≤ 70 LOC — matemáticas puras de índice circular y ventana de puntos)*
  - `src/features/pokemon-detail/components/formatSpriteLabel.ts` *(nuevo, privado, ≤ 75 LOC — formateo localizado de `PokemonSpriteItem` con `t(...)`)*
  - `src/features/pokemon-detail/components/PokemonSpriteCarousel.styles.ts` *(nuevo, privado, ≤ 130 LOC — 100% tokens `@/shared/theme`)*
  - `src/features/pokemon-detail/components/PokemonSpriteCarousel.tsx` *(nuevo, privado, ≤ 170 LOC — pista `O(1)` de 3 slots, `Gesture.Pan()`, prefetch vecinos, GIF `autoplay={isCenter}`, flechas `<`/`>`, contador y windowed dots)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewModal.tsx` *(envolver raíz interna en `<GestureHandlerRootView style={styles.modalRoot}>` para gestos nativos en Android `<Modal>`)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewCard.tsx` *(reemplazar sprite estático por `<PokemonSpriteCarousel>`, reduciendo a ≤ 160 LOC)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewCard.styles.ts` *(eliminar estilos movidos a `PokemonSpriteCarousel.styles.ts`, ≤ 150 LOC)*
  - `src/features/pokemon-detail/index.ts` *(confirmar que `PokemonSpriteCarousel` y utilidades privadas NO se exponen; los tipos de dominio se re-exportan vía `./types`)*
- **Especificación técnica:**
  1. **`spriteCarouselMath.ts` (puro y testeable en Node):**
     - `getCircularSpriteIndex(currentIndex: number, step: number, total: number): number` — envuelve en bucle seguro para cualquier entero positivo/negativo; devuelve `0` si `total <= 1`.
     - `getVisibleDotIndices(activeIndex: number, total: number, maxDots?: number): readonly number[]` — devuelve hasta `maxDots` (`5`) índices consecutivos centrados (con ventana acotada `[0..total-1]`) para evitar desbordamiento visual en Pokémon con 15–28 sprites.
  2. **`formatSpriteLabel.ts` (puro):**
     - Para `category === 'classic'` con `generationNumber` y `gameTag`: combina `t('pokedex.generations.' + generationNumber + '.name')` + `gameTag` (ej. `"Generación I · Red / Blue"`).
     - Para `default` / `animated` / `home` / `officialArtwork`: combina etiqueta de categoría (más `gameTag` si aplica, ej. `Showdown`) con etiqueta de variante localizada (`quickPreview.sprites.variants.*`), omitiendo sufijo redundante `Front` cuando el contexto ya es obvio (ej. `"Official Artwork"` vs `"Official Artwork · Shiny"`).
  3. **`PokemonSpriteCarousel.tsx`:**
     - Si `sprites.length <= 1`: renderiza únicamente el medallón con 1 `<Image>` (`cachePolicy="memory-disk"`, `recyclingKey`), su etiqueta localizada y **cero gestos/flechas/puntos/contador**.
     - Si `sprites.length >= 2`:
       - Monta pista horizontal `O(1)` de **3 slots** (`prev`, `active`, `next`) dentro de un `View` recortado (`overflow: 'hidden'`).
       - `Gesture.Pan().activeOffsetX([-12, 12]).failOffsetY([-20, 20])` controlando `translateX` en *UI thread*, transición `withTiming(..., { duration: 180 })` + candado `isTransitioning`, `runOnJS(commitStep)` con `triggerLightImpact()` y reinicio sin parpadeo en `useLayoutEffect([activeIndex])`.
       - Prefetch exclusivo de `[sprites[prevIndex].url, sprites[nextIndex].url]` vía `Image.prefetch(urls, 'memory-disk').catch(() => undefined)`.
       - `autoplay={isCenter}` en cada `<Image>` para pausar GIFs fuera del centro.
       - Flechas accesibles `<` / `>` flanqueando el medallón (`accessibilityRole="button"`, `accessibilityLabel={t('quickPreview.sprites.previous' / 'next')}`, `hitSlop={metrics.hitSlop}`) ejecutando la misma transición circular.
       - Reset automático de `activeIndex` a `0` al cambiar `pokemonId` (o lista de sprites de otro Pokémon).
       - Etiqueta localizada del sprite actual + fila de *windowed dots* (máx. 5) + píldora `{{current}} / {{total}}`.
  4. **`PokemonQuickPreviewModal.tsx`:**
     - Reemplazar `<View style={styles.modalRoot}>` por `<GestureHandlerRootView style={styles.modalRoot}>` (importado de `react-native-gesture-handler`), manteniendo el `<Pressable style={styles.backdrop} />` como hermano externo detrás de la card.
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**.
  - `0` colores hardcodeados, `0` `any`, `0` textos JSX visibles hardcodeados, `0` llamadas a API/TanStack Query desde UI, `expo-image` exclusivo, `0` imports desde `services/`.
  - `PokemonSpriteCarousel`, `.styles.ts`, `spriteCarouselMath.ts` y `formatSpriteLabel.ts` permanecen estrictamente privados.
  - `npx tsc --noEmit` limpio y 100% comentarios bilingües EN/ES.

---

### `B9-QA-01` — [P0] Gate QA del Ciclo 9 — Galería Circular de Sprites y Rendimiento
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B9-UI-01` (`B9-DATA-01`, `B9-PLAT-01`, `B9-UI-01` integrados)
- **Entregable:** `docs/audit/13_CYCLE9_SPRITE_GALLERY_QA.md`
- **Protocolo de verificación obligatorio:**
  1. **Salud estática y Expo SDK 54:**
     - `npx tsc --noEmit` → **0 errores**.
     - `npx expo-doctor --verbose` → **18/18 checks** y `git diff` confirmando **0 dependencias npm nuevas** (`0` cambios en `package.json`/`package-lock.json`/`app.json`).
     - Auditoría AST/estática global: `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados, `0` imports RN/Expo en `02-data`, `0` deep imports, **36/36 barrels `.ts` puros** (`PokemonSpriteCarousel` privado), todos los UI nuevos/modificados ≤ **180 LOC** y **100% comentarios bilingües EN/ES**.
  2. **Paridad estricta de 10 diccionarios (`219/219`):**
     - Script confirmando **219 / 219** llaves hoja en los 10 JSON (`en`, `es`, `pt`, `fr`, `de`, `it`, `ja`, `ko`, `zh-Hans`, `zh-Hant`), `0` faltantes/sobrantes, `0` vacías, `0` discrepancias en `{{current}}`/`{{total}}` y traducciones genuinas.
  3. **Suite ejecutable en Node + Smoke Test Real PokéAPI:**
     - `extractPokemonSprites`:
       - Deduplicación estricta de URLs repetidas, exclusión de `icons`/`dream_world`/`gray`, invariante `sprites.length >= 1` cuando todos los campos son `null`, y paridad exacta de `sprites[0].url === resolveClassicSpriteUrl(dto)`.
       - Smoke test real contra `GET /pokemon/25` (Pikachu — Gen I con múltiples eras, hembra, shiny, GIFs animados, HOME y Official Artwork), `GET /pokemon/906` (Sprigatito — Gen IX sin sprites Gen I–VII) y `GET /pokemon/10034` (Mega Charizard X — forma alterna).
     - `getCircularSpriteIndex`: wrap `last + 1 → 0`, `0 - 1 → last`, pasos múltiples negativos/positivos y `total <= 1 → 0`.
     - `getVisibleDotIndices`: listas de tamaño `1`, `2`, `5`, `20` (nunca excede `maxDots = 5` y siempre incluye `activeIndex`).
     - `formatSpriteLabel`: verifica composición localizada para todas las categorías (`classic`, `default`, `animated`, `home`, `officialArtwork`) y variantes.
  4. **Auditoría de Rendimiento y Memoria (Estática + Estructural):**
     - Confirmar `<GestureHandlerRootView>` envolviendo el contenido de `<Modal>` en `PokemonQuickPreviewModal.tsx`.
     - Confirmar máximo `3` nodos `<Image>` montados (`O(1)`), `autoplay={isCenter}` en GIFs, `cachePolicy="memory-disk"`, prefetch acotado exclusivamente a `[prevIndex, nextIndex]` (nunca loop sobre toda la lista), y `useLayoutEffect` limpiando `translateX` sin flash.
  5. **Matriz de validación manual en emulador Android / iOS:**
     - **Pokémon con muchos sprites (ej. Pikachu `#025` / Charizard `#006`):** Long press abre en sprite clásico de debut (`1 / N`); swipe izquierda recorre sprites con fluidez y al pasar del último vuelve al `1 / N`; swipe derecha desde `1 / N` salta al `N / N`; flechas `<`/`>` avanzan/retroceden con háptica ligera; GIFs animados se reproducen suaves sin tirones.
     - **Pokémon con pocos o 1 sprite (ej. Gen IX / forma alterna):** Degradación limpia (sin flechas/puntos/gesto cuando `total === 1`).
     - **Sin interferencia en el modal:** Tocar scrim exterior cierra, botón `X` y Back Android cierran, botón de volumen reproduce el Cry limpiamente, botón *Ver detalle completo* navega sin pérdida de caché, y abrir otro Pokémon reinicia siempre el índice en `1 / N`.
     - **Multi-idioma (ej. `es`, `en`, `ja`, `zh-Hans`):** Etiquetas de sprites y contador se muestran correctamente localizados sin truncamiento roto.

---

## 5. Criterios de Cierre del Ciclo 9

El Ciclo 9 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. `B9-DATA-01`, `B9-PLAT-01` y `B9-UI-01` estén integrados en `main`.
2. El Gate QA `B9-QA-01` (`docs/audit/13_CYCLE9_SPRITE_GALLERY_QA.md`) emita dictamen **APROBADO** con paridad **219/219 × 10 idiomas**, auditoría de rendimiento `O(1)` en verde y smoke tests reales de PokéAPI aprobados.
3. El usuario confirme la validación manual en emulador Android/iOS (swipe circular continuo sin parpadeo, degradación limpia con 1 sprite, etiquetas claras, rendimiento fluido y cero regresiones en Cry/cierre/detalle).
