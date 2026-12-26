# Reporte de Auditoría QA — Ciclo 21 (Rediseño del Cuerpo del Home: 6 Accesos Compactos + Carrusel de Favoritos + Limpieza) (`B21-QA-01`)

- **Fecha:** 2026-12-25
- **Departamento:** `05-qa` (QA & Release Lead)
- **Rama auditada:** `dept/qa` (alineada con `main` en `65058d9`)
- **Ticket:** `B21-QA-01` — Gate QA de Cierre del Ciclo 21 (`docs/architecture/21_BLUEPRINT.md`)
- **Línea base comparada:** `blueprint-20-complete`
- **Commits auditados del Ciclo 21:**
  - `86ff981` — `docs(architect): add Cycle 21 blueprint for Home redesign, quick access bar, and favorites carousel` (`01-architect`)
  - `9bade8b` — `feat(platform): update localized Pokedex spelling and add Cycle 21 Home favorites i18n keys across all 10 locales (B21-PLAT-01)` (`04-platform`)
  - `65058d9` — `feat(ui): redesign Home with 6 quick-access tiles, Favorites carousel, and cleanup (B21-UI-01)` (`03-ui`)
- **Dictamen Final del Ciclo 21:** 🟢 **APROBADO** (`0` hallazgos bloqueantes)

---

## 1. Resumen Ejecutivo

El Ciclo 21 (`B21-PLAT-01` + `B21-UI-01`) moderniza por completo el cuerpo visual de **`HomeView`** sobre el `FloatingTabBar` global del Ciclo 20: cabecera roja curva estilizada con buscador en cápsula flotante sin botones fantasma, ortografía localizada exacta de `Pokedex`/`Pokédex`/CJK, retiro limpio de la antigua cuadrícula `3×2`, el banner `IV Check` y el enlace directo `Privacy Policy`, nueva fila horizontal scrollable de **6 accesos compactos tintados (`84×82`)** y nuevo **carrusel horizontal de `Favorite Pokémon` (`132×174`)** con contraste WCAG determinista sobre los 18 tipos (Claro y Oscuro), reutilizando directamente `useFavorites()` sin introducir ticket `B21-DATA-*` ni cascadas HTTP N+1.

Todos los controles técnicos del Gate QA aprobaron sin hallazgos bloqueantes:
- **Salud CLI, alcance y cero dependencias nuevas:** `npx tsc --noEmit` (`0` errores), `npx -y expo-doctor --verbose` (`18/18 checks passed`), **`0` dependencias npm nuevas** (`package.json`, `package-lock.json` y `app.json` sin cambios) y **`0` cambios en `app/**`** desde `blueprint-20-complete`.
- **Paridad estricta i18n (`658 / 658` × 10 idiomas):** `0` cadenas vacías, `0` llaves faltantes/sobrantes, placeholder `{{count}}` idéntico en `home.seeAllWithCount`, `home.privacyPolicy` intacta y consumida en `FloatingMenuModal`, ortografía exacta (`en`/`de` `"Pokedex"` con `0` residuos `"Pokédex"`, `es`/`pt`/`fr`/`it` `"Pokédex"`, CJK corto `"図鑑"`/`"도감"`/`"图鉴"`/`"圖鑑"` en `tabs.pokedex`), `6/6` llaves nuevas del Ciclo 21 consumidas literalmente (`0` huérfanas) y `0` literales `"Pokédex"`/`"Pokedex"` hardcodeados en JSX.
- **Auditoría AST global (`321` archivos, `114` `.tsx`):** **51/51 barrels `.ts` puros**, `0` deep imports, `0` ciclos DAG (`home -> { favorites, news, pokedex, pokemon-detail }`), **`0` imports desde `@/features/*` en `src/shared/**`**, `0` RN/Expo en `02-data`, `0` `any`, **`0` StyleSheets estáticos con `colors`/`shadows`**, `0` archivos UI > `180` LOC, `0` colores/textos JSX hardcodeados y `100%` comentarios bilingües EN/ES.
- **Suites offline y no-regresión (`53/53 PASS`, `0` HTTP):** Contraste y paleta del Ciclo 21 sobre los 18 tipos Claro/Oscuro (`6/6 PASS`, ratios mínimos verificados `4.54:1` AA en tipos luminosos Light y `7.66:1` AAA en los 18 tipos Dark con luminancia máx. `0.0764`) + no-regresión completa de Ciclos 15–20 (`47/47 PASS`).

---

## 2. Verificación CLI, Alcance y Dependencias

| Control | Comando / Evidencia | Resultado | Estado |
| :--- | :--- | :--- | :---: |
| Compilación TypeScript | `npx tsc --noEmit` | Exit `0` — `0` errores en todo el proyecto | ✅ |
| Salud Expo SDK 54 | `npx -y expo-doctor --verbose` (`v1.21.9`) | `18/18 checks passed. No issues detected!` | ✅ |
| Dependencias y config nativa | `git diff blueprint-20-complete..HEAD --stat` | `23` archivos tocados — **`0` cambios en `package.json`, `package-lock.json` ni `app.json`** | ✅ |
| Integridad de rutas `app/**` | `git diff blueprint-20-complete..HEAD --stat` | **`0` cambios en `app/**`** (`app/privacy.tsx` y `app/(tabs)/*` intactos) | ✅ |

---

## 3. Auditoría AST Global, i18n (`658/658`), Arquitectura Home y Android Fabric

### 3.1 Invariantes Globales (`321` archivos, `114` `.tsx`)

| Invariante auditada | Resultado | Estado |
| :--- | :--- | :---: |
| Paridad multi-idioma (`10` diccionarios JSON) | **658 / 658** llaves hoja idénticas (`0` faltantes, `0` sobrantes, `0` vacías, `0` discrepancias de placeholders; `{{count}}` idéntico en `home.seeAllWithCount` en los 10 idiomas) | ✅ |
| Ortografía `Pokedex` / `Pokédex` / CJK | `en` y `de`: `"Pokedex"` en `home.title`, `screens.home`, `screens.pokedex`, `tabs.pokedex` y `home.favoritesEmptyCta` (**`0` residuos `"Pokédex"`** en ambos JSON). `es`/`pt`/`fr`/`it`: `"Pokédex"` intacto. CJK: título completo en Home + cortos `"図鑑"` (`ja`), `"도감"` (`ko`), `"图鉴"` (`zh-Hans`), `"圖鑑"` (`zh-Hant`) en `tabs.pokedex`. `0` literales `"Pokédex"`/`"Pokedex"` hardcodeados en JSX. | ✅ |
| Consumo real de llaves i18n | `6/6` llaves nuevas del Ciclo 21 (`home.favoritesSectionTitle`, `home.seeAll`, `home.seeAllWithCount`, `home.favoritesEmptyTitle`, `home.favoritesEmptySubtitle`, `home.favoritesEmptyCta`) consumidas literalmente en `HomeFavoritesCarousel.tsx` (`0` huérfanas). `home.privacyPolicy` intacta y consumida en `FloatingMenuModal.tsx`. *(Nota informativa no bloqueante: `home.categories.favorites` se conserva intencionalmente en los 10 JSON para mantener la paridad exacta `658/658` definida en `21_BLUEPRINT.md` y retrocompatibilidad.)* | ✅ |
| Barrels `.ts` puros y privacidad | **51 / 51** `index.ts` (`0` `index.tsx`). `src/features/home/components/index.ts` exporta únicamente `HomeContainer` (manteniendo privados `HomeView`, `HomeQuickAccessBar`, `HomeFavoritesCarousel`, `HomeFavoriteCard` y todos sus `.styles.ts`). | ✅ |
| Grafo DAG y frontera `shared/` | `0` ciclos en el DAG (`home -> [favorites, news, pokedex, pokemon-detail]`); **`0` imports desde `@/features/*` en `src/shared/**`**; `0` deep imports. | ✅ |
| Cobertura reactiva de tema | **`0`** `StyleSheet.create` estáticos consumiendo `colors`/`shadows` y **`0`** imports estáticos de `colors`/`shadows` en todo `src/`. | ✅ |
| Límites LOC en componentes UI (`≤ 180` LOC) | **`0` archivos UI > `180` LOC:** `HomeContainer.tsx` (`109`), `HomeView.tsx` (`117`), `HomeView.styles.ts` (`79`), `HomeQuickAccessBar.tsx` (`124`), `HomeQuickAccessBar.styles.ts` (`71`), `HomeFavoritesCarousel.tsx` (`144`), `HomeFavoritesCarousel.styles.ts` (`111`), `HomeFavoriteCard.tsx` (`144`), `HomeFavoriteCard.styles.ts` (`85`), `TypeBadge.tsx` (`170`). | ✅ |
| Calidad transversal y fronteras | `0` RN/Expo en `02-data` · `0` `any` · `0` colores hardcodeados · `0` textos JSX hardcodeados (AST) · uso exclusivo de `expo-image` · `100%` comentarios bilingües EN/ES. | ✅ |

### 3.2 Verificación Explícita del Rediseño del Home y Endurecimiento Android Fabric

| Componente / Requisito | Evidencia verificada en código | Estado |
| :--- | :--- | :---: |
| Limpieza de `HomeView` / `HomeContainer` y buscador | Retirados por completo la cuadrícula `3×2` de `CategoryCard`, el banner horizontal `IV Check`, el enlace `Privacy Policy` (`onOpenPrivacyPolicy` / `handleOpenPrivacyPolicy` / `policyButton`) y confirmado `0` botones fantasma de filtros en `PokemonSearchBar.tsx`. | ✅ |
| Conservación de `CategoryCard` y Privacidad | `src/shared/components/CategoryCard.tsx` intacto y consumido activamente en `TypeListContainer.tsx`; `app/privacy.tsx` y el acceso `t('home.privacyPolicy')` en `FloatingMenuModal.tsx` preservados intactos. | ✅ |
| `HomeQuickAccessBar` (`6` accesos compactos) | `CARD_WIDTH = 84`, `CARD_HEIGHT = 82`, `CARD_GAP = 10` (~`3.6` tarjetas en `360dp`), `elevation: 0` Android Fabric safe, tokens `colors.quickAccess.*`, micro-badge en `Compare` si `compareCount > 0`, `router.push` para `types`/`generations`/`top-tier`/`items` y `router.navigate` para `compare`/`stats-judge`. | ✅ |
| `HomeFavoriteCard` (`132×174` + Android Fabric) | `HOME_FAVORITE_CARD_WIDTH = 132`, `HOME_FAVORITE_CARD_HEIGHT = 174`, **`0` líneas `Lv.`**, separación `cardShadow` (sombra externa) / `cardClip` (`overflow: 'hidden'`), corazón indicador rojo no destructivo (`pointerEvents="none"`), `<Image>` de `expo-image` (`cachePolicy="memory-disk"`), `getTypeCardContrastTone` y `<TypeBadge variant="translucent" size="xs" showIcon={false} />` con contraste legible en ambos modos. | ✅ |
| `HomeFavoritesCarousel` y `0` cascadas N+1 | `<FlatList horizontal>` con `getItemLayout` `O(1)` (`CARD_STRIDE = 142`), `initialNumToRender={4}` y `removeClippedSubviews`; estado vacío sin `(0)` (`t('home.seeAll')`) y CTA → `router.navigate('/pokedex')`; `HomeContainer` consume `useFavorites()` (`enabled: hasHydrated && missingIds.length > 0`, `0` HTTP cuando los favoritos están hidratados) y `PokemonQuickPreviewModal` en *long press* con `triggerMediumImpact()`. | ✅ |
| Convivencia con `PokemonNewsSheet` y `FloatingTabBar` | `HomeView` conserva `useTabBarScroll()` (`onScroll` + `scrollEventThrottle`), `NEWS_SHEET_CLEARANCE = 260` en `HomeView.styles.ts` y `PokemonNewsSheet` mantiene `SHEET_SNAP_POINTS = ['30%', '90%']` con coordinación UI-thread intacta. | ✅ |

---

## 4. Suites de Verificación Offline y No-Regresión (`53/53 PASS`, `0` HTTP)

| Suite ejecutada | Cobertura validada | Resultado | Red |
| :--- | :--- | :---: | :---: |
| **Ciclo 21 — Contraste WCAG y Paleta (`b21_unit_tests.mjs`)** | (1) `LIGHT_SURFACE_POKEMON_TYPES`: membresía exacta de los 7 tipos luminosos (`electric`, `ice`, `ground`, `normal`, `steel`, `bug`, `rock`); (2) `getTypeCardContrastTone` en Light Mode: `7/7` → `'dark'` y `11/11` restantes → `'light'`; (3) `getTypeCardContrastTone` en Dark Mode: `18/18` → `'light'`; (4) fallback `undefined` seguro en Light y Dark; (5) `typeCardSurfaces` (`18/18` Light & Dark) validado matemáticamente con WCAG 2.1: contraste mínimo `4.54:1` (AA) en los 7 tipos luminosos Light, contraste mínimo `7.66:1` (AAA) en los 18 tipos Dark y luminancia máxima Dark `0.0764` (`< 0.16`); (6) `quickAccess` (`6/6` destinos Light & Dark). | **6/6 PASS** | `0` HTTP |
| **Ciclo 20 — Floating Tab Bar & National Dex (`b20_unit_tests.mjs`)** | `adaptSearchIndexToNationalPokedex`, `usePokemonList({ mode: 'national' })`, `evaluateTabBarScrollStep` y `resolveActiveRootTab`. | **5/5 PASS** | `0` HTTP |
| **Ciclo 19 — Tema, Persistencia, `WeakMap` y Android Fabric (`b19_t1_theme_tests.mjs`)** | Resolución 3 estados, inmunidad de overrides manuales, recuperación ante corrupción, caché `WeakMap` `O(1)` y `createShadows`. | **6/6 PASS** | `0` HTTP |
| **Ciclo 18 — `IV Check` Tracks 1, 2 y 3 (`b18_t1/t2/t3`)** | Juez Rápido (`9/9`), Deducción Inversa + 25 Naturalezas + Shedinja (`8/8`) y UX `IV Check` Pikachu `#25` + auto-adaptación + steppers (`5/5`). | **22/22 PASS** | `0` HTTP |
| **Ciclo 17 — Clasificador de Noticias (`b17_classifier_tests.mjs`)** | `40` titulares en `9` idiomas × `8` temas, multi-tema y anti-falsos-positivos. | **7/7 PASS** | `0` HTTP |
| **Ciclos 15–16 — Comparativa, Favoritos y Buscador (`b16_runtime_tests.mjs`)** | Singleton `useCompareStore`, idempotencia Favoritos/Comparar, renumeración `1–5` y límite `5`. | **7/7 PASS** | `0` HTTP |
| **Total acumulado** | **Ciclo 21 + no-regresión Ciclos 15–20** | **53/53 PASS** | **`0` HTTP** |

---

## 5. Matriz de Validación Manual Obligatoria en Emulador (6 Escenarios — Android + iOS · Claro y Oscuro)

| # | Escenario a validar en emulador | Resultado esperado (PASS) |
| :-: | :--- | :--- |
| **1** | **Cabecera curva, ortografía por idioma y Buscador superpuesto** | Cambiar idioma entre `en`/`de` (`Pokedex`), `es`/`pt`/`fr`/`it` (`Pokédex`) y `ja`/`ko`/`zh-Hans`/`zh-Hant` (título completo en Home + etiqueta corta nítida en `FloatingTabBar`). La cápsula blanca del buscador flota limpia sobre el borde curvo rojo sin botón de filtros fantasma y abre `PokemonSearchOverlay` normalmente. |
| **2** | **Limpieza del Home y accesibilidad intacta de Privacidad** | En `Home` ya no aparecen la cuadrícula `3×2`, el banner `IV Check` ni el enlace `Privacy Policy`. Abrir `Menu` en `FloatingTabBar` → *Política de Privacidad* sigue abriendo `/privacy` correctamente. `/types` sigue renderizando sus 18 `CategoryCard` sin regresiones. |
| **3** | **Fila horizontal de 6 accesos compactos en `360dp` (Claro y Oscuro)** | Se ven `~3.6` tarjetas (*peek*) con altura uniforme (`82px`), sin truncar etiquetas en los 10 idiomas, fondo tintado y borde sutil limpio en Claro y Oscuro (sin artefactos Android Fabric). Tocar `Types`, `Generations`, `TOP Tier`, `Items` hace `push`; tocar `Compare` (con micro-badge si hay selecciones) e `IV Check` salta a sus pestañas preservando el estado. |
| **4** | **Carrusel de `Favorite Pokémon` (tipos, contraste y sin `Lv.`)** | Encabezado `Favorite Pokémon` + `See All (N) >` navega a `/favorites`. Cada tarjeta muestra fondo de su tipo primario, contraste legible (ej. Pikachu texto oscuro; Charizard/Umbreon/Greninja texto blanco; todos legibles en Modo Oscuro), `#0025` + corazón rojo, artwork HD, nombre y 1–2 `TypeBadge` compactos **sin ninguna línea `Lv.`**. Tocar abre `/pokemon/[id]`; *long press* abre `PokemonQuickPreviewModal`; deslizar horizontalmente no borra favoritos accidentalmente. |
| **5** | **Estado vacío de Favoritos (`0` favoritos) y cero N+1** | Sin favoritos, muestra `See All >` (sin `(0)`) y la tarjeta compacta vacía con CTA que salta a la pestaña `/pokedex`. Marcar un favorito desde `PokemonSearchOverlay` hidrata su color y tipos en Home con 1 solo POST GraphQL (y `0` HTTP en reaperturas posteriores). |
| **6** | **Convivencia con `PokemonNewsSheet` y `FloatingTabBar` en `360×800`** | En reposo (`30%`), cabecera + buscador + 6 accesos + carrusel de Favoritos + vista previa de `PokemonNewsSheet` + `FloatingTabBar` conviven sin solaparse. Expandir `PokemonNewsSheet` oculta suavemente `FloatingTabBar`; hacer scroll en Home en pantallas pequeñas respeta `useTabBarScroll` sin conflictos de gesto. |

---

## 6. Dictamen Final por Departamento (Ciclo 21 Completo)

| Departamento | Tickets | Evaluación | Dictamen |
| :--- | :--- | :--- | :---: |
| `04-platform` | `B21-PLAT-01` | Ortografía exacta `Pokedex`/`Pokédex`/CJK corto en `tabs.pokedex`, paridad estricta `658/658 × 10 idiomas` (`6/6` nuevas consumidas, `home.privacyPolicy` intacta, `{{count}}` consistente) y `0` dependencias nuevas ni cambios en `app/**`. | 🟢 APROBADO |
| `03-ui` | `B21-UI-01` | `typeCardSurfaces`/`quickAccess` + `getTypeCardContrastTone` (WCAG AA/AAA), `TypeBadge size="xs"`, `HomeQuickAccessBar`, `HomeFavoritesCarousel`, `HomeFavoriteCard` (sin `Lv.`, Android Fabric seguro), limpieza completa de `HomeView`/`HomeContainer`, `CategoryCard` preservado y todos los archivos UI `≤ 170` LOC. | 🟢 APROBADO |
| **Gate de Cierre Ciclo 21** | **`B21-QA-01`** | **0 errores TS, 18/18 Expo Doctor, 0 deps nuevas, 0 cambios en `app/**`, 51/51 barrels `.ts`, 658/658 i18n, 53/53 tests (`0` HTTP).** | **🟢 APROBADO** |

---

## 7. Declaración de Jurisdicción QA

En estricto cumplimiento de `.agent/departments/05-qa.md` y `AGENTS.md`, esta auditoría se ejecutó en modo de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único archivo creado en el repositorio es este reporte en `docs/audit/33_CYCLE21_HOME_REDESIGN_QA.md`.
