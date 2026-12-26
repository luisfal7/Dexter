# 22 — Blueprint del Ciclo 22: Rediseño de `PokemonCard` — Gradiente Dual de Colores Primarios + Efecto 3D Sobresaliente (`B22-`)

- **Estado:** ARCHIVADO (COMPLETADO) — 2026-12-25 · Gate QA aprobado en [34_CYCLE22_POKEMON_CARD_3D_QA.md](../audit/34_CYCLE22_POKEMON_CARD_3D_QA.md) (`a1dad52`) · Listo para tag `blueprint-22-complete`
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](./01_BLUEPRINT.md) … [20_BLUEPRINT.md](./20_BLUEPRINT.md) · [21_BLUEPRINT.md](./21_BLUEPRINT.md) *(Ciclos 1–21 todos ARCHIVADOS · `blueprint-21-complete`)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 22:** Prefijo único **`B22-`** (`B22-DATA-01`, `B22-UI-01`, `B22-QA-01`) — *`0` llaves i18n nuevas (`B22-PLAT-*` no requerido)*

---

## 1. Objetivo y Alcance del Ciclo 22

Renovar **`PokemonCard`** (cuadrícula de 2 columnas en Pokédex, Tipos y Generaciones) convirtiéndola en una tarjeta coleccionable minimalista con **gradiente vertical de los 2 colores primarios reales de cada Pokémon** (`más oscuro arriba → más claro abajo`) y **efecto 3D con la ilustración oficial sobresaliendo del borde superior**, manteniendo **`0` dependencias npm nuevas**, **`0` peticiones HTTP adicionales en runtime**, **contraste WCAG AA (`≥ 4.5:1`) independiente arriba/abajo** en Modo Claro y Modo Oscuro, **seguridad Android Fabric** y **`60 FPS`** estables sobre listas de `+1,000` Pokémon.

### Alcance Exacto y Aislamiento de Pantallas
- **Pantallas que heredan automáticamente el nuevo `PokemonCard`** *(consumidor único `PokemonListView`)*:
  1. **`/pokedex`** (`app/(tabs)/pokedex.tsx` — National Pokédex completo `#001–último`).
  2. **`/pokemon/list?type=<type>`** (listado filtrado desde `/types`).
  3. **`/pokemon/list?generation=<id>`** (listado filtrado desde `/generations`).
- **Componentes explícitamente INTACTOS (fuera de alcance):**
  - `HomeFavoriteCard` (`src/features/home/components/HomeFavoriteCard.tsx`, Ciclo 21).
  - `FavoritePokemonCard` (`src/features/favorites/components/FavoritePokemonCard.tsx`, Ciclo 5).
  - `TopTierItem` (`src/features/top-tier/components/TopTierItem.tsx`, Ciclo 4).

### Índice de Tracks del Ciclo 22

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Mapa estático `O(1)` de 2 colores primarios reales (`1,351` IDs + fallback determinista) + motor puro WCAG de luminancia/contraste independiente (`02-data`) + rediseño 3D de `PokemonCard` con `expo-linear-gradient` y ajuste de `PokemonListView` (`03-ui`) + Gate QA con validación matemática del 100% del catálogo (`05-qa`) | **P0** | `B22-DATA-01`, `B22-UI-01`, `B22-QA-01` | ✅ **COMPLETADO** (`2026-12-25` · [34_CYCLE22_POKEMON_CARD_3D_QA.md](../audit/34_CYCLE22_POKEMON_CARD_3D_QA.md) `a1dad52`) |

---

## 2. Auditoría Previa en Solo Lectura (Evidencia Exacta del Repositorio)

### 2.1 Auditoría de `PokemonCard` y Todos sus Consumidores
- **`src/features/pokedex/components/PokemonCard.tsx` (`147` LOC):** Tarjeta blanca (`colors.surface`, `radii.md`, `shadows.md`) con insignia verde `#001` arriba-derecha, círculo gris (`104×104` `spriteBackdrop`), `<Image>` de `expo-image` (`96×96`) y nombre centrado abajo. Soporta `onPress`, `onLongPress` (`350ms` con `t('quickPreview.longPressHint')`) y `React.memo`. No tiene archivo `.styles.ts` separado todavía.
- **`grep -rn "PokemonCard" src/ app/`:** Confirmó que `PokemonCard` es importado **únicamente por `PokemonListView.tsx`** (`146` LOC). Ningún otro feature lo importa directamente.
- **`PokemonListView.styles.ts` (`27` LOC):** Define `POKEMON_CARD_ROW_HEIGHT = 180` y `POKEMON_CARD_ROW_STRIDE = 180 + spacing.base (196)` para `getItemLayout` `O(1)`, `columnWrapper: { gap: spacing.sm }` (`8dp`) y `FlatList` con `removeClippedSubviews` activado.

### 2.2 Auditoría de Librerías de Gradiente (`package.json`) — **0 Dependencias npm Nuevas**
- **`expo-linear-gradient` (`~15.0.8`) YA ESTÁ INSTALADO** en `package.json` (además de `react-native-svg` `15.12.1`).
- **Decisión de motor de gradiente:** Usar **`LinearGradient` de `expo-linear-gradient`** en lugar de `<Svg><LinearGradient>`: usa shaders nativos acelerados por GPU (`CAGradientLayer` en iOS / `LinearGradient` nativo en Android) en una sola vista nativa sin overhead de árbol SVG por tarjeta, garantizando `60 FPS` fluidos en `FlatList` de `+1,000` ítems.

### 2.3 Auditoría de Datos Disponibles en Listados (`PokemonSummary` / `search-index`)
- Los tres endpoints consumidos por `usePokemonList` (`/pokemon?limit=10000`, `/generation/{id}`, `/type/{type}`) solo entregan `{ name, url }`, adaptados a `PokemonSummary = { id, name, imageUrl }`.
- No incluyen colores corporales reales del Pokémon (y hacer peticiones por ítem o extracción de píxeles PNG en runtime rompería el presupuesto de red, memoria y `60 FPS`).

---

## 3. Decisiones de Arquitectura

### 3.1 Mapa Estático `O(1)` de los 2 Colores Primarios Reales (`0` HTTP en Runtime)
- **Generación offline reproducible (`B22-DATA-01`):**
  - El agente `02-data` ejecuta un script Node offline (sin añadir dependencias a `package.json`, procesando los PNG oficiales de PokéAPI mediante cuantización de color por áreas dominantes, descartando píxeles transparentes `alpha < 128` y contornos casi negros `luminance < 0.04` del delineado) para extraer los **2 colores principales del cuerpo/ilustración** de cada Pokémon existente en PokéAPI:
    - **Cobertura completa:** `1..1025` (National Pokédex completo) + formas alternas `10001..10325` (`~1,302–1,351` IDs totales, cubriendo también `/pokemon/list?type=...`).
    - **Separación perceptual mínima:** el color 2 se selecciona como el segundo clúster corporal con distancia euclidiana RGB `≥ 48` respecto al color 1 (ej. Pidgey `#A87C4F` + `#F0DFC1`; Pidgeotto/Pidgeot `#C98A3C` + `#F5E1BA`; Rattata `#8E54B5` + `#DFC7EE`).
  - **Almacenamiento ultracompacto (`src/features/pokedex/services/pokemonPrimaryColors.ts`):**
    - Mapa constante tipado `POKEMON_PRIMARY_COLORS: Readonly<Record<number, PokemonColorPair>>` (donde `PokemonColorPair = readonly [string, string]`).
    - **Peso estimado exacto:** `~23 bytes × 1,351 IDs ≈ 31 KB` de código fuente (**`~10 KB` gzipped** en bundle Hermes), acceso **`O(1)`** en `< 0.001 ms` y **`0` peticiones HTTP en runtime**.
  - **Fallback determinista para cualquier ID futuro (Gen X `#1026+` o formas nuevas):**
    - Si `id` no existe en `POKEMON_PRIMARY_COLORS`, `getPokemonPrimaryColorPair(id)` selecciona determinísticamente un par armónico de `FALLBACK_POKEMON_COLOR_PAIRS` (12 pares curados, indexado por `Math.abs(id) % FALLBACK_POKEMON_COLOR_PAIRS.length`), garantizando que ninguna tarjeta caiga jamás en gris plano ni falle.

### 3.2 Motor Matemático Puro de Gradiente y Contraste WCAG Independiente (`0` RN/Expo)
Ubicado en `src/features/pokedex/services/pokemonCardPalette.ts` y expuesto a UI mediante el hook/utilidad fachada en `src/features/pokedex/hooks/usePokemonCardPalette.ts`:

```mermaid
flowchart LR
    ID["pokemon.id"] --> MAP["getPokemonPrimaryColorPair(id)<br/>O(1) · 1,351 IDs + Fallback"]
    MAP --> ORD["1. Ordenar por luminancia WCAG<br/>L(topColor) ≤ L(bottomColor)"]
    ORD --> MONO["2. Guardia monocromática<br/>Si ΔL < 0.10: aclarar bottom / profundizar top"]
    MONO --> DARK["3. Adaptación Modo Oscuro<br/>Si isDark: atenuar brillo manteniendo L(top) ≤ L(bottom)"]
    DARK --> WCAG["4. Contraste WCAG AA (≥ 4.5:1) independiente<br/>idTextColor vs topColor · nameTextColor vs bottomColor"]
```

1. **Luminancia relativa WCAG 2.1 (`getRelativeLuminance(hex)`):**
   - Convierte cada canal sRGB `c ∈ [0, 1]` con `c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ^ 2.4` y calcula `L = 0.2126*R + 0.7152*G + 0.0722*B`.
   - `getContrastRatio(hexA, hexB) = (Math.max(La, Lb) + 0.05) / (Math.min(La, Lb) + 0.05)`.
2. **Regla obligatoria `más oscuro arriba → más claro abajo`:**
   - Siempre asigna `topColor` al color con menor `L` y `bottomColor` al color con mayor `L`, garantizando **`getRelativeLuminance(topColor) <= getRelativeLuminance(bottomColor)`**.
3. **Guardia monocromática (`ΔL < 0.10`):**
   - Si ambos colores son iguales o su diferencia de luminancia es `< 0.10`, mezcla `topColor` un `12%` hacia `#1A1D24` y `bottomColor` un `34%` hacia `#FFFFFF` (en Claro) o un `22%` hacia `#CBD2DC` (en Oscuro), asegurando un gradiente vertical suave y perceptible en el 100% del catálogo.
4. **Adaptación a Modo Oscuro (`isDark === true`):**
   - Reduce la luminancia excesiva sobre el lienzo `#121417` mezclando `topColor` un `42%` hacia `#16191D` y `bottomColor` un `24%` hacia `#1E232B` (re-validando `L(topColor) <= L(bottomColor)` y `ΔL >= 0.05`), preservando el carácter cromático de cada especie sin deslumbramiento nocturno.
5. **Contraste WCAG AA independiente arriba vs abajo (`≥ 4.5:1` demostrado matemáticamente):**
   - Candidatos: `LIGHT_TEXT = '#FFFFFF'` (`L = 1.0`) y `DARK_TEXT = '#232830'` (`L = 0.021`).
   - En el punto de cruce entre ambos (`L = 0.175`), el ratio frente a `#FFFFFF` y frente a `#232830` es **`4.54:1`**, por lo que elegir independientemente:
     - `idTextColor = getContrastRatio('#FFFFFF', topColor) >= getContrastRatio('#232830', topColor) ? '#FFFFFF' : '#232830'`
     - `nameTextColor = getContrastRatio('#FFFFFF', bottomColor) >= getContrastRatio('#232830', bottomColor) ? '#FFFFFF' : '#232830'`
     **garantiza matemáticamente `≥ 4.54:1` (WCAG AA) para el 100% de los colores RGB posibles** en ambos extremos y en ambos temas!

### 3.3 Arquitectura de 3 Capas para el Efecto 3D Sobresaliente (Android Fabric + iOS Safe)

```text
┌─────────────────────────┐  y = 0    ──┐
│     [Alas / Cresta]     │             │ POP_OUT_HEADROOM = 24dp (aire transparente)
│  ┌───────────────────┐  │  y = 24   ──┘  <-- Borde superior de la tarjeta (radius 20)
│  │               #017│  │  zIndex: 3 (#ID protegido sobre sprites anchos)
│  │    [POKÉMON HD]   │  │  zIndex: 2 (Artwork 122×122, top: 0, pointerEvents="none")
│  │     (sombra 3D)   │  │  zIndex: 1 (Óvalo sutil 82×16 bajo el Pokémon, 0 blur GPU)
│  │     Pidgeotto     │  │  Nombre centrado bold (bottom: 12, color vs bottomColor)
│  └───────────────────┘  │  y = 176  ──   Cuerpo cuadrado 150×152dp (en 360dp)
└─────────────────────────┘  + gap 12dp = POKEMON_CARD_ROW_STRIDE = 188dp
```

1. **Capa 1 — Celda externa (`TouchableOpacity`, `height: 176`, `paddingTop: 24`, `overflow: 'visible'`):**
   - El headroom superior de `24dp` vive **dentro** del bounding box de la celda: las alas, crestas, orejas y colas nunca chocan con la fila superior ni se recortan en el borde superior de la lista.
   - En `PokemonListView.tsx`: establecer `removeClippedSubviews={false}` (con `PROGRESSIVE_PAGE_SIZE = 60` + `windowSize = 5` + `getItemLayout` `O(1)`) para evitar cualquier recorte OEM de Android Fabric sobre las capas absolutas sobresalientes manteniendo `60 FPS`.
2. **Capa 2 — Cuerpo cuadrado de la tarjeta (`height: 152`, `borderRadius: 20`):**
   - **Contenedor de sombra externa:** `borderRadius: radii.xl` (`20`), `backgroundColor: palette.bottomColor`, `...shadows.md` (Light: sombra difusa `elevation: 3`, `borderWidth: 0`; Dark: `elevation: 0` + `borderWidth: 1, borderColor: colors.cardBorder`, 100% Android Fabric safe).
   - **Contenedor interno recortado (`flex: 1`, `borderRadius: 20`, `overflow: 'hidden'`):**
     - `<LinearGradient colors={[palette.topColor, palette.bottomColor]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFillObject} />`.
     - **Óvalo sutil de profundidad 3D (`82×16`, `borderRadius: radii.pill`, `bottom: 36`, centrado):** usa el nuevo token `colors.pokemonCardShadow` (`rgba(0, 0, 0, 0.12)` en Claro / `rgba(0, 0, 0, 0.28)` en Oscuro) — 0 blurs costosos, 0 impacto en `60 FPS`, y realza el volumen 3D del Pokémon.
     - **Nombre centrado abajo:** anclado a `bottom: 12`, `paddingHorizontal: 10`, `typography.cardTitle` (`16px` Bold), `color: palette.nameTextColor`, `numberOfLines={1}`, `ellipsizeMode="tail"`.
3. **Capa 3 — Ilustración oficial HD sobresaliente (`position: 'absolute'`, `top: 0`, `alignSelf: 'center'`, `zIndex: 2`, `pointerEvents="none"`):**
   - `<Image source={{ uri: imageUrl }} recyclingKey={String(id)} cachePolicy="memory-disk" contentFit="contain" style={{ width: 122, height: 122 }} />`.
   - Sobresale exactamente `24dp` por encima del borde superior del cuerpo (`y = 0..122`), dejando `54dp` libres abajo para el óvalo de profundidad y el nombre.
4. **Capa de protección del `#ID` (`zIndex: 3`, `pointerEvents="none"`):**
   - Posicionada en `top: POP_OUT_HEADROOM + 10` (`34dp`), `right: 12`, `typography.caption` / `badge` (`12px` SemiBold), `color: palette.idTextColor` (`#016`, 3 dígitos mínimos con `padStart(3, '0')`). Al vivir en `zIndex: 3`, permanece 100% legible incluso cuando sprites muy anchos (ej. Pidgeotto, Charizard, Ho-Oh) extienden sus alas hacia la esquina superior derecha.

---

## 4. Contrato Visual Exacto y `getItemLayout` (`360dp`)

| Métrica | Valor exacto | Propósito |
|---|---|---|
| Ancho de celda (`360dp`) | `150dp` *(flex 1, paddingH `24`, gap `12`)* | Proporción cuadrada limpia (`150×152`) |
| `POP_OUT_HEADROOM` | `24dp` | Aire transparente superior dentro del bounding box para pop-out 3D |
| `POKEMON_CARD_BODY_HEIGHT` | `152dp` | Altura del cuerpo cuadrado con gradiente |
| `POKEMON_CARD_ROW_HEIGHT` | `176dp` (`24 + 152`) | Altura total de celda |
| `POKEMON_CARD_ROW_GAP` (`columnWrapper` / `marginBottom`) | `12dp` (`spacing.md`) | Separación vertical/horizontal uniforme |
| **`POKEMON_CARD_ROW_STRIDE`** (`getItemLayout`) | **`188dp`** (`176 + 12`) | Medición determinista `O(1)` del `FlatList` |
| `borderRadius` de tarjeta | `20dp` (`radii.xl`) | Esquinas redondeadas suaves fieles a la referencia |
| Tamaño de ilustración HD | `122×122dp` (`top: 0`) | Protagonismo central rompiendo `24dp` sobre el borde superior |
| Token nuevo en `colors.ts` | `pokemonCardShadow` | Claro: `rgba(0, 0, 0, 0.12)` · Oscuro: `rgba(0, 0, 0, 0.28)` |
| Contenido prohibido | **0** `TypeBadge`, **0** `Lv.`, **0** stats, **0** corazones, **0** texto de colores | Minimalismo estricto |

### Impacto i18n
- **`0` llaves i18n nuevas** (paridad intacta en **`658 / 658` × 10 idiomas**). `PokemonCard` reutiliza únicamente la llave existente `quickPreview.longPressHint`.

---

## 5. Tickets Atómicos y Orden de Ejecución (`B22-`)

```mermaid
flowchart LR
    DATA["B22-DATA-01 ✅<br/>(02-data)<br/>Mapa O(1) 1,351 IDs<br/>+ Motor WCAG dual"] --> UI["B22-UI-01 ✅<br/>(03-ui)<br/>PokemonCard 3D + Gradiente<br/>+ PokemonListView stride"]
    UI --> QA["B22-QA-01 ✅<br/>(05-qa)<br/>Gate QA + Verificación WCAG<br/>100% catálogo + Emulador"]
```

### Ticket `B22-DATA-01` — Mapa Estático `O(1)` de Colores Primarios + Motor WCAG de Paleta Dual (`02-data`)
- **Jurisdicción:** `src/features/pokedex/types/pokedex.types.ts`, `src/features/pokedex/services/pokemonPrimaryColors.ts`, `src/features/pokedex/services/pokemonCardPalette.ts`, `src/features/pokedex/services/index.ts`, `src/features/pokedex/hooks/usePokemonCardPalette.ts`, `src/features/pokedex/hooks/index.ts`.
- **Requisitos técnicos:**
  1. Añadir `PokemonColorPair = readonly [string, string]` y `PokemonCardPalette = { topColor: string; bottomColor: string; idTextColor: string; nameTextColor: string; }` en `pokedex.types.ts`.
  2. Generar offline `src/features/pokedex/services/pokemonPrimaryColors.ts` con `POKEMON_PRIMARY_COLORS` cubriendo las especies `#1–#1025` y formas alternas `10001+` de PokéAPI (extrayendo los 2 colores corporales primarios reales del artwork oficial, excluyendo transparencia y trazos negros, con separación perceptual mínima), más `FALLBACK_POKEMON_COLOR_PAIRS` (12 pares) y `getPokemonPrimaryColorPair(id: number)`.
  3. Crear `src/features/pokedex/services/pokemonCardPalette.ts` con `getRelativeLuminance`, `getContrastRatio` y `resolvePokemonCardPalette(colorsPair, isDark)` garantizando:
     - `getRelativeLuminance(topColor) <= getRelativeLuminance(bottomColor)` siempre (Claro y Oscuro).
     - Derivación automática de gradiente en casos monocromáticos (`ΔL < 0.10`).
     - Atenuación dedicada en Modo Oscuro manteniendo dirección `oscuro → claro`.
     - Cálculo independiente `idTextColor` (vs `topColor`) y `nameTextColor` (vs `bottomColor`) con contraste **WCAG AA (`≥ 4.5:1`)**.
  4. Exponer el hook/helper fachada memoizado `usePokemonCardPalette(id: number, isDark: boolean): PokemonCardPalette` en `src/features/pokedex/hooks/usePokemonCardPalette.ts` (re-exportado en `hooks/index.ts`) para que `03-ui` jamás importe `services/` directamente.
- **Criterios de aceptación:** `0` imports de RN/Expo en `02-data`, `0` dependencias npm nuevas, `0` `any`, peso del mapa `≤ 45 KB` sin comprimir, cobertura `1..1025` + formas `10001+`, `100%` comentarios EN/ES y barrels `.ts` puros.

### Ticket `B22-UI-01` — Rediseño 3D de `PokemonCard` con `expo-linear-gradient` y Ajuste de `PokemonListView` (`03-ui`)
- **Jurisdicción:** `src/shared/theme/colors.ts`, `src/features/pokedex/components/PokemonCard.tsx`, `src/features/pokedex/components/PokemonCard.styles.ts`, `src/features/pokedex/components/PokemonListView.tsx`, `src/features/pokedex/components/PokemonListView.styles.ts`.
- **Requisitos técnicos (`≤ 180 LOC` por archivo UI, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, `0` `any`, comentarios EN/ES):**
  1. **Tema (`src/shared/theme/colors.ts`):** Añadir `pokemonCardShadow` a `ColorPalette`, `lightColors` (`rgba(0, 0, 0, 0.12)`) y `darkColors` (`rgba(0, 0, 0, 0.28)`).
  2. **`PokemonCard.tsx` + `PokemonCard.styles.ts`:**
     - Implementar la arquitectura de 3 capas de la Sección `3.3`: celda externa (`height: 176`, `paddingTop: 24`, `overflow: 'visible'`), cuerpo cuadrado (`height: 152`, `borderRadius: 20`, sombra externa Android Fabric safe + recorte interno con `LinearGradient` de `expo-linear-gradient`, óvalo de profundidad `colors.pokemonCardShadow`, nombre abajo centrado en `palette.nameTextColor`), ilustración HD `122×122` (`expo-image`, `top: 0`, `zIndex: 2`, `pointerEvents="none"`) y `#ID` arriba-derecha en `zIndex: 3` con `palette.idTextColor`.
     - Consumir `usePokemonCardPalette(id, isDark)` desde `../hooks`.
     - **0** `TypeBadge`, `Lv.`, stats, corazones ni etiquetas de color; mantener intactos `onPress`, `onLongPress` (`350ms`), accesibilidad y `React.memo`.
  3. **`PokemonListView.styles.ts` + `PokemonListView.tsx`:**
     - Actualizar `POKEMON_CARD_ROW_HEIGHT = 176`, `POKEMON_CARD_ROW_STRIDE = 188`, `columnWrapper: { gap: spacing.md }` (`12dp`), `paddingTop: spacing.xs` y `removeClippedSubviews={false}` para proteger el pop-out 3D en Android Fabric sin perder `60 FPS`.
     - Preservar intactos `useTabBarScroll`, `bottomClearance`, paginación progresiva `60` en `60` y `PokemonQuickPreviewModal`.
  4. **No modificar** `HomeFavoriteCard`, `FavoritePokemonCard` ni `TopTierItem`.
- **Criterios de aceptación:** `0` archivos UI > `180` LOC, `0` StyleSheets estáticos, `0` colores hardcodeados, `0` dependencias npm nuevas, `0` llaves i18n nuevas, Android Fabric safe en Claro y Oscuro y `60 FPS` fluidos.

### Ticket `B22-QA-01` — Gate QA y Certificación Matemática WCAG del 100% del Catálogo (`05-qa`)
- **Entregable:** `docs/audit/34_CYCLE22_POKEMON_CARD_3D_QA.md`.
- **Verificaciones automatizadas obligatorias:**
  1. `npx tsc --noEmit` (`0` errores) y `npx expo-doctor` (`18/18` checks).
  2. `0` dependencias npm nuevas en `package.json`, paridad **`658 / 658` × 10 idiomas** intacta.
  3. `100%` barrels `.ts` puros, `0` deep imports, `0` imports de `@/features/*` en `src/shared/**`, `0` RN/Expo en `02-data`, `0` `any`, `0` StyleSheets estáticos, `0` colores hardcodeados, `0` archivos UI > `180` LOC, `100%` comentarios EN/ES.
  4. **Validación exhaustiva offline sobre el 100% de `POKEMON_PRIMARY_COLORS` + casos monocromáticos + fallback (Light y Dark):**
     - `getRelativeLuminance(topColor) <= getRelativeLuminance(bottomColor)` = **100% PASS**.
     - `getContrastRatio(idTextColor, topColor) >= 4.5` = **100% PASS**.
     - `getContrastRatio(nameTextColor, bottomColor) >= 4.5` = **100% PASS**.
     - Verificar peso exacto en KB de `pokemonPrimaryColors.ts` y cobertura de `#1–#1025` + formas `10001+`.
  5. Confirmar que `HomeFavoriteCard`, `FavoritePokemonCard` y `TopTierItem` no tuvieron cambios ni regresiones.

---

## 6. Matriz de Validación Manual Obligatoria en Emulador (Android + iOS · Claro y Oscuro)

| # | Escenario a validar en emulador | Resultado esperado (PASS) |
|---|---|---|
| 1 | **Colores reales + Gradiente `oscuro → claro` (Claro)** | En `/pokedex`, Pidgey (`#016`), Pidgeotto (`#017`), Pidgeot (`#018`), Rattata (`#019`), Bulbasaur (`#001`), Pikachu (`#025`) y Charizard (`#006`) muestran sus 2 colores corporales reales con tono más oscuro arriba y más claro abajo, sin `TypeBadge`, `Lv.`, stats ni corazones. |
| 2 | **Efecto 3D sobresaliente sin recortes ni choques** | Alas, crestas, orejas y colas (ej. Pidgeotto, Pidgeot, Charizard, Gyarados) rompen limpiamente el borde superior de la tarjeta sin recortarse en Android/iOS ni invadir el nombre de la fila superior. El `#ID` arriba-derecha sigue siendo 100% legible. |
| 3 | **Contraste WCAG independiente (Claro y Oscuro)** | En Claro, `#ID` y Nombre eligen color independientemente (ej. `#016` blanco arriba + `Pidgey` oscuro abajo). Al cambiar a Modo Oscuro, los gradientes se atenúan limpiamente sin deslumbramiento, manteniendo dirección `oscuro → claro`, borde sutil `1px` (`elevation: 0`) sin artefactos Android Fabric y legibilidad total. |
| 4 | **Herencia en Tipos y Generaciones + aislamiento** | Entrar a `/types` → cualquier tipo (incluyendo formas alternas `10001+`) y `/generations` → cualquier generación: todas muestran la nueva `PokemonCard` 3D. Verificar que `HomeFavoriteCard` (Home) y `FavoritePokemonCard` (`/favorites`) permanecen intactos. |
| 5 | **Interacciones, `FloatingTabBar` y rendimiento `60 FPS`** | Scroll rápido en `/pokedex` (`#001–#1025`) fluido a `60 FPS` sin saltos de layout (`getItemLayout` `188dp`) ni peticiones HTTP por colores; tap abre `/pokemon/[id]`, *long press* abre `PokemonQuickPreviewModal`, `useTabBarScroll` oculta/muestra `FloatingTabBar` y el último Pokémon queda completamente visible sobre la cápsula. |

---

## 7. Cierre Oficial del Ciclo 22

- **Dictamen Final (`2026-12-25`):** **ARCHIVADO (COMPLETADO)** — Todos los tickets del **Track 1** (`B22-DATA-01`, `B22-UI-01`, `B22-QA-01`) quedaron completados y aprobados sin hallazgos bloqueantes en [34_CYCLE22_POKEMON_CARD_3D_QA.md](../audit/34_CYCLE22_POKEMON_CARD_3D_QA.md) (`a1dad52`).
- **Release Tag:** Listo para etiquetado oficial **`blueprint-22-complete`**.
