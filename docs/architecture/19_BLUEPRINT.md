# 19 — Blueprint del Ciclo 19: Soporte Completo de Tema Claro y Tema Oscuro (Sistema + Control Manual) (`B19-`)

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-25 (Tracks 1 y 2 completados y validados manualmente en emulador)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) · [12_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/12_BLUEPRINT.md) · [13_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/13_BLUEPRINT.md) · [14_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/14_BLUEPRINT.md) · [15_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/15_BLUEPRINT.md) · [16_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/16_BLUEPRINT.md) · [17_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/17_BLUEPRINT.md) · [18_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/18_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 19:** Prefijo único **`B19-`** (`B19-DATA-XX`, `B19-PLAT-XX`, `B19-UI-XX`, `B19-QA-XX`)

---

## 1. Objetivo y Estrategia en 2 Tracks Ordenados

Dotar a Dexter de un soporte integral, fluido y nativo de **Tema Claro y Tema Oscuro** —con **modo Sistema (Automático)** por defecto sincronizado en tiempo real con Android/iOS, **override manual persistente** (`Sistema · Claro · Oscuro`) accesible desde la cabecera del Home, **cero destellos blancos (*Zero White Flash*)** en arranque y transiciones, y **pulido real de contraste y elevación** en los **10 features**—, manteniendo **0 dependencias npm nuevas**, **0 recargas ni pérdida de estado al cambiar tema**, **51/51 barrels `.ts` puros** y **paridad estricta en los 10 idiomas oficiales**.

### Justificación de Estructura en 2 Tracks (Basada en Inventario Real)
La auditoría forense cuantificó exactamente **`76` archivos con `StyleSheet.create` estático** y **`134` archivos referenciando `colors` al cargar el módulo** distribuidos en `src/shared/components/` y los **10 features**. Dividir el trabajo en **2 Tracks balanceados** garantiza PRs revisables, compilación verde en cada rama y cobertura verificable del 100% de la app:
1. **Track 1 (Motor Reactivo, Sincronización Nativa, Selector en Home y 4 Features de Entrada):** Crea `useThemeStore` persistido en `AsyncStorage`, el motor `AppThemeProvider` + `useTheme` + `useThemedStyles` (con caché `WeakMap` `O(1)`), refina `darkColors` y `createShadows`, migra los **5 componentes compartidos**, añade el botón + modal de 3 opciones en la cabecera del Home, habilita `"userInterfaceStyle": "automatic"` en `app.json` + sincronización de React Navigation / `StatusBar` / arranque en `app/_layout.tsx`, y migra **`home`**, **`news`**, **`pokedex`** y **`legal`** (`24` StyleSheets).
2. **Track 2 (Migración Total y Pulido Oscuro de los 6 Features Restantes):** Migra los **`52` StyleSheets restantes** (**`pokemon-detail`**, **`stats-judge` (`IV Check`)**, **`compare`**, **`items`**, **`favorites`**, **`top-tier`**) asegurando `0` archivos con `colors` estático en todo el repositorio, `spriteBackdrop` para especies oscuras, `keyboardAppearance`/`selectionColor` en los `10/10` `<TextInput>` y contraste WCAG AA en cada tarjeta, barra y modal.

### Índice de Tracks del Ciclo 19

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | `theme.types.ts` + `useThemeStore` persistido (`AsyncStorage`) + `AppThemeProvider`/`useTheme`/`useThemedStyles` (`WeakMap` `O(1)`) + pulido `darkColors`/`createShadows` + botón/modal de tema en Home + `app.json` (`automatic`) + `app/_layout.tsx` (Zero White Flash) + migración de `shared/components`, `home`, `news`, `pokedex` y `legal` | **P0** | `B19-DATA-01`, `B19-PLAT-01`, `B19-UI-01`, `B19-PLAT-02`, `B19-QA-01` | ✅ **COMPLETADO** (`2026-12-25` · [30_CYCLE19_THEME_CORE_QA.md](../audit/30_CYCLE19_THEME_CORE_QA.md) · commits `270e8f3` `B19-DATA-01`, `9e62c57` `B19-PLAT-01`, `c4c17d5` `B19-UI-01`, `d32dab7` `B19-PLAT-02`) |
| **Track 2** | Migración completa y pulido oscuro de **`pokemon-detail`**, **`stats-judge` (`IV Check`)**, **`compare`**, **`items`**, **`favorites`** y **`top-tier`** hasta certificar **`0 / 76` StyleSheets estáticos** y controles nativos adaptados en toda la app (incl. endurecimiento Android Fabric `60c2a2b`) | **P0** | `B19-UI-02`, `B19-QA-02` | ✅ **COMPLETADO** (`2026-12-25` · [31_CYCLE19_DARK_MODE_FULL_QA.md](../audit/31_CYCLE19_DARK_MODE_FULL_QA.md) · commits `4464970` `B19-UI-02`, `60c2a2b` Android Fabric) |

---

## 2. Auditoría Forense Previa en Solo Lectura (Qué Está Listo vs Brechas Reales)

### 2.1 Activos Ya Listos para Reutilizar (`0` Dependencias Nuevas)
1. **Cero literales de color hardcodeados fuera de `colors.ts`:** El barrido global (`src/` + `app/`) confirmó **`0` valores hex/rgb/`'white'`/`'black'` en código** fuera de `src/shared/theme/colors.ts`. El 100% de Dexter ya consume tokens semánticos `colors.*`.
2. **Paridad de paletas preexistente (`colors.ts`):** `lightColors` y `darkColors` ya implementan la interfaz completa `ColorPalette` con todos los bloques de los Ciclos 1–18 (`types`, `moveCategories`, `matchupBadges`, `gender`, `specialBadges`, `abilityHidden`, `itemCategories`, `berryFlavors`, `encounterChance`, `compare`, `searchActions`, `newsTopics`, `statsJudge`, `categories`).
3. **Patrón de persistencia e hidratación ya probado (`useLanguageStore.ts` + `useSyncAppLanguage.ts`):** Zustand v5 + `persist` + `AsyncStorage` (`version`, `partialize`, `migrate`, `onRehydrateStorage` + compuerta monotónica con failsafe de `1500 ms`).
4. **Librerías nativas ya instaladas (`package.json`):** `@react-navigation/native` `v7.1.8` (`ThemeProvider`, `DefaultTheme`, `DarkTheme`), `expo-status-bar`, `react-native` `0.81.5` (`useColorScheme`, `Appearance.setColorScheme`, `AppState`) y `expo-haptics` (`triggerLightImpact`).

### 2.2 Las 7 Brechas Reales Auditadas en el Código Actual

| # | Brecha detectada | Evidencia exacta en el repositorio | Impacto si no se corrige |
|---|---|---|---|
| 1 | **`app.json` bloqueado en modo claro** | `app.json:8`: `"userInterfaceStyle": "light"` | Android/iOS fuerzan `useColorScheme() === 'light'` siempre, bloqueando la detección automática del SO. |
| 2 | **`colors` congelado al cargar módulo** | `colors.ts:468`: `export const colors = lightColors;` consumido por **`76` `StyleSheet.create`** (`24` `pokemon-detail`, `11` `pokedex`, `9` `stats-judge`, `8` `compare`, `7` `items`, `5` `shared/components`, `4` `news`, `3` `top-tier`, `2` `home`, `2` `favorites`, `1` `legal`) y **`134` archivos** en total | Cambiar el tema en memoria no actualiza ningún estilo ya creado ni los props inline `color={colors.*}`. |
| 3 | **`app/_layout.tsx` sin sincronización nativa ni de navegación** | `app/_layout.tsx:22,37-46`: `<StatusBar style="dark" />` fijo, `BOOT_PLACEHOLDER_STYLE` blanco estático, sin `<ThemeProvider>` de `@react-navigation/native` | Destellos blancos (*white flash*) en transiciones push/pop y barra de estado ilegible en oscuro. |
| 4 | **Sombras invisibles en oscuro (`shadows.ts`)** | `shadows.ts:10-45`: elevación basada solo en `shadowColor: '#000'` y `elevation` | En fondos `#121417`/`#1C1F24`, tarjetas, modales y hojas pierden profundidad visual. |
| 5 | **Contraste límite y sprites oscuros** | `darkColors.textSubtle` = `#6E7782` sobre `#2A2F37` (`3.1:1`, bajo para AA); sin `spriteBackdrop` ni `heroBackground` oscuro | Placeholders tenues, sprites oscuros (Umbreon, Darkrai, Zekrom) mimetizados con la tarjeta y rojo neón brillante en Home de noche. |
| 6 | **Controles nativos sin tema (`TextInput`, `RefreshControl`, `BottomSheet`)** | **`10` `<TextInput>`** sin `keyboardAppearance`/`selectionColor`; `RefreshControl` en `NewsFeedView` e `ItemsCatalogView` sin `progressBackgroundColor`; `PokemonNewsSheet` con `sheetBackground` estático | Teclado blanco cegador en iOS oscuro, disco blanco en pull-to-refresh Android y hoja de noticias blanca sobre Home oscuro. |
| 7 | **Sin control de tema en cabecera Home** | `HomeView.tsx:61-68`: solo muestra título `"Pokédex"` y píldora `languageButton` | El usuario no tiene botón práctico para cambiar entre Sistema, Claro y Oscuro. |

---

## 3. Arquitectura del Motor de Tema Reactivo (`< 16 ms`, Zero White Flash)

### 3.1 Modelo de 3 Estados, Persistencia y Suscripción al SO

```mermaid
flowchart TD
    Store["src/shared/store/useThemeStore.ts (02-data · 0 RN/Expo)<br/>Zustand v5 + AsyncStorage ('dexter-theme-storage', v1)<br/>preference: 'system' | 'light' | 'dark' · fallback seguro 'system'"]
    OS["React Native Appearance + useColorScheme + AppState<br/>Detecta cambios en tiempo real desde Ajustes Rápidos de Android/iOS"]
    Provider["src/shared/theme/ThemeProvider.tsx (03-ui)<br/>resolvedTheme · isDark · colors (lightColors|darkColors) · shadows · keyboardAppearance<br/>Sincroniza Appearance.setColorScheme(preference === 'system' ? null : preference)"]
    Cache["useThemedStyles(factory) — Caché WeakMap O(1)<br/>Compila StyleSheet.create 1 sola vez por (factory, isDark) · 0 churn en FlatLists"]
    Root["app/_layout.tsx (04-platform)<br/>AppThemeProvider + Navigation ThemeProvider + StatusBar dinámico<br/>isBootReady = isLanguageReady && isThemeReady (cerrojo monotónico · 0 unmount Stack)"]
    HomeUI["HomeView cabecera (360dp)<br/>Botón compacto [Tema] junto a [Idioma] -> ThemeSelectorModal (3 opciones + háptica)"]

    Store --> Provider
    OS --> Provider
    Provider --> Cache
    Provider --> Root
    Store <--> HomeUI
    Provider --> HomeUI
```

1. **Resolución determinista (`src/shared/types/theme.types.ts`):**
   - `ThemePreference = 'system' | 'light' | 'dark'`, `ResolvedTheme = 'light' | 'dark'`.
   - `resolveEffectiveTheme(preference, osScheme)`: si `preference !== 'system'` devuelve `preference` (jamás se sobrescribe si cambia el SO); si `preference === 'system'` devuelve `osScheme === 'dark' ? 'dark' : 'light'`.
   - `migratePersistedTheme(raw)`: ante cualquier payload corrupto, nulo o inválido retorna `{ preference: 'system' }` sin crashes.
2. **Hidratación sin parpadeo y cero desmontajes (`app/_layout.tsx`):**
   - `useThemeStore` replica exactamente el ciclo de `useLanguageStore` (`hasHydrated` + failsafe `1500 ms` en `AppThemeProvider`).
   - En `app/_layout.tsx`, el arranque espera en paralelo `isLanguageReady && isThemeReady` (latencia añadida `0 ms`, pues ambos corren en paralelo sobre `AsyncStorage`) mostrando un contenedor raíz con el `backgroundColor` del tema ya resuelto (`system` desde el primer frame). Una vez listo, el cerrojo es **monotónico**: cambiar de tema en caliente **nunca desmonta `<Stack>`**, conservando intactos filtros de noticias, búsqueda, `Comparar` e `IV Check` con **`0` refetches HTTP**.
3. **Sincronización nativa sin bucles de retroalimentación (`Appearance.setColorScheme`):**
   - Al hidratar o cambiar `preference`: si `preference === 'system'` invoca `Appearance.setColorScheme(null)` (devolviendo el control al SO para leer el verdadero esquema del dispositivo en `useColorScheme()`); si `preference === 'light' | 'dark'` invoca `Appearance.setColorScheme(preference)` (dentro de `try/catch` defensivo) para alinear superficies nativas, diálogos del sistema y teclado.
   - Un listener de `AppState` (`'active'`) + `Appearance.addChangeListener` garantiza actualización instantánea tanto si el usuario cambia el tema desde el panel rápido con Dexter en primer plano como al volver desde segundo plano.
4. **Caché de estilos `O(1)` vía `WeakMap` (`useThemedStyles`):**
   - Cada archivo `*.styles.ts` exporta una función pura `createXxxStyles = (colors: ColorPalette, isDark: boolean) => StyleSheet.create({ ... })`.
   - `useThemedStyles(factory)` almacena en un `WeakMap<StyleFactory, { light?: T; dark?: T }>` el resultado compilado: en una lista de 50 `PokemonCard`s, `StyleSheet.create` se ejecuta **1 sola vez** por tema en toda la vida de la app y cambiar de tema toma **`< 1 ms`** de resolución de estilos.

### 3.2 Pulido Visual Real en Modo Oscuro (`colors.ts` y `shadows.ts`)

1. **Ajustes semánticos en `src/shared/theme/colors.ts` (paridad completa `lightColors` / `darkColors`):**
   - **`darkColors.textSubtle`:** subir de `#6E7782` a **`#8E98A4`** (`slate400`, contraste **`4.7:1` WCAG AA** sobre `#2A2F37`).
   - **`heroBackground`:** `#FC6C6D` en claro / **`#B83B45`** en oscuro (mantiene la identidad roja Pokédex del Home evitando brillo neón nocturno y garantizando alto contraste con `StatusBar style="light"`).
   - **`spriteBackdrop`:** `#F7F7F7` en claro / **`rgba(255, 255, 255, 0.06)`** en oscuro (halo sutil detrás de sprites/artworks en `PokemonCard`, `FavoritePokemonCard`, `TopTierCard`, `ItemCatalogRow` y vistas de detalle para que especies oscuras destaquen limpiamente sobre `#1C1F24`).
   - **`cardBorder`:** `transparent` en claro / **`#2E343D`** en oscuro (`1px` hairline de elevación que reemplaza sombras invisibles en tarjetas, modales y hojas).
2. **`createShadows(palette, isDark)` en `shadows.ts`:**
   - En modo claro preserva las sombras suaves actuales (`sm`, `md`, `lg`, `xl`); en modo oscuro combina sombras sutiles con `borderWidth: 1, borderColor: palette.cardBorder` para diferenciar planos de superficie (`background #121417` → `surfaceAlt #16191D` → `surface #1C1F24` → `surfaceSubtle #23272E` → `surfaceMuted #2A2F37`).
3. **Controles nativos consistentes:**
   - Todos los **`10` `<TextInput>`** aplican `keyboardAppearance={keyboardAppearance}`, `placeholderTextColor={colors.textSubtle}` y `selectionColor={colors.primary}`.
   - `RefreshControl` (`NewsFeedView`, `ItemsCatalogView`) aplica `tintColor={colors.primary}`, `colors={[colors.primary]}` y `progressBackgroundColor={colors.surface}`.
   - `ActivityIndicator` (`LoadingState`, `CompareSlotBar`, `PokemonMovesFilterBar`) consume siempre el `colors` reactivo de `useTheme()`.

### 3.3 Decisión UX del Control de Tema en Home (`360dp`)

- **Ubicación:** Botón circular/píldora translúcido (`36×36`, `colors.overlayLight`, `hitSlop: metrics.hitSlop`) en la cabecera del Home **inmediatamente a la izquierda del botón de idioma** (`[🌗] [🌐 AUTO]`), equilibrado con el título `"Pokédex"` en `360dp` sin romper la cuadrícula `3×2` ni añadir altura vertical.
- **Ícono dinámico según estado activo:** `contrast-outline` (Sistema) · `sunny-outline` (Claro) · `moon` (Oscuro) en `colors.textInverse`.
- **Interacción elegida — `ThemeSelectorModal` de 3 opciones (en lugar de ciclado ciego):**
  - Replica exactamente la ergonomía de `LanguageSelectorModal` (scrim `<Pressable>` externo Android-safe, `accessibilityRole="radiogroup"`/`"radio"`, feedback háptico `triggerLightImpact()`).
  - Muestra claramente las 3 opciones (**Automático (Sistema)** con subtítulo *"Detectado: Oscuro / Claro"*, **Claro** y **Oscuro**), evitando el destello no deseado de ciclar por modo claro de noche y haciendo obvio cómo regresar a **Sistema**.

---

## 4. Tickets Atómicos Priorizados — Ciclo 19

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    subgraph T1["Track 1 — Motor de Tema, Native Zero-Flash, Selector Home y Core"]
        D1["B19-DATA-01<br/>(02-data — theme.types + useThemeStore persistido)"]
        P1["B19-PLAT-01<br/>(04-platform — 7 llaves theme.* en 10 idiomas · 637 -> 644)"]
        U1["B19-UI-01<br/>(03-ui — AppThemeProvider/useThemedStyles + darkColors + shared + Home/News/Pokedex/Legal)"]
        P2["B19-PLAT-02<br/>(04-platform — app.json automatic + app/_layout.tsx Zero White Flash)"]
        Q1["B19-QA-01<br/>(05-qa — Gate QA Track 1)"]
        D1 --> U1
        P1 --> U1
        U1 --> P2
        P2 --> Q1
    end

    subgraph T2["Track 2 — Migración Total y Pulido Oscuro de los 6 Features Restantes"]
        U2["B19-UI-02<br/>(03-ui — pokemon-detail, stats-judge, compare, items, favorites, top-tier -> 0/76 estáticos)"]
        Q2["B19-QA-02<br/>(05-qa — Gate QA Final Ciclo 19)"]
        U2 --> Q2
    end

    Q1 --> U2
```

---

## Track 1 — Motor Reactivo, Zero White Flash, Selector en Home y Features Base

### `B19-DATA-01` — [P0] Tipos de Tema y Store Persistido `useThemeStore` (`AsyncStorage`)
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B19-PLAT-01`)
- **Archivos a crear/modificar:**
  - `src/shared/types/theme.types.ts` y `src/shared/types/index.ts` *(nuevo — `ThemePreference`, `ResolvedTheme`, `THEME_PREFERENCES`, `DEFAULT_THEME_PREFERENCE`, `normalizeThemePreference`, `resolveEffectiveTheme`)*
  - `src/shared/store/useThemeStore.ts` y `src/shared/store/index.ts` *(nuevo — Zustand v5 + `persist` + `AsyncStorage` `'dexter-theme-storage'`, `THEME_STORE_VERSION = 1`, `migratePersistedTheme` con fallback seguro a `'system'` ante almacenamiento vacío/corrupto, `hasHydrated`, `setPreference`, `setHasHydrated`)*
- **Criterios de aceptación:**
  - `resolveEffectiveTheme('system', 'dark') === 'dark'`, `resolveEffectiveTheme('light', 'dark') === 'light'`, `resolveEffectiveTheme('dark', 'light') === 'dark'`.
  - `migratePersistedTheme` maneja `null`, primitivos, JSON corrupto o valores desconocidos devolviendo `{ preference: 'system' }` sin lanzar excepciones.
  - `0` imports de RN/Expo, `0` HTTP, `0` `any`, `npx tsc --noEmit` limpio, **51/51 barrels `.ts` puros** y `100%` comentarios EN/ES.

---

### `B19-PLAT-01` — [P0] Diccionario de Tema Claro/Oscuro en los 10 Idiomas Oficiales (`637 → 644`)
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B19-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica (añadir exactamente `7` llaves nuevas bajo `theme` → `637 + 7 = 644`, `0` huérfanas):**
  - `theme.buttonLabel` *(ej. EN `"Change theme"`, ES `"Cambiar tema"`)*
  - `theme.selectorTitle` *(EN `"Appearance"`, ES `"Apariencia"`)*
  - `theme.selectorSubtitle` *(EN `"Choose how Dexter looks on your device"`, ES `"Elige cómo se ve Dexter en tu dispositivo"`)*
  - `theme.systemDetected` *(EN `"Detected: {{theme}}"`, ES `"Detectado: {{theme}}"`)*
  - `theme.options.system` *(EN `"Automatic (System)"`, ES `"Automático (Sistema)"`)*
  - `theme.options.light` *(EN `"Light"`, ES `"Claro"`)*
  - `theme.options.dark` *(EN `"Dark"`, ES `"Oscuro"`)*
- **Criterios de aceptación:**
  - Paridad estricta **644/644 llaves hoja** en los **10 diccionarios JSON**, `0` vacías, placeholder `{{theme}}` idéntico, `0` huérfanas, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B19-UI-01` — [P0] Motor `AppThemeProvider`/`useThemedStyles`, Pulido `darkColors`, Selector en Home y Migración Base (`shared`, `home`, `news`, `pokedex`, `legal`)
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B19-DATA-01`, `B19-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(ajustar `darkColors.textSubtle` a `#8E98A4` AA; añadir `heroBackground`, `spriteBackdrop` y `cardBorder` con paridad completa `lightColors`/`darkColors`)*
  - `src/shared/theme/shadows.ts` *(añadir `createShadows(palette, isDark)` combinando elevación con `cardBorder` en oscuro)*
  - `src/shared/theme/ThemeProvider.tsx` y `src/shared/theme/index.ts` *(nuevo — `AppThemeProvider`, `useTheme`, `useThemedStyles` con caché `WeakMap` `O(1)`, suscripción a `useColorScheme` + `Appearance` + `AppState`, `Appearance.setColorScheme` defensivo, failsafe `1500 ms` y `isThemeReady`)*
  - `src/shared/components/{CategoryCard, EmptyState, LoadingState, ScreenHeader, TypeBadge}` *(migrar los 5 primitivos compartidos a `useTheme`/`useThemedStyles`)*
  - `src/features/home/components/{ThemeSelectorModal.tsx, ThemeSelectorModal.styles.ts, HomeContainer.tsx, HomeView.tsx, HomeView.styles.ts, LanguageSelectorModal.tsx, LanguageSelectorModal.styles.ts}` *(añadir botón compacto de tema junto a idioma en `360dp`, crear `ThemeSelectorModal` privado ≤ 155 LOC, usar `colors.heroBackground` en `heroCurve` y migrar Home + modales)*
  - `src/features/news/components/{NewsCard, NewsFeedView, PokemonNewsSheet, NewsTopicFilterBar}` *(migrar estilos, `BottomSheet` y `RefreshControl` `progressBackgroundColor`)*
  - `src/features/pokedex/components/*` *(migrar `11` StyleSheets, `PokemonCard` con `spriteBackdrop`, `PokemonSearchOverlay` + `TextInput` con `keyboardAppearance`/`selectionColor`, `PokemonSearchResultRow`)*
  - `src/features/legal/components/{PrivacyPolicyView.tsx, PrivacyPolicyView.styles.ts}` *(migrar a `useThemedStyles`)*
- **Criterios de aceptación:**
  - Cambio de tema en `< 16 ms`, `0` literales hardcodeados, `0` StyleSheets estáticos con `colors` en `shared/components`, `home`, `news`, `pokedex` y `legal`, todos los archivos UI **≤ 180 LOC**, `0` `any`, `0` dependencias nuevas, **51/51 barrels `.ts` puros** y `100%` EN/ES.

---

### `B19-PLAT-02` — [P0] Sincronización Nativa Zero-White-Flash en `app.json` y `app/_layout.tsx`
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B19-UI-01`
- **Archivos a modificar:**
  - `app.json` *(cambiar `"userInterfaceStyle": "light"` → `"userInterfaceStyle": "automatic"`)*
  - `app/_layout.tsx` *(envolver con `AppThemeProvider` de `@/shared/theme` + `ThemeProvider` de `@react-navigation/native` sincronizado con `colors`/`isDark`; `StatusBar` dinámico `style={statusBarStyle}`; fondo reactivo en `GestureHandlerRootView`, placeholder de arranque y `Stack screenOptions.contentStyle`; compuerta paralela monotónica `isLanguageReady && isThemeReady` que jamás desmonta el Stack al cambiar tema)*
- **Criterios de aceptación:**
  - `app.json` con `"userInterfaceStyle": "automatic"`, `0` destellos blancos en transiciones push/pop, `StatusBar` legible en claro y oscuro, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B19-QA-01` — [P0] Gate QA del Track 1 — Motor de Tema, Persistencia, Zero-White-Flash y Migración Base
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B19-PLAT-02`
- **Entregable:** `docs/audit/30_CYCLE19_THEME_CORE_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (`0` errores), `npx expo-doctor --verbose` (`18/18`), `git diff blueprint-18-complete..HEAD -- package.json package-lock.json app.json` (**0 dependencias nuevas**, únicamente `"userInterfaceStyle": "automatic"` en `app.json`).
  2. Auditoría AST/estática: **51/51 barrels `.ts` puros**, DAG `0` ciclos, `0` colores hardcodeados, `0` StyleSheets estáticos con `colors` en `shared/components`, `home`, `news`, `pokedex` y `legal`, `644/644 × 10 idiomas` (`7/7` consumidas, `0` huérfanas), todos los UI ≤ `180` LOC y `100%` EN/ES.
  3. Suite Node offline de `theme.types.ts` + `useThemeStore.ts` + caché `WeakMap`: resolución `system`/`light`/`dark`, persistencia, migración segura ante datos corruptos, y garantía de que `light`/`dark` no se sobrescriben cuando cambia el esquema del SO.
  4. Matriz manual Track 1 en emulador: cambio en ajustes rápidos del SO (en `system` cambia al instante; en `light`/`dark` respeta override), selector en Home `360dp`, arranque en frío en oscuro sin destello blanco, y modo oscuro en Home, Noticias (`BottomSheet` + `/news`), Buscador, Pokédex y Privacidad.

---

## Track 2 — Migración Total y Pulido Visual Oscuro de los 6 Features Restantes (`0 / 76` Estáticos)

### `B19-UI-02` — [P0] Migración Reactiva y Pulido Oscuro de `pokemon-detail`, `stats-judge`, `compare`, `items`, `favorites` y `top-tier`
- **Departamento dueño:** `03-ui`
- **Dependencias:** Cierre Track 1 (`B19-QA-01`)
- **Archivos a modificar (todos los `52` StyleSheets y componentes restantes):**
  1. **`src/features/pokemon-detail/components/`** (`24` StyleSheets): `PokemonDetailView` (hoja inferior oscura + `cardBorder`), `PokemonHeader`, `PokemonDetailTabs`, `PokemonAbout`, `PokemonStats`, `PokemonMoves`, `PokemonMovesFilterBar`, `PokemonMoveRow`, `MoveDetailCard`/`Modal`, `PokemonAbilities`, `AbilityDetailCard`/`Modal`, `PokemonBreeding`, `PokemonTraining`, `PokemonTypeMatchups`, `PokemonEvolution`, `PokemonEncounters`, `PokemonEncounterVersionGroup`, `PokemonEncounterRow`, `PokemonQuickPreviewCard`/`Modal`, `PokemonSpriteCarousel`, `PokemonDetailHeroGallery`.
  2. **`src/features/stats-judge/components/` (`IV Check`)** (`9` StyleSheets): `StatsJudgeView`, `JudgeVerdictCard`, `JudgePresetsBar`, `JudgeStatInputRow`, `IvReverseCalculatorSection`, `IvReverseStatInputsCard`, `ClassicJudgeGuideModal`, `NaturePickerModal`, `JudgePokemonPickerModal` (todos los `<TextInput>` con `keyboardAppearance`/`selectionColor`).
  3. **`src/features/compare/components/`** (`8` StyleSheets): `CompareView`, `CompareSlotBar`, `ComparePickerModal` (`keyboardAppearance`), `CompareVerdictCard`, `CompareStatsSection`, `CompareDefensesSection`, `CompareHeadToHeadSection`, `CompareIdentitySection`.
  4. **`src/features/items/components/`** (`7` StyleSheets): `ItemsCatalogView` (`RefreshControl` `progressBackgroundColor` + `TextInput` `keyboardAppearance`), `ItemsCategoryBar`, `ItemCatalogRow` (`spriteBackdrop`), `ItemDetailModal`/`Card`/`Extras`, `BerryProfileSection`.
  5. **`src/features/favorites/components/`** (`2` StyleSheets): `FavoritesView`, `FavoritePokemonCard` (`spriteBackdrop` + `cardBorder`).
  6. **`src/features/top-tier/components/`** (`3` StyleSheets): `TopTierView`, `TopTierCard` (`spriteBackdrop` + `cardBorder`), `TopTierHeader`.
- **Criterios de aceptación:**
  - **`0 / 76` archivos con `StyleSheet.create` estático consumiendo `colors`** en todo el repositorio (`100%` vía `useTheme`/`useThemedStyles`).
  - **`10 / 10` `<TextInput>`** de la app con `keyboardAppearance` y `selectionColor` reactivos.
  - Contraste verificado en modo claro y oscuro para sprites oscuros (`spriteBackdrop`), tarjetas (`cardBorder`), badges de tipos, barras de estadísticas, veredicto de `IV Check` y los `9/9` modales Android-safe.
  - Todos los archivos UI **≤ 180 LOC**, `0` `any`, `0` colores/textos hardcodeados, **51/51 barrels `.ts` puros**, `0` dependencias nuevas y `100%` comentarios EN/ES.

---

### `B19-QA-02` — [P0] Gate QA Final del Ciclo 19 — Cobertura Oscura 100%, Auditoría AST Global y Cero Regresiones
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B19-UI-02`
- **Entregable:** `docs/audit/31_CYCLE19_DARK_MODE_FULL_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (`0` errores), `npx expo-doctor --verbose` (`18/18`), **0 dependencias npm nuevas** acumuladas en ambos Tracks.
  2. **Invariante AST global de cobertura 100%:** verificar que **`0` archivos** en `src/shared/components/` y `src/features/**` importan el objeto estático `colors` dentro de un `StyleSheet.create` de nivel de módulo, **`10/10` `<TextInput>`** declaran `keyboardAppearance`, `0` colores hardcodeados, **51/51 barrels `.ts` puros**, DAG `0` ciclos, **644/644 × 10 idiomas**, todos los UI ≤ `180` LOC y `100%` EN/ES.
  3. Regresión offline de `theme.types.ts` + `useThemeStore.ts` + suites de Ciclos 15–18 (`0` regresiones).
  4. **Matriz de validación manual integral en emulador Android / iOS:**
     - **Caso 1 (SO en vivo y override):** Cambiar tema del teléfono desde ajustes rápidos en modo `Sistema` (adapta al instante) y luego fijar `Oscuro`/`Claro` comprobando que el SO ya no sobrescribe la elección manual.
     - **Caso 2 (Arranque en frío y persistencia):** Cerrar por completo Dexter en modo `Oscuro` y reabrir comprobando **0 destello blanco**, `StatusBar` clara y preferencia recordada.
     - **Caso 3 (Recorrido completo de los 10 features en oscuro y claro):** Home (`heroBackground` + `PokemonNewsSheet`), Pokédex (tarjetas + Buscador), Detalle (hoja paralaje + 4 pestañas + modales Move/Ability/Quick Preview), `IV Check` (steppers + veredicto + modales), `Comparar`, `Objetos y Bayas`, `Favoritos`, `TOP Tier`, `Noticias` y `Privacidad`, verificando sprites oscuros (ej. Umbreon `#197`, Darkrai `#491`) y teclado oscuro en iOS/Android.
     - **Caso 4 (Cambio en caliente sin perder estado ni red):** Filtrar noticias o ajustar `IV Check`/`Comparar`, cambiar de tema y confirmar preservación total de estado y **0 llamadas HTTP** disparadas.

---

## 5. Criterios de Cierre del Ciclo 19

El Ciclo 19 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Track 1 (`B19-DATA-01`, `B19-PLAT-01`, `B19-UI-01`, `B19-PLAT-02`) apruebe `B19-QA-01` (`docs/audit/30_CYCLE19_THEME_CORE_QA.md`).
2. Track 2 (`B19-UI-02`) apruebe `B19-QA-02` (`docs/audit/31_CYCLE19_DARK_MODE_FULL_QA.md`) certificando **`0 / 76` StyleSheets estáticos**, `10/10` `<TextInput>` con `keyboardAppearance`, **51/51 barrels `.ts` puros**, **644/644 llaves × 10 idiomas** y **0 dependencias npm nuevas**.
3. El usuario confirme la validación manual integral en emulador Android/iOS en tema Claro, Oscuro y Sistema sin destellos blancos ni regresiones.
