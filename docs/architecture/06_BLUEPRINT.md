# 06 — Blueprint del Ciclo 6: Quick Preview Card con Long Press, Sprite Clásico y Cry (`B6-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-18 (Track 1 completado y validado en emulador Android)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 6:** Prefijo único **`B6-`** (`B6-ARCH-XX`, `B6-DATA-XX`, `B6-PLAT-XX`, `B6-UI-XX`, `B6-QA-XX`)

---

## 1. Objetivo del Ciclo 6

Incorporar una experiencia clásica e inmediata de Pokédex mediante una **Quick Preview Card** activada por **Long Press** sobre cualquier tarjeta de Pokémon (**Pokédex**, **Favoritos** y **Top Tier**), sin abandonar la pantalla actual:
1. **Vista rápida en modal superpuesto:** Se abre con `onLongPress` + *haptic feedback* y se cierra tocando el scrim exterior, el botón cerrar o el botón Back de Android, con acceso directo opcional al detalle completo.
2. **Sprite clásico de debut:** Resuelve automáticamente el primer sprite histórico del Pokémon desde `sprites.versions` de PokéAPI (`generation-i` → `generation-ii` → ... → `sprites.front_default` → `official-artwork`).
3. **Datos clave + Cry de PokéAPI:** Muestra `#ID`, nombre, `TypeBadge`, descripción localizada (*About*), peso (`kg`) y altura (`m`), y reproduce automáticamente el sonido del Pokémon (`cries.legacy ?? cries.latest`) con limpieza de recursos y degradación defensiva si `.ogg` no es soportado.

### Índice de Tracks del Ciclo 6

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Quick Preview Card por Long Press en Pokédex, Favoritos y Top Tier con sprite clásico de debut, descripción/medidas y Cry vía `expo-audio` | **P1** | `B6-ARCH-01`, `B6-PLAT-01`, `B6-DATA-01`, `B6-UI-01`, `B6-UI-02`, `B6-QA-01` | ✅ **COMPLETADO** (`2026-12-18` · [10_CYCLE6_QUICK_PREVIEW_QA.md](../audit/10_CYCLE6_QUICK_PREVIEW_QA.md)) |

---

## 2. Auditoría Previa y Evaluación Técnica (Solo Lectura) — ✅ TRACK 1 COMPLETADO

> **Cierre de Track 1 y Ciclo 6 (2026-12-18):** ✅ **COMPLETADO Y ARCHIVADO.** Los tickets `B6-ARCH-01` (`44c768e`), `B6-DATA-01` (`18310a2`), `B6-PLAT-01` (`465b4db`), `B6-UI-01` (`1c54fd3`) y `B6-UI-02` (`de51e85`) fueron integrados, aprobados por el Gate QA `B6-QA-01` en [10_CYCLE6_QUICK_PREVIEW_QA.md](../audit/10_CYCLE6_QUICK_PREVIEW_QA.md) (`npx tsc --noEmit`: 0 errores, `npx expo-doctor`: 18/18 checks, `0` `expo-av`, `expo-audio`/`expo-haptics` encapsulados en `src/shared/platform/`, 187/187 llaves EN/ES, 36/36 barrels `.ts` puros, todos los componentes ≤ 178 LOC) y **validados manualmente en emulador Android** (long press con háptica en Pokédex, Favoritos y Top Tier, sprite clásico de debut, reproducción y limpieza del cry y navegación al detalle reutilizando caché).

### 2.1 Estado Actual de `pokemon-detail`, Cards y Dependencias
1. **Reutilización directa de `usePokemonDetail` y caché de TanStack Query:**
   - `GET /pokemon/{idOrName}` en `pokemonDetail.service.ts` **ya descarga** el payload completo de PokéAPI (incluidos `sprites.versions` y `cries`) y `pokemon-detail` ya integra el hotfix `4149ae5` para especies de formas alternativas.
   - Actualmente `PokemonDetailDto` (`pokemonDetail.dto.ts:26-48`) omite `sprites.versions` y `cries`, y `PokemonDetail` (`pokemonDetail.types.ts:23-36`) no expone `classicSpriteUrl` ni `cryUrl`.
   - Al añadir ambos campos al mismo `PokemonDetail` y elevar el segmento de versión de la `queryKey` (`'detail-v2'` para evitar hidratar entradas viejas de `AsyncStorage` sin estos campos), la **Quick Preview Card** y la **pantalla de Detalle** comparten **exactamente la misma caché de TanStack Query** (**0 peticiones duplicadas** al pasar de vista rápida a detalle completo o viceversa).
2. **Cards objetivo (3 features):**
   - `src/features/pokedex/components/PokemonCard.tsx` (`PokemonListView` / `PokemonListContainer`) — solo acepta `onPress`.
   - `src/features/favorites/components/FavoritePokemonCard.tsx` (`FavoritesView` / `FavoritesContainer`) — usa 2 touchables hermanos (`cardBody` + `removeButton`); `onLongPress` debe conectarse **únicamente en `cardBody`** para no interferir con `removeButton`.
   - `src/features/top-tier/components/TopTierItem.tsx` (`TopTierView` / `TopTierContainer`) — solo acepta `onPress`; `onLongPress` no debe alterar `TOP_TIER_ROW_STRIDE = 92` ni romper `React.memo`.
3. **Evaluación de librería de audio para Expo SDK 54 (`package.json`):**
   - Actualmente no existe librería de audio ni háptica en `package.json`.
   - **`expo-av` está deprecada/en retiro en Expo SDK 54–55** y no debe incorporarse en código nuevo.
   - **Elección oficial: `expo-audio` + `expo-haptics`** (instaladas mediante `npx expo install expo-audio expo-haptics` para garantizar compatibilidad exacta con SDK 54 y `expo-doctor` 18/18).
   - **Restricción crítica de formato `.ogg` (Android vs iOS):**
     - PokéAPI sirve `cries.legacy` y `cries.latest` en formato **`.ogg`**.
     - **Android (`ExoPlayer` / Media3 en `expo-audio`):** Soporta `.ogg` de forma nativa.
     - **iOS (`AVPlayer` / AVFoundation en `expo-audio`):** Apple no soporta contenedores `.ogg` de forma nativa. Por ello, el wrapper de `04-platform` debe encapsular la reproducción con manejo defensivo (`try/catch`, validación de carga/error y degradación limpia a `status: 'unavailable'` sin lanzar excepciones ni alertas disruptivas).

---

## 3. Diseño Arquitectónico para Track 1

### 3.1 Mapa de Capas y Fronteras Departamentales

```mermaid
flowchart TD
    Cards["3 Pantallas Consumidoras (03-ui)<br/>PokemonListContainer (pokedex) · FavoritesContainer (favorites) · TopTierContainer (top-tier)<br/>onLongPress -> triggerMediumImpact() + abre PokemonQuickPreviewModal"]
    Modal["PokemonQuickPreviewModal (03-ui · exportado en @/features/pokemon-detail)<br/>Conecta usePokemonDetail + usePokemonCryPlayer + Modal con backdrop scrim"]
    CardUI["PokemonQuickPreviewCard (03-ui · privado ≤ 170 LOC)<br/>Sprite clásico · #ID · Nombre · TypeBadge (pill) · About · Height/Weight · Botón Cry · Ver detalle"]
    Data["usePokemonDetail + apiToPokemonDetail (02-data · 0 imports RN/Expo)<br/>Resuelve classicSpriteUrl (Gen I -> VII -> front_default -> artwork) y cryUrl (legacy ?? latest)<br/>queryKey compartida ['pokemon-detail', 'detail-v2', id, lang]"]
    Plat["src/shared/platform/ (04-platform · nuevo módulo nativo encapsulado)<br/>audioPlayer.ts (expo-audio con cleanup + defensa .ogg)<br/>haptics.ts (expo-haptics defensivo)"]

    Cards -->|Importa solo de @/features/pokemon-detail| Modal
    Cards -->|triggerMediumImpact| Plat
    Modal --> CardUI
    Modal --> Data
    Modal -->|usePokemonCryPlayer| Plat
```

### 3.2 Algoritmo Determinista del Sprite Clásico de Debut (`resolveClassicSpriteUrl`)
Para garantizar que cada Pokémon muestre el primer sprite histórico con el que debutó (evitando íconos diminutos de menú `generation-vii.icons` / `generation-viii.icons` de 68×56):

1. `generation-i`: `red-blue` (`front_transparent ?? front_default`) → `yellow` (`front_transparent ?? front_default`)
2. `generation-ii`: `gold` → `silver` → `crystal` (`front_transparent ?? front_default`)
3. `generation-iii`: `ruby-sapphire` → `emerald` → `firered-leafgreen` (`front_default`)
4. `generation-iv`: `diamond-pearl` → `platinum` → `heartgold-soulsilver` (`front_default`)
5. `generation-v`: `black-white` (`front_default`)
6. `generation-vi`: `x-y` → `omegaruby-alphasapphire` (`front_default`)
7. `generation-vii`: `ultra-sun-ultra-moon` (`front_default`) *(omite `icons`)*
8. **Fallback estándar:** `sprites.front_default` (cubre Gen VIII, Gen IX y la mayoría de formas alternas/Megas con sprite pixelado/estándar nítido)
9. **Último recurso garantizado:** `getOfficialArtworkUrl(id, false)` (siempre devuelve URL no vacía).

### 3.3 Regla de Resolución del Sonido (*Cry*) y Ciclo de Vida
- **Prioridad en `02-data` (`resolvePokemonCryUrl`):** `cries?.legacy?.trim() || cries?.latest?.trim() || null`.
- **Ciclo de vida en `04-platform` (`usePokemonCryPlayer`):**
  - Configura `setAudioModeAsync({ playsInSilentMode: true })` de forma segura al reproducir.
  - Al abrirse el modal (`isActive === true`) y existir `cryUrl`, reproduce automáticamente **una sola vez por apertura** (controlado por `ref` para evitar bucles en re-renders).
  - Expone `replay()` para que el usuario pueda volver a escuchar el cry desde el botón de volumen de la card.
  - Al cerrarse el modal (`isActive === false`), cambiar `cryUrl` o desmontarse el componente, detiene y libera inmediatamente el reproductor (`pause()` + `remove()` / cleanup de `expo-audio`) evitando fugas de memoria nativa.

---

## 4. Prerrequisito de Gobierno (`01-architect`)

#### `B6-ARCH-01` — [P0] ✅ COMPLETADO (`44c768e`) — Registrar `src/shared/platform/**` en la jurisdicción de `04-platform` y en el checklist de `05-qa`
- **Jurisdicción:** `.agent/departments/04-platform.md` y `.agent/departments/05-qa.md` (exclusivo `01-architect`).
- **Propósito:** Formalizar `src/shared/platform/**` (barrel `.ts` puro para wrappers nativos de Expo como `expo-audio` y `expo-haptics`) bajo escritura exclusiva de `04-platform`, asegurando que `02-data` conserve `0` imports de RN/Expo y `03-ui` nunca importe APIs nativas de audio/háptica directamente.

---

## 5. Tickets Atómicos Priorizados — Ciclo 6 / Track 1

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    A1["B6-ARCH-01<br/>(01-architect)"]
    P1["B6-PLAT-01<br/>(04-platform — expo-audio, haptics, i18n)"]
    D1["B6-DATA-01<br/>(02-data — classicSpriteUrl + cryUrl)"]
    U1["B6-UI-01<br/>(03-ui — PokemonQuickPreviewModal/Card)"]
    U2["B6-UI-02<br/>(03-ui — Long Press en 3 features)"]
    Q1["B6-QA-01<br/>(05-qa — Gate Track 1)"]

    A1 --> P1
    P1 --> U1
    D1 --> U1
    U1 --> U2 --> Q1
```

---

### 5.1 Departamento `04-platform` (*Expo Platform Engineer*)

#### `B6-PLAT-01` — [P0] ✅ COMPLETADO (`465b4db`) — Instalar `expo-audio` + `expo-haptics`, crear `src/shared/platform/` y añadir llaves `i18next` de Quick Preview
- **Jurisdicción:** `package.json`, `app.json`, `src/shared/platform/**`, `src/shared/i18n/**`
- **Dependencias:** `B6-ARCH-01` (puede ejecutarse en paralelo con `B6-DATA-01`).
- **Archivos en alcance:**
  - `package.json` / `package-lock.json` (`npx expo install expo-audio expo-haptics`)
  - `app.json` *(añadir plugin `"expo-audio"` si lo requiere SDK 54 / `expo-doctor`)*
  - `src/shared/platform/haptics.ts` *(nuevo)*
  - `src/shared/platform/audioPlayer.ts` *(nuevo)*
  - `src/shared/platform/index.ts` *(nuevo barrel `.ts` puro)*
  - `src/shared/i18n/locales/en.json` y `src/shared/i18n/locales/es.json`
- **Tareas:**
  1. Instalar `expo-audio` y `expo-haptics` compatibles con Expo SDK 54 (`npx expo install expo-audio expo-haptics`), sin instalar `expo-av`.
  2. Crear `src/shared/platform/haptics.ts` exportando `triggerMediumImpact(): void` y `triggerLightImpact(): void` con `try/catch` defensivo (no-op seguro en entornos sin motor háptico).
  3. Crear `src/shared/platform/audioPlayer.ts` exportando `CryPlaybackStatus = 'idle' | 'playing' | 'unavailable'`, `UsePokemonCryPlayerReturn` (`{ status: CryPlaybackStatus; replay: () => void }`) y el hook `usePokemonCryPlayer(cryUrl: string | null, isActive: boolean)`:
     - Usa `expo-audio` (`createAudioPlayer` / `setAudioModeAsync`), reproduce una vez automáticamente cuando `isActive && cryUrl` están listos, permite `replay()` manual y libera el recurso nativo (`pause()` + `remove()`) al cerrar o desmontar.
     - Maneja defensivamente fallos de red y falta de soporte `.ogg` en iOS AVFoundation cambiando `status` a `'unavailable'` sin crashear ni lanzar *unhandled rejections*.
  4. Exponer la API pública en `src/shared/platform/index.ts`.
  5. Añadir con paridad exacta EN/ES bajo `quickPreview` en `en.json` y `es.json` (**187/187 llaves**):
     - `quickPreview.viewDetails`: `"View full details"` / `"Ver detalle completo"`
     - `quickPreview.replayCry`: `"Play Pokémon cry"` / `"Reproducir sonido del Pokémon"`
     - `quickPreview.cryUnavailable`: `"Audio unavailable on this device"` / `"Audio no disponible en este dispositivo"`
     - `quickPreview.classicSpriteLabel`: `"Classic debut sprite"` / `"Sprite clásico original"`
     - `quickPreview.longPressHint`: `"Hold to preview {{name}}"` / `"Mantén presionado para vista rápida de {{name}}"`
     - `quickPreview.loadError`: `"Could not load quick preview."` / `"No se pudo cargar la vista rápida."`
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`), `npx expo-doctor --verbose` en **18/18 checks**.
  - `expo-av` NO está instalada; `expo-audio` y `expo-haptics` encapsuladas únicamente en `src/shared/platform/`.
  - Paridad exacta **187/187** llaves EN/ES, barrel `.ts` puro y 100% comentarios bilingües EN/ES.

---

### 5.2 Departamento `02-data` (*Data & API Engineer*)

#### `B6-DATA-01` — [P0] ✅ COMPLETADO (`18310a2`) — Extraer `classicSpriteUrl` (sprite clásico de debut) y `cryUrl` (`legacy ?? latest`) en `pokemon-detail`
- **Jurisdicción:** `src/features/pokemon-detail/{types,services,hooks}/**`
- **Dependencias:** Ninguna (puede ejecutarse en paralelo con `B6-PLAT-01`).
- **Archivos en alcance:**
  - `src/features/pokemon-detail/types/pokemonDetail.dto.ts`
  - `src/features/pokemon-detail/types/pokemonDetail.types.ts`
  - `src/features/pokemon-detail/services/pokemonDetail.adapter.ts`
  - `src/features/pokemon-detail/hooks/usePokemonDetail.ts`
- **Tareas:**
  1. Ampliar `PokemonDetailDto` y `PokemonSpritesDto` en `pokemonDetail.dto.ts` con tipos estrictos (sin `any`) para `sprites.versions` (`generation-i` a `generation-vii` con `front_default` y `front_transparent`) y `cries?: { latest: string | null; legacy: string | null }`.
  2. Añadir `classicSpriteUrl: string` y `cryUrl: string | null` al modelo plano `PokemonDetail` en `pokemonDetail.types.ts`.
  3. Implementar en `pokemonDetail.adapter.ts` los helpers puros y exportados:
     - `resolveClassicSpriteUrl(detailDto: PokemonDetailDto): string` siguiendo exactamente la cadena cronológica definida en la Sección 3.2 (`generation-i` → `generation-ii` → ... → `generation-vii.ultra-sun-ultra-moon` → `sprites.front_default` → `getOfficialArtworkUrl(detailDto.id, false)`).
     - `resolvePokemonCryUrl(cries?: PokemonCriesDto | null): string | null` retornando `cries?.legacy?.trim() || cries?.latest?.trim() || null`.
     - Poblar `classicSpriteUrl` y `cryUrl` dentro de `apiToPokemonDetail`.
  4. Actualizar en `usePokemonDetail.ts` el segmento de caché de `queryKey` a `'detail-v2'` (`[...queryKeys.pokemonDetail, 'detail-v2', normalizedId, language]`) para evitar colisiones con entradas antiguas cacheadas en `AsyncStorage` que carezcan de `classicSpriteUrl` y `cryUrl`, manteniendo intacta la reutilización de caché entre Quick Preview y pantalla de detalle.
- **Criterios de aceptación:**
  - `npx tsc --noEmit` en **0 errores** (`0` `any`), `0` imports de `react-native`/`expo-*`.
  - Para Pokémon Gen I (ej. Nidoqueen `#31`), `resolveClassicSpriteUrl` devuelve el sprite de `generation-i` (`red-blue` o `yellow`); para Gen VIII/IX devuelve `sprites.front_default` (sin usar íconos diminutos `icons`), y siempre garantiza fallback a `official-artwork`.
  - `resolvePokemonCryUrl` prioriza `legacy` sobre `latest` y devuelve `null` si ambos son nulos o vacíos.
  - Barrels `.ts` puros (`pokemonDetail.dto.ts` privado) y 100% comentarios bilingües EN/ES.

---

### 5.3 Departamento `03-ui` (*UI/UX Specialist*)

#### `B6-UI-01` — [P0] ✅ COMPLETADO (`1c54fd3`) — Construir `PokemonQuickPreviewModal` y `PokemonQuickPreviewCard` en `src/features/pokemon-detail/components/`
- **Jurisdicción:** `src/features/pokemon-detail/components/**`
- **Dependencias:** `B6-PLAT-01`, `B6-DATA-01`.
- **Archivos en alcance:**
  - `src/features/pokemon-detail/components/PokemonQuickPreviewCard.tsx` *(nuevo subcomponente presentacional privado)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewCard.styles.ts` *(nuevo archivo de estilos privado)*
  - `src/features/pokemon-detail/components/PokemonQuickPreviewModal.tsx` *(nuevo contenedor modal público)*
  - `src/features/pokemon-detail/components/index.ts` *(exportar únicamente `PokemonQuickPreviewModal` y `PokemonQuickPreviewModalProps`)*
- **Tareas:**
  1. Crear `PokemonQuickPreviewCard.tsx` (presentacional puro, ≤ 180 LOC) + `PokemonQuickPreviewCard.styles.ts` (100% tokens `@/shared/theme`):
     - Cabecera coloreada con el color del tipo primario (`getPokemonTypeColor`), mostrando `#ID` (`#031`), nombre capitalizado, botón de reproducir cry (`Ionicons name="volume-high"` o `"volume-mute"` deshabilitado si `cryStatus === 'unavailable'`, `hitSlop={metrics.hitSlop}`) y botón cerrar (`Ionicons name="close"`).
     - Medallón central con el **sprite clásico de debut** (`<Image source={{ uri: detail.classicSpriteUrl }} contentFit="contain" recyclingKey={String(detail.id)} cachePolicy="memory-disk" />`).
     - Fila de insignias `TypeBadge` (`variant="pill"`, nombres traducidos vía `pokedex.types.<type>`).
     - Descripción corta localizada (`detail.description || t('pokemonDetail.about.noDescription')`, `numberOfLines={4}`).
     - Tarjeta compacta con **Altura** (`pokemonDetail.about.height` + `common.units.meters`) y **Peso** (`pokemonDetail.about.weight` + `common.units.kilograms`).
     - Botón secundario/CTA de pie `t('quickPreview.viewDetails')` cuando se provee `onOpenDetail`.
     - Estados `LoadingState fullScreen={false}` mientras carga y `EmptyState fullScreen={false}` con `common.retry` si ocurre error.
  2. Crear `PokemonQuickPreviewModal.tsx` (≤ 170 LOC):
     - Acepta `{ pokemon: PokemonSummary | null; onClose: () => void; onOpenDetail?: (pokemon: PokemonSummary) => void }`.
     - Conecta `usePokemonDetail(pokemon?.id, i18n.language)` y `usePokemonCryPlayer(detail?.cryUrl ?? null, isOpen)` desde `@/shared/platform` (sin importar `expo-audio` directamente).
     - Renderiza `<Modal visible={isOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>` con backdrop `<Pressable style={styles.backdrop} onPress={onClose} />` y `PokemonQuickPreviewCard` centrado.
  3. Exponer `PokemonQuickPreviewModal` y `PokemonQuickPreviewModalProps` en `src/features/pokemon-detail/components/index.ts` (se re-exportan automáticamente por `src/features/pokemon-detail/index.ts`), manteniendo privados `PokemonQuickPreviewCard` y `.styles.ts`.
- **Criterios de aceptación:**
  - Ningún archivo supera **180 LOC**, `0` `any`, `0` colores hardcodeados, uso exclusivo de `expo-image`, `0` imports directos de `expo-audio`/`expo-haptics` en `components/`, comentarios 100% bilingües EN/ES.

#### `B6-UI-02` — [P1] ✅ COMPLETADO (`de51e85`) — Conectar `onLongPress` + háptica + `PokemonQuickPreviewModal` en Pokédex, Favoritos y Top Tier
- **Jurisdicción:** `src/features/{pokedex,favorites,top-tier}/components/**`
- **Dependencias:** `B6-UI-01`.
- **Archivos en alcance:**
  - `src/features/pokedex/components/{PokemonCard.tsx, PokemonListView.tsx, PokemonListContainer.tsx}`
  - `src/features/favorites/components/{FavoritePokemonCard.tsx, FavoritesView.tsx, FavoritesContainer.tsx}`
  - `src/features/top-tier/components/{TopTierItem.tsx, TopTierView.tsx, TopTierContainer.tsx}`
- **Tareas:**
  1. Añadir prop opcional `onLongPress` y `delayLongPress={350}` (constante nombrada `LONG_PRESS_DELAY_MS = 350`) en:
     - `PokemonCard.tsx` (propagado desde `PokemonListView` ← `PokemonListContainer`).
     - `FavoritePokemonCard.tsx` **exclusivamente en `cardBody`** (nunca en `removeButton`, manteniendo intacto el aislamiento de touchables hermanos).
     - `TopTierItem.tsx` (con `useCallback` interno `() => onLongPress?.(item)` para no romper `React.memo` ni modificar `TOP_TIER_ROW_STRIDE = 92`).
  2. En `PokemonListContainer`, `FavoritesContainer` y `TopTierContainer`:
     - Gestionar estado local `previewPokemon: PokemonSummary | null`.
     - Al dispararse `handleLongPressPokemon`, invocar `triggerMediumImpact()` de `@/shared/platform` y abrir `<PokemonQuickPreviewModal />` importado exclusivamente desde **`@/features/pokemon-detail`**.
     - Conectar `onOpenDetail` cerrando el modal y reutilizando el handler existente de navegación a `/pokemon/[id]`.
- **Criterios de aceptación:**
  - Long press funciona en Pokédex, Favoritos y Top Tier sin disparar navegación; tap normal sigue navegando al detalle y el botón eliminar de Favoritos sigue borrando sin abrir vista rápida ni detalle.
  - `TopTierItem` conserva `TOP_TIER_ROW_STRIDE = 92` y `0` closures inline en `TopTierView.renderItem`.
  - Todos los archivos modificados ≤ **180 LOC**, `0` `any`, `0` deep imports entre features, `100%` comentarios EN/ES.

---

### 5.4 Departamento `05-qa` (*QA & Release Lead*)

#### `B6-QA-01` — [P0] ✅ APROBADO (`docs/audit/10_CYCLE6_QUICK_PREVIEW_QA.md`) — Gate QA de Cierre de Track 1 del Ciclo 6
- **Estado de cierre:** 🟢 **APROBADO** en [10_CYCLE6_QUICK_PREVIEW_QA.md](../audit/10_CYCLE6_QUICK_PREVIEW_QA.md) + **Validación manual en emulador Android completada (2026-12-18)**.
- **Jurisdicción:** `docs/audit/**` (solo lectura en `src/` y `app/`).
- **Dependencias:** `B6-ARCH-01`, `B6-PLAT-01`, `B6-DATA-01`, `B6-UI-01`, `B6-UI-02`.
- **Protocolo de verificación obligatorio:**
  1. **CLI estático:** `npx tsc --noEmit` (**0 errores**) y `npx expo-doctor --verbose` (**18/18 checks**).
  2. **Auditoría arquitectónica y de fronteras:**
     - Confirmar ausencia de `expo-av` en `package.json` y presencia de `expo-audio` + `expo-haptics` encapsulados únicamente en `src/shared/platform/`.
     - Confirmar `0` imports de RN/Expo en `src/features/pokemon-detail/{types,services,hooks}/`, `0` imports directos de `expo-audio`/`expo-haptics` en `src/features/**/components/`.
     - Confirmar que `pokedex`, `favorites` y `top-tier` importan `PokemonQuickPreviewModal` únicamente desde `@/features/pokemon-detail` (`0` deep imports).
     - Confirmar `onLongPress` conectado solo en `cardBody` de `FavoritePokemonCard`, `TOP_TIER_ROW_STRIDE = 92` intacto, ≤ **180 LOC** por componente UI, `0` `any`, `0` colores hardcodeados, `expo-image` exclusivo, paridad **187/187** llaves EN/ES, barrels `.ts` puros y **100%** comentarios EN/ES.
  3. **Suite ejecutable en memoria (Node):**
     - `resolveClassicSpriteUrl`: casos Gen I (`red-blue` transparent/default), Gen II (`gold`/`crystal`), Gen III–VII (`ultra-sun-ultra-moon`), Gen VIII/IX (omite `icons` y usa `sprites.front_default`) y fallback último a `official-artwork`.
     - `resolvePokemonCryUrl`: `legacy` presente (prioriza `legacy`), solo `latest` (usa `latest`), ambos `null`/vacíos (retorna `null`).
     - `apiToPokemonDetail`: verifica `classicSpriteUrl` y `cryUrl` poblados junto con descripción localizada, altura y peso.
  4. **Matriz de validación manual en Android e iOS (Expo Go / Emulador SDK 54):**
     - **Caso 1 (Long Press en Pokédex — ej. Nidoqueen `#031` o Pikachu `#025`):** Mantener presionada la card → vibración háptica, abre Quick Preview Card con **sprite clásico Gen I**, `#ID`, tipos, descripción localizada, peso/altura y **reproduce automáticamente el cry** (en Android).
     - **Caso 2 (Long Press en Favoritos y Top Tier):** Confirmar mismo comportamiento en ambas pantallas sin romper borrado en 1 toque de Favoritos ni scroll `O(1)` de Top Tier.
     - **Caso 3 (Reproducción y limpieza de audio):** Tocar botón de volumen reproduce de nuevo el cry; cerrar el modal (scrim, botón X o Back Android) corta y libera el audio limpiamente; en iOS (donde `.ogg` no es nativo) degrada sin crash.
     - **Caso 4 (Caché compartida + "Ver detalle completo"):** Pulsar `quickPreview.viewDetails` abre `/pokemon/[id]` al instante reutilizando la caché de TanStack Query.
     - **Caso 5 (Idiomas EN/ES y Pokémon Gen VIII/IX + forma alterna):** Verificar descripción localizada, etiquetas traducidas y sprite fallback limpio sin errores 404.
- **Entregable:** Emitir dictamen formal (`APROBADO` / `RECHAZADO`) en `docs/audit/10_CYCLE6_QUICK_PREVIEW_QA.md`.

---

## 6. Criterios Globales del Ciclo 6

Todo track del Ciclo 6 conserva sin excepciones los estándares consolidados de **Dexter**:
- **0 errores** en `npx tsc --noEmit` (`strict: true`, `0` `any`).
- **18/18 checks** en `npx expo-doctor`.
- **Arquitectura Feature-First estricta:** `src/shared/` + `src/features/<feature>/` + barrels `.ts` puros + alias `@/` + pureza de capas.
- **Comentarios bilingües (EN/ES)** e **internacionalización 100% `i18next`** en cada archivo nuevo o modificado.
