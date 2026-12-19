# 10 — Blueprint del Ciclo 10: Galería de Sprites con Swipe Circular Infinito en el Hero de Detalle (`B10-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 completado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 10:** Prefijo único **`B10-`** (`B10-DATA-XX`, `B10-PLAT-XX`, `B10-UI-XX`, `B10-QA-XX`)

---

## 1. Objetivo del Ciclo 10

Transformar el hero visual de la **pantalla de Detalle del Pokémon** (`pokemon-detail`) en una **galería interactiva de sprites con gesto *swipe* circular infinito**, maximizando la reutilización del motor `O(1)` y caché `detail-v5` certificados en el Ciclo 9 (**0 peticiones HTTP extra**, **0 dependencias npm nuevas**) y preservando intacta la experiencia parallax de la hoja inferior:

1. **Sprite inicial animado por defecto:** Al abrir el detalle, el primer sprite visible es el **sprite animado** (`Showdown` → `Gen V animado` → respaldo limpio a `Official Artwork` / `HOME` / `Standard` si no existe animado).
2. **Modo Normal vs Modo Shiny sincronizado y libre de duplicados:** El botón Shiny superior alterna entre dos colecciones disjuntas y ordenadas:
   - **Normal (`isShiny === false`):** Solo sprites normales, abriendo en el **animado normal** (`slot 0`).
   - **Shiny (`isShiny === true`):** Al activarse salta de inmediato al **animado shiny** (`slot 0`, o mejor respaldo shiny) y permite recorrer exclusivamente los sprites shiny disponibles.
3. **Navegación exclusiva por gesto horizontal infinito (sin flechas):** Cambio únicamente mediante *swipe* horizontal izquierda/derecha en bucle continuo (`último → primero`, `primero → último`), **sin botones de flechas** y degradación limpia sin gesto ni contador cuando `total <= 1`.
4. **Estética limpia y minimalista (sin nombre del sprite):** **No se muestra el nombre ni la categoría del sprite** en pantalla; únicamente un **contador discreto** localizado en los **10 idiomas** (ej. `1 de 10` / `1 of 10`).
5. **Convivencia impecable con parallax/hoja inferior y eficiencia energética:** Sin conflictos con el arrastre vertical de los 3 estados de la hoja (subida, reposo, bajada con zoom `1.5x`), sin conflictos con el scroll/swipe de `About`/`Stats`/`Moves`, eliminando además el doble montaje de imágenes en `ghostHeader` y pausando automáticamente la decodificación de GIFs cuando la hoja cubre el hero o la pantalla pierde foco.

### Índice de Tracks del Ciclo 10

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Galería de sprites en hero de Detalle (inicio animado, partición Normal/Shiny, swipe circular sin flechas, contador discreto 10 idiomas, convivencia parallax y pausa automática de GIFs) | **P0** | `B10-DATA-01`, `B10-PLAT-01`, `B10-UI-01`, `B10-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md](../audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md)) |

---

## 2. Auditoría Previa en Solo Lectura (Diagnóstico Exacto) — ✅ TRACK 1 COMPLETADO

> **Cierre de Track 1 y Ciclo 10 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B10-DATA-01` (`140e87b`), `B10-PLAT-01` (`f8eb32e`) y `B10-UI-01` (`fae2e8f` + fix Android `1ea1dfa` manteniendo `ghostHeader` en `opacity: 1` para RNGH Android con `opacity: 0` aislado en `ghostHeaderControls`, `collapsable={false}` y umbrales `activeOffsetX = 8` / `failOffsetY = 14`) fueron integrados, aprobados por el Gate QA `B10-QA-01` en [14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md](../audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks con 0 dependencias npm nuevas desde `blueprint-09-complete`, paridad estricta **221/221 llaves en los 10 idiomas** con 2/2 llaves nuevas consumidas, 0 textos JSX hardcodeados vía AST en 55 `.tsx`, `0` `<Image>` duplicadas en `ghostHeader`, máx. 3 `<Image>`, pausa automática de GIFs, suite Node + smoke test real PokéAPI `#25`/`#906`/`#10034` PASS, 36/36 barrels `.ts` puros, todos los UI ≤ 159 LOC y 100% comentarios EN/ES) y **validados manualmente en emulador Android** (4/4 casos confirmados: hero animado con swipe circular infinito sin flechas ni nombres, botón Shiny sincronizado, convivencia fluida con los 3 estados parallax/zoom `1.5x` y cero regresiones en Quick Preview).

Se auditaron `PokemonDetailContainer.tsx`, `PokemonDetailView.tsx`, `PokemonDetailView.styles.ts`, `usePokemonDetailParallax.ts`, `PokemonHeader.tsx`, `PokemonHeader.styles.ts`, `PokemonSpriteCarousel.tsx`, `useSpriteCarouselMotion.ts`, `spriteCarouselMath.ts`, `pokemonDetail.adapter.ts`, `usePokemonDetail.ts` y `src/shared/i18n/locales/en.json`:

1. **Arquitectura de doble capa (`headerLayer` + `ghostHeader`) y hallazgo crítico de rendimiento (`PokemonDetailView.tsx:95-122`):**
   - `headerLayer` (`zIndex: 0`) pinta el hero visible **detrás** del `Animated.ScrollView` (`zIndex: 100`) y no recibe toques.
   - `ghostHeader` (`opacity: 0`, dentro del `Animated.ScrollView`, desplazado con `translateY: scrollY`) actúa como capa táctil para los botones `Back`, `Shiny` y `Favorito` — pero actualmente monta un **segundo `<PokemonHeader />` completo con `<AnimatedExpoImage>` invisible**, duplicando el costo de imagen.
   - **Implicación directa:**
     - Si el carrusel de sprites se montara ingenuamente dentro de `PokemonHeader`, `ghostHeader` duplicaría los 3 `<Image>` y sus decoders GIF en `opacity: 0`, **y** `headerLayer` nunca recibiría el gesto swipe.
     - **Solución arquitectónica:** Separar limpiamente **presentación visual** (en `headerLayer`, única instancia de `<PokemonDetailHeroGallery>` con `pointerEvents="none"`) de **captura táctil** (en `ghostHeader` con `showHeroMedia={false}`: solo botones superiores + una zona táctil transparente `GestureDetector` que controla el **mismo `SharedValue` `translateX`** en *UI thread*). Resultado: **0 imágenes duplicadas** y respuesta táctil nativa en el mismo fotograma.
2. **Datos de sprites ya disponibles en `detail-v5` (`pokemonDetail.adapter.ts:541-740`):**
   - `PokemonDetail.sprites` (cacheado en `detail-v5`) ya extrae y deduplica por URL exacta los sprites animados (`animated-showdown-front`, `animated-gen5-front`, `animated-showdown-back`, `animated-showdown-shiny`, `animated-gen5-shiny`, `animated-showdown-shiny-back`), `official-artwork` (normal/shiny), `home` (normal/shiny/hembra), `default` (normal/back/shiny/hembra) y eras clásicas `Gen I–VII`.
   - Verificado en el smoke test real del Ciclo 9 (`docs/audit/13_CYCLE9_SPRITE_GALLERY_QA.md`): Pikachu `#25` dispone de **24 sprites normales + 10 shiny**; Sprigatito `#906` dispone de **8 normales + 7 shiny**; Mega Charizard X `#10034` dispone de **10 normales + 7 shiny**.
   - **0 peticiones HTTP adicionales** y **0 necesidad de invalidar la caché `detail-v5`**: basta derivar las dos colecciones ordenadas mediante un selector puro `selectDetailHeroSprites(...)` memoizado dentro de `usePokemonDetail` (protegiendo Quick Preview de cualquier regresión).
3. **Reutilización directa de los motores del Ciclo 9:**
   - `spriteCarouselMath.ts` (`getCircularSpriteIndex`) es 100% puro y reutilizable sin cambios.
   - `useSpriteCarouselMotion.ts` (162 LOC) ya incluye `Gesture.Pan()` memoizado, `cancelAnimation`, chequeo `if (finished)`, recuperación `onFinalize`, candado compartido `isTransitioning` y reinicio sin parpadeo en `useLayoutEffect`. Solo necesita aceptar parámetros opcionales `stageStep`, `resetKey` y `failOffsetY` (100% retrocompatible con `PokemonSpriteCarousel`).
   - `triggerLightImpact()` ya existe en `@/shared/platform` y `useIsFocused()` ya está disponible en `@react-navigation/native ^7.1.8` (**0 dependencias npm nuevas**).
4. **Proporción visual en zoom `1.5x` (`PokemonHeader.styles.ts:9-10`, `usePokemonDetailParallax.ts:16-18`):**
   - El hero actual usa `HERO_IMAGE_SIZE = 250` escalado hasta `1.5x` (`375 px`) y `translateY: +50` al bajar la hoja.
   - Los sprites pixel/GIF (`48–110 px` nativos) necesitan un encuadre interno más contenido (`HERO_SPRITE_SIZE = 184 px`) frente a ilustraciones HD `officialArtwork`/`home` (`HERO_ARTWORK_SIZE = 232 px`) para mantenerse nítidos y bien proporcionados tanto en reposo (`1.0x`) como expandidos (`1.5x`).
5. **Interacciones existentes confirmadas (`PokemonDetailContainer.tsx` / `PokemonHeader.tsx`):**
   - Detalle cuenta con los botones superiores **Back**, **Shiny** y **Favorito** (Cry reside en Quick Preview) y navega entre evoluciones mediante `router.push('/pokemon/[id]')`.

---

## 3. Decisiones Técnicas y Diseño Arquitectónico

### 3.1 Partición y Prioridad de Colecciones Normal vs Shiny (`selectDetailHeroSprites` en `02-data`)

El selector puro `selectDetailHeroSprites(sprites, isShiny, fallbackArtworkUrl, fallbackShinyArtworkUrl)` particiona `detail.sprites` en dos colecciones estrictamente disjuntas (`isShinySpriteVariant`: `'shiny' | 'shinyBack' | 'shinyFemale' | 'shinyFemaleBack'`):

| Prioridad | Modo Normal (`isShiny === false`) | Modo Shiny (`isShiny === true`) |
|:---:|---|---|
| **0 (Inicial)** | `animated-showdown-front` → `animated-gen5-front` *(primer animado disponible)* | `animated-showdown-shiny` → `animated-gen5-shiny` *(primer animado shiny disponible)* |
| **1** | Resto de animados normales (`animated-gen5-front`, `animated-showdown-back`) | Resto de animados shiny (`animated-gen5-shiny`, `animated-showdown-shiny-back`) |
| **2** | Splash / HD normales (`official-artwork-front`, `home-front`, `home-female`) | Splash / HD shiny (`official-artwork-shiny`, `home-shiny`, `home-shiny-female`) |
| **3** | Pixel estándar normales (`default-front`, `default-back`, `default-female`, `default-female-back`) | Pixel estándar shiny (`default-shiny`, `default-shiny-back`, `default-shiny-female`, `default-shiny-female-back`) |
| **4** | Eras históricas `classic-*` (`Gen I → Gen VII` en orden cronológico) | *(N/A — si no existen sprites shiny en PokéAPI, respaldo garantizado a `shinyArtworkUrl ?? artworkUrl`)* |

- **Invariante garantizada:** Si la colección filtrada queda vacía (ej. forma sin variantes shiny ni animados), construye un único ítem de respaldo con `shinyArtworkUrl` (en shiny) o `artworkUrl` (en normal) para que siempre exista al menos `1` sprite válido (y degrade limpiamente sin gesto ni contador).
- **Comportamiento al alternar el botón Shiny:** Cambiar `isShiny` cambia inmediatamente a la colección correspondiente y **restablece `activeIndex = 0`** (mostrando al instante el **sprite animado shiny** al activar Shiny, y el **sprite animado normal** al desactivarlo). Cero mezcla confusa, cero duplicados.

### 3.2 Convivencia de Gestos, Cero Duplicación de Imágenes y Pausa de GIFs (`03-ui`)

```mermaid
flowchart TD
    Hook["useDetailHeroGallery (privado ≤ 100 LOC en PokemonDetailView)<br/>Gestiona activeIndex · reset en pokemonId/isShiny · prefetch [prev, next]<br/>Reutiliza useSpriteCarouselMotion(stageStep, resetKey, failOffsetY=12)"]
    HeaderLayer["headerLayer (zIndex: 0 · pointerEvents='none')<br/>PokemonHeader(showHeroMedia=true) -> PokemonDetailHeroGallery<br/>ÚNICA instancia O(1) máx. 3 <Image> · Sin flechas · Sin nombre de sprite<br/>Contador discreto ('1 de 10') con translateY suave sin zoom de fuente"]
    Scroll["Animated.ScrollView (zIndex: 100 · snapToOffsets [0, resting, collapsed])"]
    Ghost["ghostHeader (opacity: 0 · translateY: scrollY)<br/>PokemonHeader(showHeroMedia=false): Back · Shiny · Favorito<br/>+ Zona táctil transparente GestureDetector(panGesture) debajo del título<br/>0 <Image> montadas en ghostHeader"]
    Sheet["sheetSurface (cubre ghostHeader al subir la hoja)<br/>PokemonDetailTabs (pan propio en pestañas) + About/Stats/Moves"]
    Parallax["usePokemonDetailParallax<br/>Expone isHeroVisible (cruce único de umbral) + animatedImageStyle + animatedCounterStyle<br/>autoplay = isCenter && isHeroVisible && isScreenFocused"]

    Hook --> HeaderLayer
    Hook --> Ghost
    Parallax --> HeaderLayer
    Parallax --> Scroll
    Scroll --> Ghost
    Scroll --> Sheet
```

**Invariantes clave de convivencia y rendimiento:**
1. **Arbitraje horizontal vs vertical (`useSpriteCarouselMotion`):** En el hero de Detalle se configura `activeOffsetX([-14, 14])` y **`failOffsetY([-12, 12])`**. Cualquier intento de subir o bajar la hoja inferior supera `12 px` verticales de inmediato, falla el `Pan` horizontal y entrega el control al `Animated.ScrollView` nativo sin tirones ni bloqueos.
2. **Aislamiento de controles superiores y pestañas:** La zona táctil `GestureDetector` dentro de `ghostHeader` comienza **debajo** de `topNav` + `headerContent` (posicionada exactamente sobre la región del hero), por lo que los botones **Back**, **Shiny** y **Favorito** conservan el 100% de su área táctil sin interferencia. Al subir la hoja, `sheetSurface` (posterior en el árbol DOM) cubre `ghostHeader` y aísla por completo el scroll y swipe de `About`/`Stats`/`Moves`.
3. **Rendimiento `O(1)` y pausa automática de GIFs:**
   - **Máximo `3` nodos `<Image>`** en toda la pantalla de Detalle (`prev`, `active`, `next`) cuando `total >= 2`, y `1` solo `<Image>` cuando `total <= 1` (`0` `<Image>` en `ghostHeader`).
   - **Prefetch acotado a 2 vecinos:** `Image.prefetch([prevUrl, nextUrl], 'memory-disk').catch(() => undefined)` (nunca la lista entera).
   - **Pausa de CPU/GIFs fuera de vista:** `autoplay={isCenter && isHeroVisible && isScreenFocused}`, combinando el cruce de umbral `isHeroVisible` en `usePokemonDetailParallax` (sin re-renders por frame) con `useIsFocused()` de `@react-navigation/native`.
4. **Encuadre nítido en reposo (`1.0x`) y expandido (`1.5x`):**
   - `animatedImageStyle` (`scale: 1 → 1.5`, `translateY: 0 → 50`) envuelve el contenedor recortado de la pista `3`-slots (`width: HERO_STAGE_STEP`) para que al agrandar el sprite jamás se recorte contra los bordes y los slots vecinos permanezcan ocultos.
   - `HERO_ARTWORK_SIZE = 232` para `officialArtwork`/`home` vs `HERO_SPRITE_SIZE = 184` para `animated`/`default`/`classic` (evita sobre-escalado pixelado al hacer zoom `1.5x`).
   - El **contador discreto** (`pokemonDetail.hero.spriteCounter`, `typography.micro`, fondo `colors.overlaySubtle`, texto `colors.textInverse`) recibe `animatedCounterStyle` (solo `translateY`, `scale: 1`) manteniéndose nítido y justo debajo del sprite en ambos estados.

---

## 4. Tickets Atómicos Priorizados — Ciclo 10 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    D1["B10-DATA-01<br/>(02-data — selectDetailHeroSprites + normalHeroSprites/shinyHeroSprites en usePokemonDetail)"]
    P1["B10-PLAT-01<br/>(04-platform — 2 llaves pokemonDetail.hero.* en los 10 diccionarios -> 221/221)"]
    U1["B10-UI-01<br/>(03-ui — Parametrizar motion + Parallax isHeroVisible + HeroGallery O(1) + ghostHeader sin duplicar)"]
    Q1["B10-QA-01<br/>(05-qa — Gate Track 1 + Paridad 10 langs + Perf/GIFs + Live PokéAPI)"]

    D1 --> U1
    P1 --> U1
    U1 --> Q1
```

*(Nota: `B10-DATA-01` y `B10-PLAT-01` no comparten archivos ni dependen entre sí; pueden ejecutarse en **paralelo**.)*

---

### `B10-DATA-01` — [P0] Selector puro Normal/Shiny con prioridad animada y exposición en `usePokemonDetail`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B10-PLAT-01`)
- **Archivos a modificar:**
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`
  - `src/features/pokemon-detail/services/index.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
- **Especificación técnica:**
  1. En `pokemonDetail.adapter.ts` y `services/index.ts`:
     - Exportar `isShinySpriteVariant(variant: PokemonSpriteVariant): boolean` (`'shiny' | 'shinyBack' | 'shinyFemale' | 'shinyFemaleBack'`).
     - Exportar **`selectDetailHeroSprites(sprites: readonly PokemonSpriteItem[], isShiny: boolean, fallbackArtworkUrl?: string, fallbackShinyArtworkUrl?: string): PokemonSpriteItem[]`** implementando exactamente la tabla de prioridad de la Sección 3.1:
       - Filtra estrictamente por `isShinySpriteVariant(item.variant) === isShiny` (0 mezcla entre modos, 0 duplicados por URL).
       - Ordena con prioridad determinista: `animated` front (`showdown` antes de `gen5`) → otros `animated` → `officialArtwork` → `home` → `default` → `classic` (en modo Normal).
       - Si la colección filtrada queda vacía, devuelve respaldo de 1 ítem usando `fallbackShinyArtworkUrl || fallbackArtworkUrl` (en Shiny) o `fallbackArtworkUrl` (en Normal) cuando exista URL válida.
     - Mantener `extractPokemonSprites` y `resolveClassicSpriteUrl` **100% intactos** (cero regresiones en Quick Preview).
  2. En `usePokemonDetail.ts`:
     - Añadir `normalHeroSprites: readonly PokemonSpriteItem[]` y `shinyHeroSprites: readonly PokemonSpriteItem[]` a `UsePokemonDetailReturn`, calculados con `useMemo` a partir de `pokemon` (reutilizando caché `detail-v5` sin nuevas peticiones ni invalidación de almacenamiento).
- **Criterios de aceptación:**
  - `0` peticiones HTTP nuevas, `0` imports de `react-native` o `expo-*`, `0` `any`.
  - `npx tsc --noEmit` con 0 errores, barrels `.ts` puros y 100% comentarios bilingües EN/ES.

---

### `B10-PLAT-01` — [P0] Contador discreto y hint de accesibilidad del hero de Detalle en 10 idiomas (`221/221`)
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B10-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir exactamente **2 llaves hoja** bajo `pokemonDetail.hero` en los **10 archivos JSON** (elevando el total de `219` a **`221` llaves hoja** por diccionario):
    - `pokemonDetail.hero.spriteCounter`: formato discreto natural en cada idioma (`en`: `"{{current}} of {{total}}"`, `es`: `"{{current}} de {{total}}"`, `pt`: `"{{current}} de {{total}}"`, `fr`: `"{{current}} sur {{total}}"`, `de`: `"{{current}} von {{total}}"`, `it`: `"{{current}} di {{total}}"`, `ja`/`ko`/`zh-Hans`/`zh-Hant`: `"{{current}} / {{total}}"`).
    - `pokemonDetail.hero.swipeHint`: indicación de accesibilidad (solo lectores de pantalla, nunca visible en pantalla) traducida naturalmente en los 10 idiomas.
- **Criterios de aceptación:**
  - **221 / 221** llaves hoja idénticas en los **10 diccionarios JSON** (`0` faltantes/sobrantes, `0` vacías, placeholders `{{current}}`/`{{total}}` idénticos).
  - `npx tsc --noEmit` (0 errores vía `TranslationDictionary`), `npx expo-doctor` (18/18 checks) y **0 dependencias npm nuevas**.

---

### `B10-UI-01` — [P0] Galería circular `O(1)` en el Hero de Detalle (sin flechas, sin nombres, convivencia parallax y pausa de GIFs)
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B10-DATA-01`, `B10-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/features/pokemon-detail/components/useSpriteCarouselMotion.ts` *(parametrizar `stageStep?`, `resetKey?`, `failOffsetY?`, ≤ 170 LOC, retrocompatible)*
  - `src/features/pokemon-detail/components/useDetailHeroGallery.ts` *(nuevo, privado, ≤ 115 LOC — estado `activeIndex`, reset en `pokemonId`/`isShiny`, prefetch `[prev, next]`, `triggerLightImpact` y enlace a `useSpriteCarouselMotion`)*
  - `src/features/pokemon-detail/components/PokemonDetailHeroGallery.styles.ts` *(nuevo, privado, ≤ 100 LOC — geometría `HERO_STAGE_STEP`, `HERO_ARTWORK_SIZE = 232`, `HERO_SPRITE_SIZE = 184`, contador discreto con tokens `@/shared/theme`)*
  - `src/features/pokemon-detail/components/PokemonDetailHeroGallery.tsx` *(nuevo, privado, ≤ 150 LOC — pista `O(1)` máx. 3 `<Image>`, `autoplay={isCenter && isHeroVisible && isScreenFocused}`, sin flechas, sin nombres de sprite, contador discreto solo si `total >= 2`)*
  - `src/features/pokemon-detail/components/usePokemonDetailParallax.ts` *(exponer `isHeroVisible` con actualización por cruce único de umbral y `animatedCounterStyle`, ≤ 115 LOC)*
  - `src/features/pokemon-detail/components/PokemonHeader.tsx` *(soportar `showHeroMedia?: boolean`, `heroContent?: React.ReactNode`, `heroGestureOverlay?: React.ReactNode` eliminando el doble montaje de `<Image>` en `ghostHeader`, ≤ 170 LOC)*
  - `src/features/pokemon-detail/components/PokemonHeader.styles.ts` *(ajustar slot del hero y overlay táctil debajo de `headerContent`, ≤ 105 LOC)*
  - `src/features/pokemon-detail/components/PokemonDetailView.tsx` *(conectar `useDetailHeroGallery`, `useIsFocused` de `@react-navigation/native`, `normalHeroSprites`/`shinyHeroSprites`, pasar galería visual a `headerLayer` y `GestureDetector` transparente a `ghostHeader`, ≤ 170 LOC)*
  - `src/features/pokemon-detail/components/PokemonDetailContainer.tsx` *(pasar `normalHeroSprites` y `shinyHeroSprites` desde `usePokemonDetail` a `PokemonDetailView`, ≤ 130 LOC)*
  - `src/features/pokemon-detail/components/index.ts` y `src/features/pokemon-detail/index.ts` *(confirmar privacidad estricta de todos los submódulos nuevos)*
- **Especificación técnica:**
  1. **Sin flechas y sin nombre de sprite:** `PokemonDetailHeroGallery` **NO** renderiza botones `<`/`>` ni muestra etiquetas/categorías de sprites; únicamente el contador discreto `t('pokemonDetail.hero.spriteCounter', { current: activeIndex + 1, total })` cuando `total >= 2`.
  2. **Degradación limpia con 1 sprite:** Cuando `total <= 1`, monta `1` solo `<Image>`, deshabilita el `GestureDetector` en `ghostHeader` y oculta el contador.
  3. **Sincronización Shiny y Evolution Chain:** Alternar `isShiny` o cambiar `pokemonId` actualiza `resetKey` (`${displayId}-${isShiny ? 'shiny' : 'normal'}`), cancelando cualquier animación en curso y posicionando inmediatamente `activeIndex = 0` (animado shiny en modo Shiny, animado normal en modo Normal).
  4. **Cero imágenes duplicadas en `ghostHeader`:** `PokemonDetailView` renderiza `showHeroMedia={false}` en `ghostHeader` con un `<GestureDetector gesture={panGesture}><View style={styles.heroGestureZone} /></GestureDetector>` transparente posicionado bajo el título/badges, preservando íntegros los botones `Back`/`Shiny`/`Favorito` y el arrastre vertical de la hoja.
  5. **Pausa de GIFs:** `autoplay={isCenter && isHeroVisible && isScreenFocused}` pausa automáticamente la animación GIF en slots vecinos, cuando la hoja cubre el hero y cuando otra pantalla está encima en la pila.
  6. **Resguardo durante carga inicial:** Mientras `pokemon` carga (antes de llegar `normalHeroSprites`), mostrar un fallback único limpio con `artworkUrl` (o vacío si aún no hay ID válido) sin flashes ni errores de índice.
- **Criterios de aceptación:**
  - Todos los archivos nuevos/modificados ≤ **180 LOC**.
  - `0` colores hardcodeados, `0` `any`, `0` textos JSX visibles hardcodeados, `0` botones de flechas, `0` nombres/categorías de sprites en Detalle, `0` imágenes montadas en `ghostHeader`, `0` imports de `../services` en `03-ui`, `expo-image` exclusivo.
  - Submódulos del hero permanecen estrictamente privados en barrels `.ts` puros.
  - `npx tsc --noEmit` limpio y 100% comentarios bilingües EN/ES.

---

### `B10-QA-01` — [P0] Gate QA del Ciclo 10 — Galería Circular en Hero de Detalle y Rendimiento
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B10-UI-01` (`B10-DATA-01`, `B10-PLAT-01`, `B10-UI-01` integrados)
- **Entregable:** `docs/audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md`
- **Protocolo de verificación obligatorio:**
  1. **Salud estática y línea base de dependencias:**
     - `npx tsc --noEmit` → **0 errores**.
     - `npx expo-doctor --verbose` → **18/18 checks** y `git diff blueprint-09-complete..HEAD --stat -- package.json package-lock.json app.json` confirmando **0 dependencias npm nuevas**.
     - Auditoría AST/estática global: `0` `any`, `0` colores hardcodeados, `0` textos JSX visibles hardcodeados, `0` imports RN/Expo en `02-data`, `0` imports `../services` en `03-ui`, `0` deep imports, **36/36 barrels `.ts` puros**, todos los UI ≤ **180 LOC** y **100% comentarios EN/ES**.
  2. **Paridad estricta 10 idiomas (`221/221`) y consumo real:**
     - Script confirmando **221 / 221** llaves hoja en los 10 JSON (`0` faltantes/sobrantes, `0` vacías, placeholders `{{current}}`/`{{total}}` idénticos) y **2/2 llaves `pokemonDetail.hero.*` consumidas** (`0` huérfanas).
  3. **Auditoría de Rendimiento, Gestos y Ausencia de Regresiones:**
     - Confirmar **0 `<Image>`** montadas en `ghostHeader` (`showHeroMedia={false}`), máximo **3 `<Image>`** en `PokemonDetailHeroGallery`, **0 botones de flechas** y **0 nombres/categorías** en Detalle.
     - Confirmar `autoplay={isCenter && isHeroVisible && isScreenFocused}`, prefetch acotado exclusivamente a `[prevIndex, nextIndex]`, `failOffsetY` ≤ `14` para convivencia vertical con `Animated.ScrollView`, `cancelAnimation`/`if (finished)`/`onFinalize` intactos en `useSpriteCarouselMotion` y **0 regresiones en `PokemonSpriteCarousel` (Quick Preview del Ciclo 9)**.
  4. **Suite ejecutable en Node + Smoke Test Real PokéAPI (`GET /pokemon/{25, 906, 10034}`):**
     - `selectDetailHeroSprites`: verificar en `#25` (Pikachu), `#906` (Sprigatito) y `#10034` (Mega Charizard X) que:
       - Modo Normal abre en **animado normal** (`animated-showdown-front`), contiene `0` sprites shiny y `0` duplicados.
       - Modo Shiny abre en **animado shiny** (`animated-showdown-shiny`), contiene `0` sprites normales y `0` duplicados.
       - Payloads sintéticos sin animados caen limpiamente a `officialArtwork` / `home` / `default`; payloads sin ningún sprite shiny caen limpiamente a 1 ítem de respaldo.
       - `extractPokemonSprites` (Quick Preview) mantiene intacto el debut clásico en slot `0`.
  5. **Matriz de validación manual en emulador Android / iOS:**
     - **Inicio animado y bucle circular sin flechas:** Al abrir Pikachu `#025`, Charizard `#006` o Sprigatito `#906`, arranca en el sprite animado; swipe izquierda/derecha recorre todos los sprites en bucle infinito sin flechas, mostrando únicamente el contador discreto (`1 de N`) sin nombre de sprite.
     - **Botón Shiny sincronizado:** Al activar Shiny, salta de inmediato al **animado shiny** (`1 de M`) y permite recorrer únicamente sprites shiny; al desactivar Shiny vuelve de inmediato al **animado normal** (`1 de N`).
     - **Convivencia con los 3 estados de la hoja inferior:** Arrastre vertical hacia arriba (ocultando hero para leer `About`/`Stats`/`Moves` y hacer swipe de pestañas) y hacia abajo (agrandando el hero a `1.5x`) funcionan sin conflictos; los sprites pixel/GIF y HD se ven nítidos y bien proporcionados en reposo y expandido, y el contador no se pixela ni choca con el sprite.
     - **Integridad de pantalla:** Botones `Back`, `Shiny` y `Favorito` responden siempre; navegar a una evolución en *Evolution Chain* abre el nuevo Pokémon reiniciado en su sprite animado `1 de N`; Quick Preview por *Long Press* sigue funcionando igual; probado en múltiples idiomas (`es`, `en`, `fr`, `ja`, `zh-Hans`).

---

## 5. Criterios de Cierre del Ciclo 10

El Ciclo 10 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. `B10-DATA-01`, `B10-PLAT-01` y `B10-UI-01` estén integrados en `main`.
2. El Gate QA `B10-QA-01` (`docs/audit/14_CYCLE10_DETAIL_SPRITE_GALLERY_QA.md`) emita dictamen **APROBADO** con paridad **221/221 × 10 idiomas**, auditoría de rendimiento/gestos en verde y smoke tests reales de PokéAPI aprobados.
3. El usuario confirme la validación manual en emulador Android/iOS (inicio animado, botón Shiny sincronizado, swipe circular infinito sin flechas ni nombres de sprite, convivencia impecable con la hoja parallax/zoom `1.5x` y cero regresiones).
