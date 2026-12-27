# Reporte de Auditoría QA — Ciclo 24 (Integración Orgánica de Formas Especiales y Variantes de Pokémon) (`B24-QA-01`)

- **Fecha:** 2026-12-26
- **Departamento:** `05-qa` (QA & Release Lead)
- **Rama auditada:** `dept/qa` (alineada con `main` en `e4bb5e8`)
- **Ticket:** `B24-QA-01` — Gate QA de Cierre del Ciclo 24 (`docs/architecture/24_BLUEPRINT.md`)
- **Línea base comparada:** `blueprint-23-complete`
- **Commits auditados del Ciclo 24:**
  - `18546b5` — `docs(architect): add Cycle 24 Pokemon special forms blueprint (B24)` (`01-architect`)
  - `809dd71` — `feat(platform): add WCAG formSelector theme tokens and special forms i18n keys (B24-PLAT-01)` (`04-platform`)
  - `381de8c` — `feat(data): add special forms curation, short labels, and decoupled species-v1/detail-v8 cache (B24-DATA-01)` (`02-data`)
  - `e4bb5e8` — `feat(ui): add PokemonFormSelector in Hero with reactive in-place switching and Favorites form formatting (B24-UI-01)` (`03-ui`)
- **Dictamen Final del Ciclo 24:** 🟢 **APROBADO** (`0` hallazgos bloqueantes)

---

## 1. Resumen Ejecutivo

El Ciclo 24 (`B24-DATA-01` + `B24-PLAT-01` + `B24-UI-01`) integra el descubrimiento y cambio orgánico **in-place** de todas las **formas especiales y variantes funcionales** de cada Pokémon (Regionales, Megas, Primigenias, Gigantamax/Eternamax y formas de combate/estado) dentro de la misma pantalla de Detalle (`/pokemon/[id]`), sin apilar rutas (`0` `router.push`), con **`0` peticiones HTTP extra** al abrir Detalle, **`0` mapas estáticos nuevos**, **`0` dependencias npm nuevas**, **`0` ruido visual** en el `~80%+` de Pokémon sin variantes y **contraste WCAG 2.1 AA (`≥ 4.5:1`)** garantizado sobre los 18 fondos de tipo en Claro y Oscuro.

Todos los controles técnicos del Gate QA aprobaron sin hallazgos bloqueantes:
- **Salud CLI, alcance y cero dependencias nuevas:** `npx tsc --noEmit` (`0` errores), `npx -y expo-doctor --verbose` (`18/18 checks passed`), **`0` dependencias npm nuevas**, **`0` mapas estáticos nuevos**, **`0` cambios en `app/**`** y **`0` cambios en `src/features/pokedex/**`** (`PokemonCard` 3D intacta) desde `blueprint-23-complete`.
- **Auditoría AST global (`331` archivos, `117` `.tsx`) e i18n (`672/672`):** Paridad estricta **`672 / 672` × 10 idiomas** (`4/4` llaves nuevas consumidas literalmente, `0` vacías, `0` huérfanas, `{{form}}` exacto en `switchHint` y `loadingForm`); **51/51 barrels `.ts` puros**, `0` deep imports, `0` ciclos DAG, `0` `@/features/*` en `src/shared/**`, `0` RN/Expo en `02-data`, `0` `any`, `0` `StyleSheet.create` estáticos con `colors`/`shadows`, `0` colores/textos JSX hardcodeados, `0` archivos UI > `180` LOC y `100%` comentarios EN/ES.
- **Contrato de navegación, caché `v8`/`species-v1`, paralaje y Android Fabric:** `0` `router.push` en cambio de forma, `species-v1` vía `queryClient.ensureQueryData`, `detail-v8` alineado en `usePokemonDetail`, `useComparePokemon` y `useIvReverseCalculator`, `keepPreviousData` opt-in (`false` por defecto protegiendo `PokemonQuickPreviewModal`), `PokemonFormSelector` privado con `elevation: 0` y `null` para `≤ 1` forma, `MIN_VISIBLE_HEADER_WITH_FORMS = 442` con fade + `pointerEvents` cutoff, `#speciesId` en Hero/Quick Preview/Evolution y `formatPokemonFormName` en `FavoritePokemonCard` y `HomeFavoriteCard`.
- **Suites offline y no-regresión (`58/58 PASS`, `0` HTTP):** Curaduría (`22/22` especies críticas + invariantes), etiquetas cortas (`34/34` slugs), WCAG 2.1 AA con mezcla alfa real (`38/38` pares `≥ 4.5:1`: Light inactivo mín. `5.30:1`, Dark inactivo mín. `6.20:1` en 8-bit sRGB, activos `11.72:1` / `15.25:1` AAA) y no-regresión completa de Ciclos 15–23.

---

## 2. Verificación CLI, Alcance y Dependencias

| Control | Comando / Evidencia | Resultado | Estado |
| :--- | :--- | :--- | :---: |
| Compilación TypeScript | `npx tsc --noEmit` | Exit `0` — `0` errores en todo el proyecto | ✅ |
| Salud Expo SDK 54 | `npx -y expo-doctor --verbose` (`v1.21.9`) | `18/18 checks passed. No issues detected!` | ✅ |
| Dependencias y config nativa | `git diff blueprint-23-complete..HEAD --stat` | `32` archivos tocados — **`0` cambios en `package.json`, `package-lock.json` ni `app.json`** | ✅ |
| Aislamiento y cero mapas estáticos | `git diff blueprint-23-complete..HEAD --stat` | **`0` cambios en `app/**`**, **`0` cambios en `src/features/pokedex/**`** (`PokemonCard` 3D intacta), **`0` mapas estáticos nuevos** | ✅ |

---

## 3. Auditoría AST Global, i18n (`672/672`), Caché `detail-v8`, Paralaje y Android Fabric

### 3.1 Invariantes Globales (`331` archivos, `117` `.tsx`)

| Invariante auditada | Resultado | Estado |
| :--- | :--- | :---: |
| Paridad multi-idioma (`10` diccionarios JSON) | **672 / 672** llaves hoja idénticas (`0` faltantes/sobrantes, `0` vacías, `0` huérfanas, **`4/4`** llaves nuevas en `pokemonDetail.forms.*` consumidas literalmente en `PokemonFormSelector.tsx`, placeholders `{{form}}` exactos en `switchHint` y `loadingForm` en los 10 idiomas) | ✅ |
| Barrels `.ts` puros y privacidad | **51 / 51** `index.ts` (`0` `index.tsx`); `PokemonFormSelector` permanece privado en `src/features/pokemon-detail/components/` | ✅ |
| Grafo DAG y fronteras departamentales | `0` ciclos DAG · **`0` imports de `@/features/*` en `src/shared/**`** · `0` deep imports · `0` imports de RN/Expo en `02-data` (incluido `src/shared/api/`) | ✅ |
| Cobertura reactiva de tema | **`0`** `StyleSheet.create` estáticos con `colors`/`shadows` y **`0`** imports estáticos de `colors`/`shadows` en UI | ✅ |
| Límites LOC en archivos UI tocados/creados (`≤ 180` LOC) | **`0` archivos UI > `180` LOC:** `usePokemonDetailParallax.ts` (`176`), `PokemonDetailView.tsx` (`173`), `PokemonDetailTabContent.tsx` (`155`), `PokemonDetailContainer.tsx` (`147`), `PokemonFormSelector.tsx` (`146`), `PokemonQuickPreviewCard.tsx` (`146`), `HomeFavoriteCard.tsx` (`145`), `FavoritePokemonCard.tsx` (`131`), `PokemonFormSelector.styles.ts` (`70`) | ✅ |
| Tipado, colores/textos JSX (AST) y comentarios | `0` `any` · `0` colores hardcodeados en UI/app · `0` textos JSX visibles hardcodeados (AST) · uso exclusivo de `expo-image` · `100%` comentarios bilingües EN/ES | ✅ |

### 3.2 Contrato de Navegación, Caché, Paralaje y Coherencia Transversal

| Requisito del Blueprint 24 | Evidencia verificada en código | Estado |
| :--- | :--- | :---: |
| Cambio in-place (`0` `router.push`) y resiliencia ante error | `PokemonDetailContainer.tsx`: `handleSelectForm` solo actualiza estado local `selectedFormId`/`pendingFormId` (`0` llamadas a `router.push`), `useEffect` sobre `resolvedId` resetea overrides al cambiar de especie por ruta, y `if (isError)` revierte `selectedFormId` limpiamente | ✅ |
| Caché desacoplada `species-v1` + alineación `detail-v8` | `usePokemonDetail.ts` resuelve `species-v1` vía `queryClient.ensureQueryData` (`0` GET extra a `/pokemon-species/` al alternar variantes). Constantes de ejecución alineadas a `'detail-v8'` en `usePokemonDetail.ts`, `useComparePokemon.ts` y `useIvReverseCalculator.ts` *(observación cosmética no bloqueante: 2 comentarios internos en `useIvReverseCalculator.ts` aún mencionan el texto `detail-v7`)* | ✅ |
| `keepPreviousData` opt-in | `usePokemonDetail.ts` aplica `options?.keepPreviousData ?? false`; `PokemonQuickPreviewModal.tsx` no lo activa (protegido contra flashes del Pokémon previo); solo `PokemonDetailContainer.tsx` pasa `{ keepPreviousData: true }` | ✅ |
| `PokemonFormSelector` y Android Fabric | Retorna `null` si `varieties.length <= 1`, usa `elevation: 0` estricto (`FORM_SELECTOR_HEIGHT = 48`), `nestedScrollEnabled` y auto-centrado animado `centerChip` | ✅ |
| Paralaje `usePokemonDetailParallax` | `MIN_VISIBLE_HEADER_WITH_FORMS = 442` aplicado solo si `hasFormSelector === true`; desvanece `opacity: 1 → 0` (`FORM_SELECTOR_FADE_DISTANCE = 72`) y corta `pointerEvents={isFormSelectorInteractive ? 'auto' : 'none'}` (`FORM_SELECTOR_TOUCH_CUTOFF = 48`) antes de `topNav` | ✅ |
| Coherencia transversal | `#speciesId` en `PokemonDetailView` (`PokemonHeader`) y `PokemonQuickPreviewCard`; `currentPokemonId={pokemon.speciesId}` en `PokemonDetailTabContent` (`PokemonEvolution`); `formatPokemonFormName(pokemon.name)` en `FavoritePokemonCard` y `HomeFavoriteCard` | ✅ |

---

## 4. Suites Unitarias, Certificación WCAG Alfa y No-Regresión (`58/58 PASS`, `0` HTTP)

### 4.1 Curaduría (`curatePokemonVarieties` / `isExcludedPokemonVariety`) — `22 / 22` Escenarios + Invariantes PASS
- **22 especies críticas certificadas:** Charizard (`4`), Marowak (`2`, excl. `marowak-totem`), Koraidon (`1`, excl. 4 ride builds), Miraidon (`1`, excl. 4 ride modes), Pikachu (`2`, excl. 6 cosplay + 8 caps + `starter`), Eevee (`2`, excl. `starter`), Greninja (`2`, excl. `battle-bond`), Rockruff (`1`, excl. `own-tempo`), Zygarde (`3`: `50%`, `10%`, `Complete`, excl. 2 `power-construct`), Minior (`8`: Red Meteor + 7 Cores, excl. 6 meteors duplicados), Deoxys (`4`), Rotom (`6`), Giratina (`2`), Shaymin (`2`), Lycanroc (`3`), Necrozma (`4`), Urshifu (`4`), Calyrex (`3`), Ogerpon (`4`), Terapagos (`3`), Tauros (`4`) y Bulbasaur (`1`).
- **Invariantes certificadas:** `is_default` siempre en índice `0` (incluso si llega al final del DTO), deduplicación por `id`, descarte de URLs inválidas y preservación defensiva cuando el usuario entra directamente por un `activePokemonId` excluido (ej. `marowak-totem` `#10149`).

### 4.2 Etiquetas Cortas (`formatPokemonFormShortLabel`) — `34 / 34` Slugs PASS
- Base forms retornan `null` (`charizard`, `ho-oh`, `porygon-z`, `mr-mime`).
- Sufijos simples, Zygarde (`50%`, `10%`, `Complete`), riders (`Ice Rider`, `Shadow Rider`), formas compuestas (`urshifu-rapid-strike-gmax` → `Rapid Strike · Gigantamax`, `darmanitan-galar-zen` → `Galarian · Zen`, `tauros-paldea-aqua-breed` → `Paldean · Aqua Breed`, `toxtricity-amped-gmax` → `Amped · Gigantamax`) y especies con guion (`mr-mime-galar` → `Galarian`, `farfetchd-galar` → `Galarian`): **34/34 PASS**.

### 4.3 Certificación Matemática WCAG 2.1 AA con Mezcla Alfa (`colors.formSelector`) — `38 / 38` Pares PASS

| Grupo evaluado (`colors.formSelector`) | Pares certificados | Contraste mínimo verificado | Estándar | Estado |
| :--- | :---: | :---: | :---: | :---: |
| Light inactivo (`chipText` sobre `chipBg` compuesto en 18 `colors.types.*`) | `18 / 18` | **`5.30:1`** *(peor caso: Electric `#FFD86F`)* | `≥ 4.5:1` (AA+) | ✅ PASS |
| Dark inactivo (`chipText` sobre `chipBg` compuesto en 18 `colors.types.*`) | `18 / 18` | **`6.20:1`** *(8-bit sRGB redondeado / `6.22:1` continuo sobre Electric `#FFD86F`)* | `≥ 4.5:1` (AA+) | ✅ PASS |
| Light activo (`#303943` sobre `#FFFFFF`) | `1 / 1` | **`11.72:1`** | `> 11:1` (AAA) | ✅ PASS |
| Dark activo (`#F4F6F8` sobre `#1C1F24`) | `1 / 1` | **`15.25:1`** | `> 11:1` (AAA) | ✅ PASS |

### 4.4 Resumen Completo de Suites Offline y No-Regresión Ciclos 15–24 (`58/58 PASS`, `0` HTTP)

| Suite ejecutada | Cobertura validada | Resultado | Red |
| :--- | :--- | :---: | :---: |
| **Ciclo 24 + No-regresión Ciclos 22–23** | Curaduría (`22` especies + invariantes), `formatPokemonFormShortLabel` (`34/34`), WCAG alfa `formSelector` (`38/38`), y no-regresión `PokemonCard` 3D + `TopTier` (`1,347` IDs × Light/Dark, `formatPokemonFormName`, `sortTopTierPokemon`). | **5/5 PASS** | `0` HTTP |
| **Ciclo 21 — Home Contraste & Paleta** | `getTypeCardContrastTone`, `typeCardSurfaces` (18 tipos Light/Dark) y `quickAccess` (6 destinos). | **6/6 PASS** | `0` HTTP |
| **Ciclo 20 — Floating Tab Bar & National Dex** | `adaptSearchIndexToNationalPokedex`, `usePokemonList({ mode: 'national' })`, `evaluateTabBarScrollStep` y `resolveActiveRootTab`. | **5/5 PASS** | `0` HTTP |
| **Ciclo 19 — Tema, Persistencia y `WeakMap`** | Resolución 3 estados, inmunidad overrides, recuperación ante corrupción, caché `WeakMap` y `createShadows`. | **6/6 PASS** | `0` HTTP |
| **Ciclo 18 — `IV Check` Tracks 1, 2 y 3** | Juez Rápido (`9/9`), Deducción Inversa + 25 Naturalezas + Shedinja (`8/8`) y UX `IV Check` (`5/5`). | **22/22 PASS** | `0` HTTP |
| **Ciclo 17 — Clasificador de Noticias** | `40` titulares en `9` idiomas × `8` temas, multi-tema y anti-falsos-positivos. | **7/7 PASS** | `0` HTTP |
| **Ciclos 15–16 — Comparativa, Favoritos y Buscador** | Singleton `useCompareStore`, idempotencia Favoritos/Comparar, renumeración `1–5` y límite `5`. | **7/7 PASS** | `0` HTTP |
| **Total acumulado** | **Ciclo 24 + no-regresión Ciclos 15–23** | **58/58 PASS** | **`0` HTTP** |

---

## 5. Matriz de Validación Manual Obligatoria en Emulador (`M1–M9` — Android + iOS · Claro y Oscuro)

| # | Escenario de prueba | Plataforma / Tema | Resultado esperado |
| :-: | :--- | :--- | :--- |
| **M1** | **Cero ruido sin variantes:** abrir Bulbasaur (`#001`) y Koraidon (`#1007`) desde Pokédex | Android & iOS · Claro/Oscuro | El selector de formas **no aparece**; layout, paralaje y `1 of N` idénticos al Ciclo 23 (Koraidon excluye los 4 modos de montura). |
| **M2** | **Cambio multi-forma sin `router.push`:** abrir Charizard (`#006`), cambiar `Original → Mega X → Mega Y → Gigantamax` y pulsar `←` una sola vez | Android & iOS · Claro/Oscuro | Hero actualiza color/tipos (Fuego/Volador → Fuego/Dragón), sprites resetean a `1 of N`, `#ID` sigue en `#006`, título muestra `Charizard (Mega X)`, y un solo toque en `←` vuelve directo al listado de origen. |
| **M3** | **Preservación de pestaña + `isShiny`:** en Charizard activar `☀` (Shiny), ir a pestaña `Stats`, alternar entre `Original`, `Mega X` y `Mega Y`; repetir en `Moves` y `About` | Android · Claro/Oscuro | Permanece en `Stats` (o `Moves`/`About`), conserva modo Shiny activo, actualiza barras de stats, tabla de debilidades, habilidades (`Blaze` → `Tough Claws` → `Drought`) y movimientos sin parpadeo ni pantalla blanca; volver a una forma visitada es instantáneo (`0` HTTP). |
| **M4** | **Entrada bidireccional `10001+`:** abrir `Rayquaza (Mega)` (`10079`) desde **Top Tier** y `Marowak (Alolan)` (`10115`) desde **Types (Ghost/Fire)** | Android · Claro/Oscuro | Hero muestra `#384` / `#105`, el chip `Mega` / `Alolan` viene preseleccionado y centrado; pulsar `Original` cambia a Rayquaza/Marowak base in-place (`marowak-totem` no aparece). |
| **M5** | **Contraste WCAG AA sobre fondos difíciles:** probar Pikachu (`#025`, amarillo Electric → `Original / Gigantamax`), Ninetales (`#038` → `Alolan` Ice/Fairy), Giratina (`#487` Ghost/Dragon) y Umbreon/Darkrai/Hoopa | Android Fabric · Claro & Oscuro | Todos los chips (activo e inactivos) son nítidos y legibles sin halos ni bordes rotos de elevación en Modo Oscuro. |
| **M6** | **Auto-scroll + muchos chips en `360dp`:** abrir Rotom (`#479`, 6 formas) y Deoxys (`#386`, 4 formas) | Android `360dp` | Deslizamiento horizontal fluido sin activar swipe de sprites ni scroll vertical accidental; los chips se centran suavemente al seleccionarse. |
| **M7** | **Paralaje 3 estados + gestos:** en Charizard probar: (1) swipe horizontal en el sprite (`1 of N`), (2) pull-down zoom `1.5×`, (3) expandir hoja hacia arriba hasta colapsar y tocar `←` / `☀` / `♡` | Android & iOS | Cero conflictos entre swipe de sprites y scroll de chips; al expandir la hoja el selector se desvanece suavemente y `topNav` responde al primer toque; `FloatingTabBar` funciona sin regresiones. |
| **M8** | **Favoritos, Evolution Chain, `IV Check` y `Quick Preview`:** marcar favorito en `Charizard (Mega X)`, verificar su tarjeta en **Home** y **Favorites**, verificar Charizard resaltado en Evolution Chain, abrir `Open IV Check` desde Mega X, y hacer *long press* en una forma `10001+` en Top Tier | Android · Claro/Oscuro | Favorito persiste con nombre `Charizard (Mega X)` y al abrirlo entra directo en Mega X; Evolution Chain mantiene resaltado Charizard (`#006`); `IV Check` carga Base Stats de Mega X al instante; `Quick Preview` muestra `#ID` nacional y no flashea Pokémon previos. |
| **M9** | **Multi-idioma (10 idiomas):** cambiar idioma a `ES`, `JA`, `KO` y `ZH-Hans` en Home → Menú y reabrir Charizard / Marowak | Android | El chip base muestra `Original` / `元の姿` / `기본` / `原本`, el título combina nombre oficial localizado + forma (`リザードン (Mega X)`), y `0` textos quedan sin traducir. |

---

## 6. Dictamen Final por Departamento (Ciclo 24 Completo)

| Departamento | Tickets | Evaluación | Dictamen |
| :--- | :--- | :--- | :---: |
| `02-data` | `B24-DATA-01` (`381de8c`) | `curatePokemonVarieties`/`isExcludedPokemonVariety` (`22/22` + invariantes), `formatPokemonFormShortLabel` (`34/34`), caché desacoplada `species-v1` vía `ensureQueryData`, alineación `detail-v8` en 3 hooks y `keepPreviousData` opt-in (`0` RN/Expo, `0` mapas estáticos nuevos). | 🟢 APROBADO |
| `04-platform` | `B24-PLAT-01` (`809dd71`) | Tokens `colors.formSelector` certificados WCAG 2.1 AA/AAA (`38/38` pares `≥ 4.5:1`), paridad `672/672 × 10 idiomas` (`4/4` llaves consumidas, `{{form}}` exacto, `0` huérfanas) y `0` deps nuevas. | 🟢 APROBADO |
| `03-ui` | `B24-UI-01` (`e4bb5e8`) | `PokemonFormSelector` privado (`146` LOC, `elevation: 0`, `null` si `≤ 1`), cambio in-place sin `router.push`, paralaje `MIN_VISIBLE_HEADER_WITH_FORMS = 442` + fade/pointerEvents, `#speciesId` coherente en Hero/Quick Preview/Evolution, `formatPokemonFormName` en Favoritos/Home y todos los UI `≤ 176` LOC. | 🟢 APROBADO |
| **Gate de Cierre Ciclo 24** | **`B24-QA-01`** | **0 errores TS, 18/18 Expo Doctor, 0 deps nuevas, 51/51 barrels `.ts`, 672/672 i18n, 38/38 WCAG alfa PASS, 58/58 tests (`0` HTTP).** | **🟢 APROBADO** |

---

## 7. Declaración de Jurisdicción QA

En estricto cumplimiento de `.agent/departments/05-qa.md` y `AGENTS.md`, esta auditoría se ejecutó en modo de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`, eliminando los scripts temporales de verificación antes del cierre. El único archivo creado en el repositorio es este reporte en `docs/audit/36_CYCLE24_SPECIAL_FORMS_QA.md`.
