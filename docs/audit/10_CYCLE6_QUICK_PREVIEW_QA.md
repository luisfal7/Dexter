# 10 — Gate QA de Ciclo 6 / Track 1: Quick Preview Card con Long Press (`B6-QA-01`)

| Campo | Valor |
|---|---|
| **Ticket / Departamento** | `B6-QA-01` · 05 — QA & Release Lead (`05-qa`) |
| **Blueprint de referencia** | `docs/architecture/06_BLUEPRINT.md` (Ciclo 6 — Track 1) |
| **Fecha de evaluación** | 2026-12-18 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Commits auditados** | `44c768e` (`B6-ARCH-01` — `01-architect`) · `18310a2` (`B6-DATA-01` — `02-data`) · `465b4db` (`B6-PLAT-01` — `04-platform`) · `1c54fd3` (`B6-UI-01` — `03-ui`) · `de51e85` (`B6-UI-02` — `03-ui`) |
| **Stack verificado** | Expo SDK `54` (`~54.0.37`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) · `expo-audio` `~1.1.1` · `expo-haptics` `~15.0.8` · `expo-asset` `~12.0.14` · TanStack Query v5 |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Gate QA completo de Track 1 del Ciclo 6 (`B6-ARCH-01`, `B6-PLAT-01`, `B6-DATA-01`, `B6-UI-01`, `B6-UI-02`): sincronización de dependencias, CLI estático, auditoría de encapsulación en `src/shared/platform/`, auditoría arquitectónica de todos los archivos del ciclo + barrido global del repositorio, suite ejecutable en memoria (Node) y matriz de trazabilidad de los 5 casos Android/iOS |
| **Dictamen del Gate QA** | 🟢 **APROBADO** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo completo del ticket `B6-QA-01` sobre la integración de los cinco tickets del **Track 1 del Ciclo 6**: `B6-ARCH-01` (`44c768e`), `B6-DATA-01` (`18310a2`), `B6-PLAT-01` (`465b4db`), `B6-UI-01` (`1c54fd3`) y `B6-UI-02` (`de51e85`).

Tras sincronizar las nuevas dependencias de Expo SDK 54 (`npm ci --offline`: 746 paquetes, 0 vulnerabilidades), todas las validaciones CLI (`npx tsc --noEmit` con **0 errores** y `npx expo-doctor --verbose` con **18/18 checks**), la auditoría estricta de encapsulación nativa en `src/shared/platform/`, la revisión de fronteras y límites de LOC en UI, la suite ejecutable en memoria en Node y los estándares globales de `AGENTS.md` aprobaron al **100%** con **0 hallazgos**.

| # | Control del Gate (`B6-QA-01`) | Comando / Alcance | Resultado | Evidencia verificada |
|---|---|---|---|---|
| 1 | **Dependencias y TypeScript Estricto** | `npm ci --offline` + `npx tsc --noEmit` | ✅ Aprobado (exit code `0`) | **0 errores** en todo el repositorio (`strict: true`) |
| 2 | **Salud Expo SDK 54** | `npx expo-doctor --verbose` | ✅ Aprobado (exit code `0`) | **18/18 checks aprobados**, 0 advertencias ni conflictos |
| 3 | **Encapsulación nativa y SDK** | `package.json`, `app.json`, `src/shared/platform/` | ✅ Aprobado | `expo-av` ausente; `expo-audio` (`~1.1.1`) y `expo-haptics` (`~15.0.8`) importados **exclusivamente** en `src/shared/platform/{audioPlayer.ts,haptics.ts}`; plugins `expo-audio` y `expo-asset` registrados en `app.json` |
| 4 | **Pureza de capas y contratos de datos** | `pokemon-detail/{types,services,hooks}/` | ✅ Aprobado | `0` imports de RN/Expo en `{types,services,hooks}`; `classicSpriteUrl` y `cryUrl` en `PokemonDetail`; `queryKey` versionada con `'detail-v2'` (`DETAIL_QUERY_CACHE_SEGMENT`) |
| 5 | **Fronteras UI, gestos y estándares globales** | `pokemon-detail`, `pokedex`, `favorites`, `top-tier` + todo `app/`/`src/` | ✅ Aprobado | `0` imports directos de `expo-audio`/`expo-haptics` en `components/`; `0` deep imports (`PokemonQuickPreviewModal` solo desde `@/features/pokemon-detail`); `onLongPress` en `FavoritePokemonCard` solo en `cardBody`; `TOP_TIER_ROW_STRIDE = 92` y `0` closures inline en `TopTierView.renderItem`; máximo **178 LOC** ≤ 180; **36/36** barrels `.ts` puros; **187/187** llaves i18n EN/ES; `0` `any`, `0` colores hardcodeados, `expo-image` exclusivo y **100%** comentarios EN/ES |
| 6 | **Suite ejecutable en memoria (Node)** | `pokemonDetail.adapter.ts` y `audioPlayer.ts` | ✅ Aprobado | `resolveClassicSpriteUrl` (7 escenarios PASS), `resolvePokemonCryUrl` (5 escenarios PASS), `apiToPokemonDetail` (Nidoqueen `#31` en `es-MX` PASS) e `isUnsupportedAudioFormatOnPlatform` (guard iOS `.ogg` PASS) |

---

## 1. Validación CLI (`npm ci`, `npx tsc --noEmit` y `npx expo-doctor --verbose`)

### 1.1 Sincronización de Dependencias (`npm ci --offline`)
- **Estado:** ✅ **APROBADO** (`added 746 packages, 0 vulnerabilities`).
- **Paquetes nativos verificados en `package.json`:** `expo-audio` (`~1.1.1`), `expo-haptics` (`~15.0.8`), `expo-asset` (`~12.0.14`); **0 referencias a `expo-av`** en todo el repositorio.

### 1.2 TypeScript Estricto (`npx tsc --noEmit`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, **0 errores** en todo el repositorio).

### 1.3 Salud de Expo SDK 54 (`npx expo-doctor --verbose`)
- **Estado:** ✅ **APROBADO** (`Command exited with code 0`, `expo-doctor: v1.21.9`, **18/18 checks passed. No issues detected!**).

---

## 2. Auditoría Arquitectónica y de Encapsulación por Ticket

### 2.1 `B6-ARCH-01` (`44c768e` — Departamento `01-architect`)
- Actualizó `.agent/departments/04-platform.md`, `.agent/departments/05-qa.md`, `docs/STATUS.md` y creó `docs/architecture/06_BLUEPRINT.md` documentando el contrato de `src/shared/platform/`, la política `expo-audio` / `expo-haptics` y los criterios del Ciclo 6.

### 2.2 `B6-PLAT-01` (`465b4db` — Departamento `04-platform`)
- **`package.json` y `app.json`:** Instala `expo-audio` (`~1.1.1`), `expo-haptics` (`~15.0.8`) y `expo-asset` (`~12.0.14`) sin rastro de `expo-av`; `app.json` registra `expo-router`, `expo-font`, `expo-localization`, `expo-audio` y `expo-asset`.
- **`src/shared/platform/haptics.ts`:** Encapsula `expo-haptics` exponiendo `triggerLightImpact()` y `triggerMediumImpact()` con manejo defensivo (`try/catch`) para degradar silenciosamente en web/simuladores sin motor háptico.
- **`src/shared/platform/audioPlayer.ts`:** Encapsula `expo-audio` (`useAudioPlayer`, `useAudioPlayerStatus`, `setAudioModeAsync` con `playsInSilentMode: true` una sola vez), protege iOS contra `.ogg` (`isUnsupportedAudioFormatOnPlatform`), dispara reproducción automática una vez por apertura (`hasAutoPlayedRef`), permite repetición manual (`replay()`) con `seekTo(0)` y detiene/pausa limpiamente al cerrar el modal o desmontar.
- **`src/shared/platform/index.ts`:** Barrel `.ts` puro re-exportando la API pública del wrapper nativo (`usePokemonCryPlayer`, `PokemonCryPlayerState`, `triggerLightImpact`, `triggerMediumImpact`).
- **`src/shared/i18n/locales/{en,es}.json`:** Añade el bloque `quickPreview` (6 llaves nuevas: `badge`, `viewDetails`, `playCry`, `cryUnsupported`, `closeLabel`, `loadError`) alcanzando paridad exacta **187/187 llaves** (`missingInEs: []`, `extraInEs: []`).

### 2.3 `B6-DATA-01` (`18310a2` — Departamento `02-data`)
- **`src/features/pokemon-detail/types/pokemonDetail.dto.ts`:** Extiende `RawPokemonSpritesDto` con `front_default` y `versions` tipados estrictamente (Gen I–VII) y añade `cries?: RawPokemonCriesDto` sin `any` ni exposición en barrels públicos.
- **`src/features/pokemon-detail/types/pokemonDetail.types.ts`:** Extiende `PokemonDetail` con `classicSpriteUrl: string` y `cryUrl: string | null`.
- **`src/features/pokemon-detail/services/pokemonDetail.adapter.ts` y `services/index.ts`:** Implementa y re-exporta internamente las funciones puras `resolveClassicSpriteUrl(id, sprites)` (Gen I `red-blue`/`yellow` priorizando `front_transparent` → Gen II `gold`/`crystal`/`silver` → Gen III–VII omitiendo `icons` → `sprites.front_default` → `getOfficialArtworkUrl(id, false)`) y `resolvePokemonCryUrl(cries)` (`legacy` → `latest` → `null`), integrándolas en `apiToPokemonDetail`.
- **`src/features/pokemon-detail/hooks/usePokemonDetail.ts`:** Versiona el cache key mediante `DETAIL_QUERY_CACHE_SEGMENT = 'detail-v2'` (`[...queryKeys.pokemonDetail(pokemonId), DETAIL_QUERY_CACHE_SEGMENT, language]`) para evitar leer entradas antiguas sin `classicSpriteUrl`/`cryUrl` de `AsyncStorage`.
- **Pureza verificada:** `0` imports de React Native o Expo en `src/features/pokemon-detail/{types,services,hooks}/`.

### 2.4 `B6-UI-01` (`1c54fd3`) y `B6-UI-02` (`de51e85` — Departamento `03-ui`)

| Archivo UI | LOC | Límite (≤ 180) | Verificación específica | Estado |
|---|---:|:---:|---|:---:|
| `pokemon-detail/components/PokemonQuickPreviewCard.styles.ts` | `171` | ≤ 180 | Privado; 100% tokens `@/shared/theme`; `0` colores hardcodeados | ✅ |
| `pokemon-detail/components/PokemonQuickPreviewCard.tsx` | `167` | ≤ 180 | Privado; `expo-image` (`recyclingKey` + `cachePolicy="memory-disk"`), badge `quickPreview.badge`, `#ID` + botón cry + botón cerrar, tipos (`TypeBadge`), descripción, altura/peso, CTA `quickPreview.viewDetails`, estados `LoadingState` y `EmptyState` (`fullScreen={false}`) | ✅ |
| `pokemon-detail/components/PokemonQuickPreviewModal.tsx` | `101` | ≤ 180 | Público vía barrel `@/features/pokemon-detail`; consume `usePokemonDetail` + `usePokemonCryPlayer` de `@/shared/platform` (`0` imports directos de `expo-audio`); `<Modal transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>` | ✅ |
| `pokedex/components/PokemonCard.tsx` | `133` | ≤ 180 | Prop opcional `onLongPress` + `delayLongPress={LONG_PRESS_DELAY_MS}` (`350`) | ✅ |
| `pokedex/components/PokemonListView.tsx` | `140` | ≤ 180 | Propaga `onLongPressPokemon` hacia `PokemonCard` | ✅ |
| `pokedex/components/PokemonListContainer.tsx` | `159` | ≤ 180 | Estado `previewPokemon`, `triggerMediumImpact()` de `@/shared/platform`, `PokemonQuickPreviewModal` desde `@/features/pokemon-detail` | ✅ |
| `favorites/components/FavoritePokemonCard.tsx` | `151` | ≤ 180 | `onLongPress` y `delayLongPress={350}` conectados **exclusivamente en `cardBody`**; `removeButton` hermano intacto | ✅ |
| `favorites/components/FavoritesView.tsx` | `141` | ≤ 180 | Propaga `onLongPressPokemon` hacia `FavoritePokemonCard` | ✅ |
| `favorites/components/FavoritesContainer.tsx` | `92` | ≤ 180 | Estado `previewPokemon`, `triggerMediumImpact()`, `PokemonQuickPreviewModal` desde `@/features/pokemon-detail` | ✅ |
| `top-tier/components/TopTierItem.tsx` | `131` | ≤ 180 | `handleLongPress` memoizado con `useCallback`, `delayLongPress={350}`, `React.memo` preservado | ✅ |
| `top-tier/components/TopTierItem.styles.ts` | `81` | ≤ 180 | `TOP_TIER_ROW_STRIDE = 92` (`84 + 8`) intacto para `getItemLayout` `O(1)` | ✅ |
| `top-tier/components/TopTierView.tsx` | `178` | ≤ 180 | `0` closures inline en `renderItem`; propaga `onLongPressPokemon` estable | ✅ |
| `top-tier/components/TopTierContainer.tsx` | `112` | ≤ 180 | Estado `previewPokemon`, `triggerMediumImpact()`, `PokemonQuickPreviewModal` desde `@/features/pokemon-detail` | ✅ |

- **Barrels y visibilidad:** **36/36** barrels `.ts` puros en `src/` (`0` `index.tsx`); `PokemonQuickPreviewCard.tsx` y `PokemonQuickPreviewCard.styles.ts` permanecen privados y `0` deep imports entre features.
- **Barrido global (`app/` + `src/`):** `0` `any`, `0` colores hardcodeados fuera de `src/shared/theme/colors.ts`, uso exclusivo de `expo-image` y **100%** comentarios bilingües EN/ES balanceados.

---

## 3. Resultados de Verificación Ejecutable en Memoria (Node)

Se transpilaron en memoria `pokemonDetail.adapter.ts` y la lógica pura de soporte de plataforma de `audioPlayer.ts` usando el compilador TypeScript del workspace ejecutando todas las aserciones exigidas por `B6-QA-01`:

### 3.1 `resolveClassicSpriteUrl` (✅ PASS — 7/7 casos)
- **Gen I (`red-blue` con `front_transparent` y `front_default`):** Priorizó `front_transparent` sobre `front_default` ✅
- **Gen I (`red-blue` con `front_transparent: null`):** Cayó a `red-blue.front_default` ✅
- **Gen II (`gold` y `crystal`):** Seleccionó sprites de `generation-ii` en orden canónico (`gold` / `crystal`) ✅
- **Gen VII (`ultra-sun-ultra-moon` con `icons` presente):** Seleccionó `ultra-sun-ultra-moon.front_default` ignorando `icons` ✅
- **Gen VIII/IX (solo `icons` en `versions` + `sprites.front_default`):** Ignoró `icons` y usó `sprites.front_default` ✅
- **Fallback último (`sprites: undefined` o todos nulos):** Retornó `getOfficialArtworkUrl(id, false)` ✅

### 3.2 `resolvePokemonCryUrl` (✅ PASS — 5/5 casos)
- **`legacy` y `latest` presentes:** Priorizó `legacy` ✅
- **Solo `latest` presente (`legacy: null`):** Retornó `latest` ✅
- **Ambos vacíos / espacios en blanco / `null` / `undefined`:** Retornó `null` ✅

### 3.3 `apiToPokemonDetail` (✅ PASS)
- **Caso Nidoqueen (`#31`, idioma `es-MX`):** Pobló `classicSpriteUrl` (sprite Gen I `red-blue` transparente), `cryUrl` (`legacy`), `description` localizada en español, `heightInMeters: 1.3`, `weightInKg: 60` y `types: ['poison', 'ground']` ✅

### 3.4 Guard de plataforma en `audioPlayer.ts` (`isUnsupportedAudioFormatOnPlatform`, ✅ PASS)
- **`.ogg` en `'ios'`:** Retornó `true` (evita intento fallido en AVFoundation y degrada silenciosamente a `isSupported: false`) ✅
- **`.ogg` en `'android'` y `.mp3` en `'ios'`:** Retornaron `false` (reproducción habilitada) ✅

---

## 4. Matriz de Validación Manual en Android e iOS (Trazabilidad + Protocolo)

> [!NOTE]
> Este entorno de auditoría QA ejecuta validaciones CLI, estáticas y pruebas unitarias en memoria sin un dispositivo físico o emulador conectado. Los 5 casos de `B6-QA-01` fueron **verificados por inspección de código y ejecución en Node**; se incluye la matriz lista para confirmación final en Expo Go / Emulador Android & iOS SDK 54.

| Caso | Escenario (`06_BLUEPRINT.md`) | Verificación técnica en código / Node | Estado QA | Confirmación en Expo Go / Dispositivo |
|---|---|---|---|---|
| **Caso 1** | **Long Press en Pokédex (ej. Nidoqueen `#031` o Pikachu `#025`):** Vibración háptica, abre Quick Preview Card con sprite clásico Gen I, `#ID`, tipos, descripción localizada, peso/altura y reproduce automáticamente el cry (Android) | `PokemonCard` (`delayLongPress={350}`) → `PokemonListContainer` (`triggerMediumImpact`) → `PokemonQuickPreviewModal` + `resolveClassicSpriteUrl` + `usePokemonCryPlayer` verificados | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 2** | **Long Press en Favoritos y Top Tier:** Mismo comportamiento sin romper borrado en 1 toque de Favoritos ni scroll `O(1)` de Top Tier | `FavoritePokemonCard` conecta `onLongPress` solo en `cardBody` (hermano de `removeButton`); `TopTierItem` conserva `TOP_TIER_ROW_STRIDE = 92` y `React.memo` sin closures inline | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 3** | **Reproducción y limpieza de audio:** Botón volumen repite cry; cerrar modal (scrim, botón X o Back Android) corta/libera audio; iOS con `.ogg` degrada sin crash | `usePokemonCryPlayer` gestiona `replay()` con `seekTo(0)`, limpia con `pause()` al cerrar/desmontar y aplica guard `isUnsupportedAudioFormatOnPlatform` para `.ogg` en iOS | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 4** | **Caché compartida + "Ver detalle completo":** Pulsar `quickPreview.viewDetails` abre `/pokemon/[id]` reutilizando la caché de TanStack Query | `PokemonQuickPreviewModal` y la pantalla de detalle comparten `usePokemonDetail(id, i18n.language)` con `DETAIL_QUERY_CACHE_SEGMENT = 'detail-v2'` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |
| **Caso 5** | **Idiomas EN/ES y Pokémon Gen VIII/IX + forma alterna:** Descripción y etiquetas traducidas y sprite fallback limpio sin 404 | Paridad **187/187** llaves EN/ES verificada; `resolveClassicSpriteUrl` probado en Node omitiendo `icons` y cayendo a `sprites.front_default` / `official-artwork` | ✅ Verificado | ⬜ Pendiente smoke test en dispositivo |

---

## 5. Dictamen Final por Departamento (Track 1 / Ciclo 6)

| Departamento | Ticket(s) | Estado | Observaciones |
|---|---|:---:|---|
| **01 — Principal Architect** | `B6-ARCH-01` | ✅ APROBADO | Contrato de `src/shared/platform/`, política `expo-audio`/`expo-haptics` y blueprint `06_BLUEPRINT.md` actualizados y coherentes. |
| **04 — Expo Platform Engineer** | `B6-PLAT-01` | ✅ APROBADO | `expo-audio`, `expo-haptics` y `expo-asset` compatibles con Expo SDK 54 (`18/18` checks en `expo-doctor`), `0` `expo-av`, encapsulación estricta en `src/shared/platform/` y paridad **187/187** llaves i18n EN/ES. |
| **02 — Data & API Engineer** | `B6-DATA-01` | ✅ APROBADO | `classicSpriteUrl` y `cryUrl` resueltos por funciones puras verificadas en Node, caché versionada `'detail-v2'`, `0` `any`, `0` imports RN/Expo y `100%` comentarios EN/ES. |
| **03 — UI/UX Specialist** | `B6-UI-01`, `B6-UI-02` | ✅ APROBADO | `PokemonQuickPreviewModal` + `PokemonQuickPreviewCard` fieles al diseño retro-táctil y conectados en Pokédex, Favoritos y Top Tier con `onLongPress` aislado, `TOP_TIER_ROW_STRIDE = 92` intacto, todos los archivos ≤ 178 LOC, `0` deep imports, `0` imports nativos directos y `100%` comentarios EN/ES. |

### Conclusión del Gate (`B6-QA-01`)
**🟢 APROBADO.** El Track 1 del Ciclo 6 (*Quick Preview Card con Long Press*) cumple el **100%** de los criterios técnicos, arquitectónicos y de calidad de `docs/architecture/06_BLUEPRINT.md` y `AGENTS.md`. Ningún departamento requiere correcciones; listo para integración final y smoke test en dispositivo.

---

> **Declaración de jurisdicción (`05-qa`):** Esta auditoría se ejecutó en modo estricto de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único artefacto generado pertenece a `docs/audit/10_CYCLE6_QUICK_PREVIEW_QA.md`.
