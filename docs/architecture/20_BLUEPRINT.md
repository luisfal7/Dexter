# 20 — Blueprint del Ciclo 20: Barra de Navegación Flotante (Floating Tab Bar) + Pokédex Nacional (#1–último) + Menú de Ajustes (`B20-`)

- **Estado:** ARCHIVADO (COMPLETADO) — 2026-12-25 · Gate QA unificado aprobado en [32_CYCLE20_FLOATING_TAB_BAR_QA.md](../audit/32_CYCLE20_FLOATING_TAB_BAR_QA.md) (`7504f07`) · Listo para tag `blueprint-20-complete`
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](./01_BLUEPRINT.md) · [02_BLUEPRINT.md](./02_BLUEPRINT.md) · [03_BLUEPRINT.md](./03_BLUEPRINT.md) · [04_BLUEPRINT.md](./04_BLUEPRINT.md) · [05_BLUEPRINT.md](./05_BLUEPRINT.md) · [06_BLUEPRINT.md](./06_BLUEPRINT.md) · [07_BLUEPRINT.md](./07_BLUEPRINT.md) · [08_BLUEPRINT.md](./08_BLUEPRINT.md) · [09_BLUEPRINT.md](./09_BLUEPRINT.md) · [10_BLUEPRINT.md](./10_BLUEPRINT.md) · [11_BLUEPRINT.md](./11_BLUEPRINT.md) · [12_BLUEPRINT.md](./12_BLUEPRINT.md) · [13_BLUEPRINT.md](./13_BLUEPRINT.md) · [14_BLUEPRINT.md](./14_BLUEPRINT.md) · [15_BLUEPRINT.md](./15_BLUEPRINT.md) · [16_BLUEPRINT.md](./16_BLUEPRINT.md) · [17_BLUEPRINT.md](./17_BLUEPRINT.md) · [18_BLUEPRINT.md](./18_BLUEPRINT.md) · [19_BLUEPRINT.md](./19_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 20:** Prefijo único **`B20-`** (`B20-DATA-XX`, `B20-PLAT-XX`, `B20-UI-XX`, `B20-QA-XX`)

---

## 1. Objetivo y Alcance del Ciclo 20

Iniciar la renovación progresiva de UI/UX de **Dexter** con una **arquitectura de navegación moderna, liviana y persistente en memoria**, incorporando:

1. **Barra de Navegación Flotante tipo cápsula (`FloatingTabBar`):** 5 acciones exactas equilibradas para `360dp` (**Home**, **Pokédex**, **IV Check**, **Compare**, **Menu**), despegada de los bordes laterales e inferior respetando `useSafeAreaInsets()`, con punto indicador activo, feedback háptico ligero, soporte completo **Claro / Oscuro** endurecido para **Android Fabric** y **0 dependencias npm nuevas**.
2. **Pokédex Nacional completo (`#001`–último):** La pestaña **Pokédex** presenta todas las especies del National Pokédex ordenadas ascendentemente desde `#001 Bulbasaur` hasta la última especie oficial publicada en PokéAPI, reutilizando `PokemonCard`, el buscador y la caché global `search-index` (**0 peticiones HTTP extra** cuando ya fue hidratada) sin afectar los listados filtrados existentes de **Tipos** y **Generaciones**.
3. **Menú flotante de Ajustes (`Menu`) + limpieza de cabecera de Home:** El botón **Menu** abre un panel flotante compacto con **Apariencia / Tema** (reutilizando `ThemeSelectorModal`), **Idioma** (reutilizando `LanguageSelectorModal`) y acceso rápido a **Política de Privacidad**, retirando únicamente los botones de Tema e Idioma de la cabecera superior de `HomeView`.
4. **Coordinación fluida hilo-UI con `PokemonNewsSheet`:** Al expandir `PokemonNewsSheet`, el Tab Bar se desliza suavemente hacia abajo fuera del viewport (`translateY` + `opacity` vía `react-native-reanimated` con `pointerEvents="none"`), regresando al colapsar el sheet sin provocar re-renders en JS durante el arrastre.
5. **Preservación estricta de estado y cero refetches entre tabs:** Alternar entre `Home`, `Pokédex`, `IV Check` y `Compare` jamás desmonta las pestañas raíz, conservando intactos el cálculo en curso de `IV Check`, los Pokémon cargados en `Compare`, el scroll en `Pokédex` y el estado de `Home`.

### Fuera de Alcance Explícito (Reservado para Blueprint 21)
- **NO** rediseñar todavía las 6 `CategoryCard`, la barra `PokemonSearchBar` ni la tarjeta `IV Check` en el cuerpo de `HomeView`.
- **NO** retirar todavía el enlace actual de `Privacy Policy` del pie de `HomeView` (se incorpora al nuevo menú flotante como acceso transversal y su retiro de `HomeView` queda planificado para el Blueprint 21).
- **NO** agregar todavía el carrusel de Pokémon Favoritos en `Home`.

### Índice de Tracks del Ciclo 20

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | National Dex `#1–último` sobre caché compartida (`02-data`) + 8 llaves i18n × 10 idiomas (`04-platform`) + `FloatingTabBar`, `FloatingMenuModal`, `TabBarVisibilityContext`, promoción de modales globales, limpieza cabecera Home, animación UI-thread con `PokemonNewsSheet` y adaptación de las 4 vistas raíz (`03-ui`) + grupo `app/(tabs)/` con `Stack` padre (`04-platform`) | **P0** | `B20-DATA-01`, `B20-PLAT-01`, `B20-UI-01`, `B20-PLAT-02` | ✅ **COMPLETADO** (`2026-12-25`) |
| **Track 2** | **Tab Bar Flotante global persistente en todas las pantallas** (elevado a `app/_layout.tsx`, desacoplado de `BottomTabBarProps`, preservando `app/(tabs)/` con estado intacto) + **auto-ocultamiento suave por `scroll down`** (`useTabBarScroll` con histéresis anti-parpadeo, protección de bordes, integración worklet en `PokemonDetailView`, reseteo por cambio de ruta y `bottomTabClearance` en todas las vistas scrollables) + Gate QA unificado (`05-qa`) | **P0** | `B20-UI-02`, `B20-PLAT-03`, `B20-QA-01` | ✅ **COMPLETADO** (`2026-12-25` · [32_CYCLE20_FLOATING_TAB_BAR_QA.md](../audit/32_CYCLE20_FLOATING_TAB_BAR_QA.md) `7504f07`) |

---

## 2. Auditoría Previa en Solo Lectura (Estado Real del Repositorio)

### 2.1 Dependencias Verificadas (`package.json` y `package-lock.json`) — **0 Dependencias npm Nuevas**
| Paquete | Versión instalada | Rol en Ciclo 20 |
|---|---|---|
| `expo-router` | `6.0.24` (`~6.0.24`) | Provee `<Stack>` y `<Tabs>` con soporte nativo para grupos `app/(tabs)/` y `tabBar` personalizado |
| `@react-navigation/bottom-tabs` | `7.12.0` *(dependencia directa de `expo-router`)* | Motor subyacente de `<Tabs>` con `lazy`, preservación en memoria y `detachInactiveScreens` |
| `react-native-reanimated` | `4.1.6` (`~4.1.1`) | Worklets en hilo de UI (`useSharedValue`, `useAnimatedStyle`, `interpolate`, `withTiming`) para animar el Tab Bar a 60/120fps |
| `@gorhom/bottom-sheet` | `5.2.8` (`^5.2.8`) | Expone `animatedIndex: SharedValue<number>` (`0 → 1`) para coordinar `PokemonNewsSheet` con `FloatingTabBar` con **0 re-renders JS** |
| `react-native-safe-area-context` | `~5.6.0` | `useSafeAreaInsets()` para despegar la cápsula sobre la barra de gestos/botones Android y el *home indicator* iOS |
| `react-native-svg` + `@expo/vector-icons` | `15.12.1` / `^15.0.3` | Micro-SVG Pokéball limpio para `Home`/`Pokédex` + `Ionicons` para `IV Check`, `Compare` y `Menu` |
| `expo-haptics` (vía `@/shared/platform`) | `~15.0.8` | `triggerLightImpact()` al cambiar de pestaña o abrir `Menu` |
| `zustand` + `@tanstack/react-query` | `^5.0.10` / `^5.90.19` | Badge reactivo de `useCompareStore` y caché offline persistida `72 h` (`staleTime: Infinity` para el índice global) |

**Conclusión:** **No se requiere instalar ninguna dependencia npm nueva.**

### 2.2 Inventario Actual de Rutas (`app/`) y Navegaciones Internas
- **Layout raíz actual (`app/_layout.tsx`, `112` LOC):** Envuelve el árbol en `AppThemeProvider` → `GestureHandlerRootView` → `PersistQueryClientProvider` → `SafeAreaProvider` → `NavigationThemeProvider` → `<Stack>` con `<Stack.Screen name="index" />` y cerrojo monotónico `hasBooted` (Zero White Flash).
- **12 rutas actuales en `app/`:**
  - Serán promovidas a pestañas raíz en `app/(tabs)/`: `app/index.tsx` (`/`), `app/stats-judge/index.tsx` (`/stats-judge`), `app/compare/index.tsx` (`/compare`), más la nueva `app/(tabs)/pokedex.tsx` (`/pokedex`).
  - Permanecen como pantallas hermanas en el `<Stack>` raíz (ocultando el Tab Bar automáticamente al hacer `push`): `app/pokemon/[id].tsx`, `app/pokemon/list.tsx`, `app/types/index.tsx`, `app/generations/index.tsx`, `app/favorites/index.tsx`, `app/top-tier.tsx`, `app/items/index.tsx`, `app/news/index.tsx`, `app/privacy.tsx`.
- **Referencias internas auditadas con `grep`:**
  - `HomeContainer.tsx`: navega a `/types`, `/generations`, `/favorites`, `/top-tier`, `/items`, `/compare`, `/stats-judge`, `/privacy`.
  - `PokemonSearchContainer.tsx`: navega a `/compare` desde el footer contextual *Comparar (N)* y a `/pokemon/[id]`.
  - `PokemonDetailContainer.tsx`: navega a `{ pathname: '/stats-judge', params: { pokemonId, pokemonName } }` desde la pestaña *Stats*.

### 2.3 Capa de Datos Actual de Pokédex (`src/features/pokedex/`)
- `pokedex.service.ts`: `fetchAllPokemonIndex()` ya descarga `GET /pokemon?limit=10000` en 1 sola petición y `usePokemonSearch` la cachea bajo `queryKey: [...queryKeys.pokedex, 'search-index']` con `staleTime: Infinity` (persistida `72 h` en `AsyncStorage`).
- **Hallazgo crítico sobre IDs de PokéAPI:**
  1. `GET /pokemon?limit=10000` devuelve tanto las especies del **National Pokédex** (`id: 1..1025+`, todas `< 10000`) como variedades/formas alternas (`id >= 10001`, ej. Mega, Gigantamax, formas regionales/cosméticas), muchas sin orden canónico ni artwork estándar.
  2. `adaptPokemonListToSearchIndex()` asigna `getSpriteUrl(id)` (sprites 96×96 para filas de búsqueda), mientras `PokemonCard` en cuadrícula usa `getOfficialArtworkUrl(id)` (ilustración HD oficial).
  3. `usePokemonList` actualmente siempre resuelve por `generation` o `type` (con fallback a `DEFAULT_POKEMON_TYPE = 'grass'`), por lo que todavía no tiene un modo `national` para mostrar `#001`–último.

### 2.4 Estructura Actual de `Home`, `PokemonNewsSheet` y Modales Globales
- `HomeView.tsx` (`158` LOC) + `HomeView.styles.ts` (`142` LOC): `headerTopRow` contiene `headerTitle` y `headerActions` (`themeButton` + `languageButton`). `NEWS_SHEET_CLEARANCE = 160`.
- `HomeContainer.tsx` (`123` LOC): mantiene `isThemeModalOpen` e `isLanguageModalOpen` localmente y renderiza `ThemeSelectorModal` y `LanguageSelectorModal` (ubicados hoy en `src/features/home/components/`).
- `PokemonNewsSheet.tsx` (`163` LOC): `<BottomSheet index={0} snapPoints={['25%', '90%']} enablePanDownToClose={false}>` con `BottomSheetFlatList`. No reporta todavía su `animatedIndex` al exterior.
- `PokemonListView.tsx` (`125` LOC), `StatsJudgeView.tsx` (`134` LOC) y `CompareView.tsx` (`152` LOC): siempre muestran botón `onBack` en `ScreenHeader` y tienen `paddingBottom` fijo (`spacing.lg` / `spacing.xxxl`), insuficiente cuando conviven con una barra flotante inferior.

---

## 3. Decisiones de Arquitectura (Ingeniería Liviana y Óptima)

### 3.1 Estructura de Rutas en Expo Router y Ocultamiento Automático en Pantallas Detalle

```mermaid
flowchart TD
    Root["app/_layout.tsx (Stack Raíz · Zero White Flash · NavigationThemeProvider)"]
    Tabs["app/(tabs)/_layout.tsx<br/>TabBarVisibilityProvider + Tabs (lazy=true, detachInactiveScreens=false)<br/>tabBar = FloatingTabBar (5 botones: 4 Tabs + 1 acción Menu)"]
    T1["app/(tabs)/index.tsx → /<br/>HomeContainer (sin Tema/Idioma en hero)"]
    T2["app/(tabs)/pokedex.tsx → /pokedex<br/>PokemonListContainer (mode='national', sin Back)"]
    T3["app/(tabs)/stats-judge.tsx → /stats-judge<br/>StatsJudgeContainer (sin Back, sync params seguros)"]
    T4["app/(tabs)/compare.tsx → /compare<br/>CompareContainer (sin Back)"]
    Menu["FloatingMenuModal (encima de cualquier Tab)<br/>Apariencia -> ThemeSelectorModal | Idioma -> LanguageSelectorModal | Privacidad -> /privacy"]
    StackScreens["Pantallas Hijas del Stack Raíz (cubren Tabs → Tab Bar oculto automáticamente)<br/>pokemon/[id] · pokemon/list · types · generations · favorites · top-tier · items · news · privacy"]

    Root --> Tabs
    Root --> StackScreens
    Tabs --> T1
    Tabs --> T2
    Tabs --> T3
    Tabs --> T4
    Tabs -. "5.º botón Menu (sin ruta vacía)" .-> Menu
```

1. **Grupo `app/(tabs)/` sin cambiar URLs públicas:** En Expo Router, el segmento `(tabs)` se omite en la URL:
   - `app/(tabs)/index.tsx` → `/` (reemplaza `app/index.tsx`).
   - `app/(tabs)/pokedex.tsx` → `/pokedex` (nueva ruta del National Dex `#001–último`; cero colisión con `/pokemon/list` ni `/pokemon/[id]`).
   - `app/(tabs)/stats-judge.tsx` → `/stats-judge` (reemplaza `app/stats-judge/index.tsx`).
   - `app/(tabs)/compare.tsx` → `/compare` (reemplaza `app/compare/index.tsx`).
2. **5.º botón `Menu` sin pantalla fantasma:** En `app/(tabs)/_layout.tsx` se declaran exactamente **4 `<Tabs.Screen>`** (`index`, `pokedex`, `stats-judge`, `compare`). El 5.º botón (**Menu**) vive dentro del `tabBar` personalizado (`FloatingTabBar`) como botón de acción nativo que abre `FloatingMenuModal` sin navegar ni alterar la pestaña activa.
3. **Ocultamiento automático en rutas detalle y overlays:**
   - Al navegar con `router.push` hacia `pokemon/[id]`, `pokemon/list`, `news`, `items`, `favorites`, `top-tier`, `privacy`, `types` o `generations`, la nueva pantalla se apila sobre `(tabs)` en el `<Stack>` raíz, ocultando el Tab Bar de forma nativa sin lógica condicional frágil.
   - Cuando `PokemonSearchOverlay` está abierto (en Home o Pokédex), al renderizarse como `<Modal transparent statusBarTranslucent>` de React Native sobre el árbol raíz, cubre completamente la cápsula flotante.
   - Al navegar desde `HomeContainer`, `PokemonSearchContainer` o `PokemonDetailContainer` hacia `/compare` o `/stats-judge`, usar **`router.navigate(...)`** en lugar de `router.push(...)` para saltar limpiamente a la pestaña viva existente en `(tabs)` sin duplicar pantallas en la pila.

### 3.2 Preservación Estricta de Estado y Cero Refetches Entre Tabs
- **Montaje perezoso + retención en memoria:** Configurar `<Tabs detachInactiveScreens={false} screenOptions={{ headerShown: false, lazy: true }}>`:
  - `lazy: true` evita montar `Pokédex`, `IV Check` y `Compare` durante el cold boot de `Home`.
  - `detachInactiveScreens={false}` (solo 4 pestañas ligeras) garantiza en Android Fabric e iOS que **ninguna pestaña se desmonte ni pierda el `contentOffset` de `FlatList`/`ScrollView`** ni sus estados locales (`useState`) al cambiar entre tabs.
- **Sincronización segura de params en `StatsJudgeContainer`:**
  - Al permanecer montado el tab `IV Check`, `StatsJudgeContainer` conservará un `lastAppliedRouteParamIdRef = useRef<number | null>(resolvedPokemonId)` para invocar `selectPokemon(...)` únicamente cuando llegue un `pokemonId` **nuevo y no nulo** desde `/pokemon/[id]`. Cambiar al tab `IV Check` desde la barra inferior (sin params nuevos) **jamás reinicia** especie, nivel, naturaleza, EVs, stats observados ni modo activo (`Desde Stats` / `Juez Rápido`).
- **Cero refetches HTTP:**
  - Todas las queries de `Home`, `Pokédex` (`staleTime: Infinity`), `IV Check` (`24 h`) y `Compare` (`15 min`) ya permanecen vigentes en `queryClient`, asegurando **0 peticiones de red** al alternar entre las 4 pestañas.

### 3.3 National Pokédex (`#001`–último) Sin Costo de Red Adicional
- **Reúso directo de la caché global `['pokedex', 'search-index']`:**
  - En `src/features/pokedex/services/pokedex.adapter.ts`:
    - Constante nombrada `NATIONAL_DEX_MAX_SPECIES_ID = 9999` (incluye dinámicamente desde `#001 Bulbasaur` hasta el último Pokémon del National Dex publicado por PokéAPI —actualmente `#1025 Pecharunt`— sin hardcodear `1025`, y excluye formas alternas `10001+`).
    - Función pura `adaptSearchIndexToNationalPokedex(searchIndex: readonly PokemonSearchResult[]): PokemonSummary[]`: filtra `1 <= id <= NATIONAL_DEX_MAX_SPECIES_ID`, deduplica por `id`, ordena ascendentemente `a.id - b.id` y proyecta `imageUrl: getOfficialArtworkUrl(id)` (`< 0.5 ms` en cliente).
  - En `src/features/pokedex/hooks/usePokemonList.ts`:
    - `UsePokemonListParams` añade `mode?: 'filtered' | 'national'` (default `'filtered'`, 100% retrocompatible).
    - Cuando `mode === 'national'`, consulta exactamente `queryKey: [...queryKeys.pokedex, 'search-index']` con `queryFn: fetchAllPokemonIndex`, `staleTime: Infinity` y transforma con `useMemo(() => adaptSearchIndexToNationalPokedex(data), [data])`.
    - **Beneficio:** 1 sola petición compartida entre el Buscador Global y la pestaña **Pokédex** (`0 ms` y `0` HTTP si alguno de los dos ya se hidrató).
- **Paginación progresiva en memoria + virtualización `O(1)` (`PokemonListView`):**
  - Para mantener memoria baja y 60fps estables en Android al recorrer `1,000+` tarjetas con ilustraciones HD, cuando el catálogo supera `60` ítems (como en National Dex), `PokemonListView` revela bloques progresivos de **`60` en `60`** vía `onEndReached` (`onEndReachedThreshold={0.6}`) con `initialNumToRender={10}`, `maxToRenderPerBatch={10}`, `windowSize={5}`, `removeClippedSubviews` y `getItemLayout` determinista (altura fija de fila para cuadrícula de 2 columnas).

### 3.4 Coordinación Hilo-UI entre `PokemonNewsSheet` y `FloatingTabBar`

```mermaid
sequenceDiagram
    participant User as Usuario (Gesto Vertical)
    participant Sheet as PokemonNewsSheet (@gorhom/bottom-sheet)
    participant Ctx as TabBarVisibilityContext (SharedValue 0..1)
    participant Bar as FloatingTabBar (Reanimated UI Thread)

    User->>Sheet: Arrastra hoja hacia arriba (30% -> 90%)
    Sheet->>Ctx: animatedIndex.value interpola 0.0 -> 1.0 (UI Thread, 0 JS renders)
    Ctx->>Bar: useAnimatedStyle: translateY 0 -> +hiddenOffsetY (en rango 0..0.35) y opacity 1 -> 0
    Sheet->>Ctx: onChange(1) -> setSheetExpanded(true) (1 sola vez al anclar)
    Ctx->>Bar: pointerEvents="none" y accessibilityElementsHidden=true
    User->>Sheet: Baja hoja a posición colapsada (90% -> 30%)
    Sheet->>Ctx: animatedIndex.value interpola 1.0 -> 0.0 (UI Thread)
    Ctx->>Bar: translateY +hiddenOffsetY -> 0 y opacity 0 -> 1
    Sheet->>Ctx: onChange(0) -> setSheetExpanded(false) -> pointerEvents="box-none"
```

- **Contexto compartido en `src/shared/components/TabBarVisibilityContext.tsx`:**
  - Expone `sheetExpandProgress: SharedValue<number>` (iniciado en `0`), `isSheetExpanded: boolean` y `setSheetExpanded: (expanded: boolean) => void`.
  - Provee `useOptionalTabBarVisibility()` para que `PokemonNewsSheet` pueda consumirse de forma segura incluso en pruebas o contextos fuera de `(tabs)`.
- **Fórmula de animación en hilo UI (`FloatingTabBar.tsx`):**
  - `hiddenOffsetY = metrics.floatingTabBar.height + bottomOffset + spacing.xl` (garantiza que la cápsula salga completamente fuera del borde inferior en cualquier dispositivo).
  - `translateY = interpolate(sheetExpandProgress.value, [0, 0.35, 1], [0, hiddenOffsetY, hiddenOffsetY], Extrapolation.CLAMP)`
  - `opacity = interpolate(sheetExpandProgress.value, [0, 0.3, 1], [1, 0, 0], Extrapolation.CLAMP)`
- **Guarda anti-bloqueo entre pestañas:** Cuando el usuario no está en la pestaña `Home` (`activeRouteName !== 'index'`), `FloatingTabBar` garantiza visibilidad (`translateY = 0`, `opacity = 1`, `pointerEvents="box-none"`), y al volver a `Home` vuelve a leer `sheetExpandProgress` sin quedarse jamás oculto por error.

### 3.5 Promoción de Modales Globales al Shell Compartido (`src/shared/components/`)
- Como el botón **Menu** del Tab Bar funciona desde cualquiera de las 4 pestañas raíz (`Home`, `Pokédex`, `IV Check`, `Compare`), `ThemeSelectorModal` y `LanguageSelectorModal` (que consumen exclusivamente `useTheme`, `useLanguageStore` y `@/shared/i18n`) se promueven desde `src/features/home/components/` hacia **`src/shared/components/`** junto con el nuevo **`FloatingMenuModal`** y **`FloatingTabBar`**.
- **DAG 100% acíclico preservado:** `app/(tabs)/_layout.tsx` importa únicamente desde `@/shared/components` y `@/shared/i18n`, sin crear ninguna dependencia de `shared` hacia `features/*`.

---

## 4. Contrato Visual, Métricas, Safe Area y Tema Claro / Oscuro

### 4.1 Constantes Exportadas en `src/shared/theme/spacing.ts` (`metrics.floatingTabBar`)
```typescript
floatingTabBar: {
  height: 64,            // Altura de la cápsula (ícono 22px + label 10px + punto 4px)
  horizontalMargin: 16,  // Margen lateral en 360dp -> cápsula de 328dp (62.4dp útiles por tab)
  bottomGap: 12,         // Separación mínima sobre safeAreaInsets.bottom (nunca pegada al borde)
  borderRadius: 32,      // Cápsula completa (radii.pill / height / 2)
  clearance: 92,         // Base reservada inferior (64 + 12 + 16 respiración) + insets.bottom
} as const
```
- **Posición inferior exacta:** `bottomOffset = Math.max(insets.bottom, spacing.xs) + metrics.floatingTabBar.bottomGap` (si `insets.bottom = 0` → `16dp`; en Android gestual `24dp` → `36dp`; en Android 3 botones `48dp` → `60dp`; en iOS *home indicator* `34dp` → `46dp`).
- **Reserva de contenido inferior (`bottomClearance`):** `metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs)` aplicada en:
  1. `PokemonNewsSheet`: `SHEET_SNAP_POINTS = ['30%', '90%']` (para que en reposo se lean limpiamente el título `"Pokémon News · View All"` y la primera tarjeta por encima de la cápsula, como en la referencia visual) + `listContent.paddingBottom = bottomClearance` + `HomeView.styles.ts` `NEWS_SHEET_CLEARANCE = 220`.
  2. `PokemonListView` (cuando `bottomTabClearance === true`): `listContent.paddingBottom = bottomClearance`.
  3. `StatsJudgeView` (cuando `bottomTabClearance === true`): `scrollContent.paddingBottom = bottomClearance`.
  4. `CompareView` (cuando `bottomTabClearance === true`): `scrollContent.paddingBottom = bottomClearance`.

### 4.2 Contrato de los 5 Botones del `FloatingTabBar` (`360dp`)

| Posición | Clave / Ruta | Ícono (22px) | Label i18n | Estado Activo | Detalle Adicional |
|:---:|---|---|---|---|---|
| 1 | `index` (`/`) | `PokeballTabIcon` (SVG 22px) | `tabs.home` | Ícono relleno `colors.primary` + label `colors.primary` + punto `4×4` `colors.primary` debajo | Tab inicial por defecto |
| 2 | `pokedex` (`/pokedex`) | `PokeballTabIcon` (variant outline/dex, 22px) | `tabs.pokedex` | Ícono `colors.primary` + label `colors.primary` + punto `4×4` debajo | Abre National Dex `#001–último` |
| 3 | `stats-judge` (`/stats-judge`) | `shield-checkmark` / `shield-checkmark-outline` | `tabs.ivCheck` | Ícono `colors.primary` + label `colors.primary` + punto `4×4` debajo | Preserva sesión de cálculo IV |
| 4 | `compare` (`/compare`) | `git-compare` / `git-compare-outline` | `tabs.compare` | Ícono `colors.primary` + label `colors.primary` + punto `4×4` debajo | Micro-badge circular `15×15` (`colors.categories.compare`, texto `9px` blanco) en esquina superior derecha del ícono solo cuando `compareCount > 0` (**0px extra de ancho**) |
| 5 | Acción `Menu` *(sin ruta)* | `grid` / `grid-outline` | `tabs.menu` | Resalta en `colors.primary` mientras `FloatingMenuModal` está abierto | Dispara `FloatingMenuModal` + `triggerLightImpact()` |

- **Tipografía y ergonomía en `360dp`:** Labels con `typography.micro` (`10px`), `numberOfLines={1}`, `adjustsFontSizeToFit`, `minimumFontScale={0.82}`. Punto indicador de `4×4` con contenedor fijo de altura `4px` en todos los tabs (`opacity: isFocused ? 1 : 0`) para eliminar cualquier desplazamiento vertical al cambiar de pestaña.
- **Accesibilidad:** Contenedor con `accessibilityRole="tablist"`, cada pestaña con `accessibilityRole="tab"`, `accessibilityState={{ selected: isFocused }}` y `accessibilityLabel` localizado; botón `Menu` con `accessibilityRole="button"`, `accessibilityState={{ expanded: isMenuOpen }}` y `accessibilityLabel={t('menu.openA11y')}`.

### 4.3 Menú Flotante (`FloatingMenuModal`) — Contenido y Comportamiento
- `<Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>` con `Pressable` backdrop scrim externo (`colors.overlay`) para cierre al tocar fuera o con botón Atrás de Android.
- Posicionado limpiamente como tarjeta flotante inferior (`marginHorizontal: 16`, `bottom: bottomOffset`, `borderRadius: radii.xxl`, `backgroundColor: colors.surface`, `...shadows.xl`).
- **3 filas compactas:**
  1. **Apariencia (`t('menu.appearance')`):** ícono dinámico (`contrast-outline` / `sunny-outline` / `moon`), valor actual a la derecha (ej. `Sistema · Claro`, `Claro`, `Oscuro`) + chevron → cierra `FloatingMenuModal` y abre `ThemeSelectorModal`.
  2. **Idioma (`t('menu.language')`):** ícono `globe-outline`, valor actual a la derecha (ej. `Automático · Español`, `English`) + chevron → cierra `FloatingMenuModal` y abre `LanguageSelectorModal`.
  3. **Política de Privacidad (`t('home.privacyPolicy')`):** ícono `shield-outline` + chevron → cierra `FloatingMenuModal` y navega con `router.push('/privacy')`. *(El enlace actual de `Privacy Policy` en `HomeView` permanece intacto durante el Ciclo 20 y se retirará en el Blueprint 21.)*

### 4.4 Compatibilidad Claro / Oscuro + Endurecimiento Android Fabric
- **Cápsula `FloatingTabBar` y tarjeta `FloatingMenuModal`:**
  - **Envoltorio externo (elevación/sombra):** `backgroundColor: colors.surface`, `borderRadius: 32` (cápsula) / `radii.xxl` (menú), `...shadows.xl`. Gracias a `createShadows` del Ciclo 19 (`resolveAndroidElevation(8, true) === 0`), en **Android Modo Oscuro** aplica `elevation: 0` + `borderWidth: 1, borderColor: colors.cardBorder` (`#2E343D`), y en **Modo Claro** aplica `elevation: 8` + `borderWidth: 0` (`borderColor: colors.transparent`).
  - **Envoltorio interno (recorte):** `overflow: 'hidden'` + `borderRadius` idéntico, aislando el recorte del contenedor con sombra para evitar artefactos rectangulares de Android Fabric al cambiar de tema en caliente.
- **0 colores hardcodeados:** 100% `useTheme` + `useThemedStyles` (`WeakMap` `O(1)`).

---

## 5. Contrato i18n — 8 Llaves Nuevas (Paridad 652 / 652 × 10 Idiomas)

Todas las etiquetas del Tab Bar han sido validadas para caber en `62.4dp` en pantallas de `360dp`:

| Llave i18n | `en` | `es` | `pt` | `fr` | `de` | `it` | `ja` | `ko` | `zh-Hans` | `zh-Hant` |
|---|---|---|---|---|---|---|---|---|---|---|
| `tabs.ivCheck` | `IV Check` | `IV Check` | `IV Check` | `IV Check` | `IV Check` | `IV Check` | `個体値` | `개체값` | `个体值` | `個體值` |
| `tabs.compare` | `Compare` | `Comparar` | `Comparar` | `Comparer` | `Vergleich` | `Confronta` | `比較` | `비교` | `对比` | `對比` |
| `tabs.menu` | `Menu` | `Menú` | `Menu` | `Menu` | `Menü` | `Menu` | `メニュー` | `메뉴` | `菜单` | `選單` |
| `pokedex.nationalSubtitle` | `All Pokémon · #001–#{{count}}` | `Todos los Pokémon · #001–#{{count}}` | `Todos os Pokémon · #001–#{{count}}` | `Tous les Pokémon · #001–#{{count}}` | `Alle Pokémon · #001–#{{count}}` | `Tutti i Pokémon · #001–#{{count}}` | `全ポケモン · #001〜#{{count}}` | `전체 포켓몬 · #001–#{{count}}` | `全部宝可梦 · #001–#{{count}}` | `全部寶可夢 · #001–#{{count}}` |
| `menu.title` | `Settings` | `Ajustes` | `Configurações` | `Paramètres` | `Einstellungen` | `Impostazioni` | `設定` | `설정` | `设置` | `設定` |
| `menu.appearance` | `Appearance` | `Apariencia` | `Aparência` | `Apparence` | `Darstellung` | `Aspetto` | `外観` | `화면 테마` | `外观` | `外觀` |
| `menu.language` | `Language` | `Idioma` | `Idioma` | `Langue` | `Sprache` | `Lingua` | `言語` | `언어` | `语言` | `語言` |
| `menu.openA11y` | `Open settings menu` | `Abrir menú de ajustes` | `Abrir menu de configurações` | `Ouvrir le menu des paramètres` | `Einstellungsmenü öffnen` | `Apri menu impostazioni` | `設定メニューを開く` | `설정 메뉴 열기` | `打开设置菜单` | `開啟設定選單` |

---

## 5B. Track 2 — Arquitectura de Tab Bar Global Persistente y Auto-Hide por Scroll

> **Política de cero inflación:** Track 2 mantiene **0 dependencias npm nuevas** y **0 llaves i18n nuevas** (paridad intacta en **`652 / 652` × 10 idiomas**).

### 5B.1 Elevación Global del Shell de Navegación (`app/_layout.tsx` + `app/(tabs)/_layout.tsx`)

```mermaid
flowchart TD
    Root["app/_layout.tsx (Stack Raíz · Zero White Flash · hasBooted)<br/>TabBarVisibilityProvider envuelve Stack + FloatingTabBar global"]
    Stack["Expo Router Stack Raíz"]
    Tabs["app/(tabs)/_layout.tsx<br/>Tabs (lazy=true, detachInactiveScreens=false, tabBar=() => null)<br/>Home · Pokédex · IV Check · Compare (vivos en memoria, 0 refetches)"]
    Sec["Pantallas Secundarias / Detalle en Stack<br/>pokemon/[id] · pokemon/list · types · generations<br/>favorites · top-tier · items · news · privacy"]
    Overlay["FloatingTabBar global (sobre Stack, debajo de <Modal> nativos)<br/>usePathname() + router + compareCount (@/features/compare)<br/>Home: max(sheetExpandProgress, scrollHideProgress) · Otras: scrollHideProgress"]
    Modals["Modales Nativos (<Modal statusBarTranslucent>)<br/>PokemonSearchOverlay · Move/Ability/Item/QuickPreview · FloatingMenuModal<br/>ThemeSelectorModal · LanguageSelectorModal (cubren FloatingTabBar de forma natural)"]

    Root --> Stack
    Root --> Overlay
    Stack --> Tabs
    Stack --> Sec
    Overlay -. "5.º botón Menu" .-> Modals
```

1. **Preservación intacta de Track 1 en `app/(tabs)/_layout.tsx`:**
   - Mantener `<Tabs detachInactiveScreens={false} screenOptions={{ headerShown: false, lazy: true }} tabBar={renderEmptyTabBar}>` (con `const renderEmptyTabBar = (): null => null;` fuera de render). Así las 4 pestañas raíz siguen montándose de forma perezosa y conservan 100% su estado local, posición de scroll y caché sin refetches HTTP.
2. **Elevación a `app/_layout.tsx`:**
   - Envolver el contenido de `isBootReady` con `<TabBarVisibilityProvider>` conteniendo `<Stack>` y `<FloatingTabBar compareCount={compareCount} />` como hermano posterior (mismo plano absoluto flotante sobre el `<Stack>`, sin alterar el cerrojo monotónico `hasBooted` ni provocar *white flash*).
   - `app/_layout.tsx` importa `useCompareStore` exclusivamente vía barrel **`@/features/compare`** (mismo patrón validado en Track 1) y pasa `compareCount` por prop, manteniendo **`0` imports desde `@/features/*` dentro de `src/shared/**`**.
   - **Modales nativos intactos:** Todos los `<Modal transparent statusBarTranslucent>` de la app (`PokemonSearchOverlay`, `MoveDetailModal`, `AbilityDetailModal`, `ItemDetailModal`, `PokemonQuickPreviewModal`, `FloatingMenuModal`, `ThemeSelectorModal`, `LanguageSelectorModal`, `ComparePickerModal`, `ClassicJudgeGuideModal`, `NaturePickerModal`, `JudgePokemonPickerModal`) se montan en la capa nativa superior de ventana de Android/iOS y cubren automáticamente el `FloatingTabBar` sin conflictos de `zIndex`.
3. **Desacoplamiento de `FloatingTabBar` (`src/shared/components/FloatingTabBar.tsx`):**
   - Elimina su dependencia de `BottomTabBarProps` (`state`, `navigation`). Su contrato público pasa a ser `export interface FloatingTabBarProps { compareCount?: number; }`.
   - Determina la pestaña activa con `usePathname()` mediante una función pura `resolveActiveRootTab(pathname: string): RootTabRouteName | null`:
     - `'/'` o `'/index'` → `'index'` (`Home`)
     - `'/pokedex'` → `'pokedex'` (`Pokédex`)
     - `'/stats-judge'` → `'stats-judge'` (`IV Check`)
     - `'/compare'` → `'compare'` (`Compare`)
     - Cualquier ruta secundaria/detalle (`/pokemon/...`, `/types`, `/generations`, `/favorites`, `/top-tier`, `/items`, `/news`, `/privacy`) → **`null`** (ninguno de los 4 tabs aparece activo, comunicando al usuario que está en una vista secundaria y puede saltar con un toque a cualquiera de los 4 hubs; `Menu` continúa iluminándose mientras `FloatingMenuModal` está abierto).
   - **Navegación limpia desde pantallas apiladas del `<Stack>`:** Al pulsar un tab destino (`targetPath`):
     - Si ya coincide con la ruta raíz activa (`activeTab === targetKey`), solo dispara `triggerLightImpact()` (no-op sin duplicar historial).
     - Si el usuario está en una pantalla secundaria apilada (`router.canDismiss()` es `true`), ejecuta:
       ```typescript
       tabBarVisibility?.resetScrollHide();
       if (router.canDismiss()) {
         router.dismissAll();
       }
       router.navigate(targetPath);
       ```
       Desapila limpiamente las pantallas secundarias sobre `(tabs)` sin desmontar el grupo `(tabs)` ni dejar pantallas colgadas o duplicadas en el historial.
   - **Reseteo automático por cambio de ruta:** `useEffect(() => { tabBarVisibility?.resetScrollHide(); }, [pathname])` restablece `scrollHideProgress` a `0` cada vez que cambia `pathname` (entrar a una pantalla o volver con `Back`), evitando que el Tab Bar quede jamás atrapado oculto en una vista nueva o corta.

### 5B.2 Ampliación de `TabBarVisibilityContext` y Contrato Matemático de `useTabBarScroll`

1. **`TabBarVisibilityContextValue` (`src/shared/components/TabBarVisibilityContext.tsx`):**
   ```typescript
   export interface TabBarVisibilityContextValue {
     sheetExpandProgress: SharedValue<number>;
     isSheetExpanded: boolean;
     setSheetExpanded: (expanded: boolean) => void;
     scrollHideProgress: SharedValue<number>;
     isScrollHidden: boolean;
     setScrollHidden: (hidden: boolean) => void;
     resetScrollHide: () => void;
   }
   ```
   - `resetScrollHide()` anima `scrollHideProgress.value = withTiming(0, { duration: 200 })` y llama `setScrollHidden(false)`.
   - **Fusión de disparadores en `FloatingTabBar` (hilo UI):**
     - En `Home` (`isHomeTab === true`): `effectiveProgress = Math.max(sheetProgress.value, scrollProgress.value)`. `isHidden = Boolean(tabBarVisibility?.isSheetExpanded || tabBarVisibility?.isScrollHidden)`.
     - Fuera de `Home`: `effectiveProgress = scrollProgress.value`. `isHidden = Boolean(tabBarVisibility?.isScrollHidden)`.
     - Ambas fuentes alimentan exactamente la misma física `interpolate` (`translateY: 0 -> hiddenOffsetY`, `opacity: 1 -> 0`) y `pointerEvents={isHidden ? 'none' : 'box-none'}`.
   - **En `PokemonNewsSheet`:** cuando `handleSheetChange(0)` ancla el sheet de vuelta en `30%`, llamar `tabBarVisibility?.setSheetExpanded(false)` y `tabBarVisibility?.resetScrollHide()` para garantizar que el Tab Bar siempre reaparezca limpiamente al bajar el sheet.

2. **Hook liviano `useTabBarScroll` (`src/shared/components/useTabBarScroll.ts`, re-exportado en `src/shared/components/index.ts`):**
   - **Constantes nombradas anti-parpadeo:**
     - `TOP_ALWAYS_VISIBLE_OFFSET = 16` (`offsetY <= topThreshold` → siempre mostrar)
     - `HIDE_SCROLL_DELTA = 12` (desplazamiento acumulado hacia abajo `> 12px` → ocultar)
     - `SHOW_SCROLL_DELTA = 8` (desplazamiento acumulado hacia arriba `> 8px` → mostrar)
     - `BOTTOM_BOUNCE_TOLERANCE = 24` (ignorar eventos en la franja final `offsetY + viewportHeight >= contentHeight - 24` para bloquear el *overscroll bounce* al tocar fondo)
     - `MIN_SCROLLABLE_OVERFLOW = 32` (si `contentHeight - viewportHeight < 32`, no ocultar nunca)
     - `HIDE_DURATION_MS = 220`, `SHOW_DURATION_MS = 200`, `SCROLL_EVENT_THROTTLE_MS = 16`.
   - **Algoritmo sin re-renders JS (100% basado en `useRef` + `SharedValue`):**
     1. Ignorar `offsetY < 0` (rebote superior iOS / pull-to-refresh).
     2. Si `contentHeight > 0 && viewportHeight > 0`: si el contenido no excede `viewportHeight + MIN_SCROLLABLE_OVERFLOW`, mantener visible; si `offsetY + viewportHeight >= contentHeight - BOTTOM_BOUNCE_TOLERANCE`, actualizar `lastOffsetYRef` e ignorar el rebote inferior.
     3. Si `offsetY <= topThreshold`: si estaba oculto, disparar `scrollHideProgress -> 0` y `setScrollHidden(false)`.
     4. Calcular `delta = offsetY - lastOffsetYRef.current`; si cambia de signo respecto a `accumulatedDeltaRef`, reiniciar el acumulador a `delta`, de lo contrario acumular `accumulatedDeltaRef += delta`.
     5. Si `accumulatedDelta > HIDE_SCROLL_DELTA` y `!isHiddenRef` → `scrollHideProgress.value = withTiming(1, { duration: 220 })`, `setScrollHidden(true)`.
     6. Si `accumulatedDelta < -SHOW_SCROLL_DELTA` y `isHiddenRef` → `scrollHideProgress.value = withTiming(0, { duration: 200 })`, `setScrollHidden(false)`.
   - **Retorno DRY (ahorra líneas en las vistas cerca de `180 LOC`):**
     `{ onScroll, scrollEventThrottle: 16, bottomClearance, resetTabBar }`, donde `bottomClearance = metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs)`.
   - **Caso especial `PokemonDetailView` (`usePokemonDetailParallax.ts`):**
     - `PokemonDetailView` usa un único `<Animated.ScrollView>` con `useAnimatedScrollHandler` (las 4 pestañas `About`/`Stats`/`Moves`/`Encounters` viven dentro de `sheetSurface`, sin listas verticales anidadas) y realiza un `scrollTo({ y: initialScrollOffset, animated: false })` inicial al montarse (`initialScrollOffset ≈ 0.30 * screenHeight`).
     - Por ello, la detección direccional con la misma histéresis (`HIDE_SCROLL_DELTA = 12`, `SHOW_SCROLL_DELTA = 8`, `BOTTOM_BOUNCE_TOLERANCE = 24`) se integra directamente dentro del worklet `useAnimatedScrollHandler` de `usePokemonDetailParallax.ts` usando **`isReadyShared`** (ignorando el posicionamiento inicial automático) y **`topVisibleThreshold = initialScrollOffset + 16`** (de modo que al abrir `/pokemon/[id]` o bajar la hoja al zoom `1.5×`, el Tab Bar permanezca visible, y solo se oculte al hacer `scroll down` para leer contenido!). Al cambiar de pestaña interna (`About`/`Stats`/`Moves`/`Encounters`), invocar `tabBarVisibility?.resetScrollHide()`.

### 5B.3 Auditoría Completa de Todos los Contenedores Scrollables del Repositorio (LOC Reales)

| # | Archivo | Contenedor | LOC actual | Riesgo `≤ 180 LOC` | `useTabBarScroll` | `bottomClearance` (`92 + insets.bottom`) | Acción requerida en `B20-UI-02` |
|---|---|---|:---:|:---:|:---:|:---:|---|
| 1 | `src/features/home/components/HomeView.tsx` | `<ScrollView>` | `118` | 🟢 Bajo | ✅ Sí | ✅ Ya tiene `NEWS_SHEET_CLEARANCE = 220` | Conectar `onScroll` + `scrollEventThrottle={16}` al `<ScrollView>` (convive con `PokemonNewsSheet` vía `Math.max`). |
| 2 | `src/features/news/components/PokemonNewsSheet.tsx` | `<BottomSheet>` + `<BottomSheetFlatList>` | **`178`** | 🔴 **Alto** (`2` LOC margen) | ❌ Usa `animatedIndex` | ✅ Ya aplicado | Al colapsar (`index === 0`), llamar también `resetScrollHide()`. **Extraer `createNewsSheetStyles` a `PokemonNewsSheet.styles.ts`** para mantener `< 150` LOC. |
| 3 | `src/features/pokedex/components/PokemonListView.tsx` | `<FlatList>` | **`170`** | 🟠 **Alto** (`10` LOC margen) | ✅ Sí | ✅ Siempre activo *(tab y `/pokemon/list`)* | Conectar `useTabBarScroll()`, aplicar `bottomClearance` en todos los modos (el Tab Bar ahora también aparece en `/pokemon/list`). **Extraer estilos a `PokemonListView.styles.ts`** para quedar `≤ 155` LOC. |
| 4 | `src/features/stats-judge/components/StatsJudgeView.tsx` | `<ScrollView>` | `144` | 🟡 Medio | ✅ Sí | ✅ Siempre activo | Conectar `useTabBarScroll()`, llamar `resetTabBar()` al alternar entre `Desde Stats` y `Juez Rápido`. |
| 5 | `src/features/compare/components/CompareView.tsx` | `<ScrollView>` | `158` | 🟡 Medio | ✅ Sí | ✅ Siempre activo | Conectar `useTabBarScroll()`, aplicar `bottomClearance` siempre. |
| 6 | `src/features/pokemon-detail/components/PokemonDetailView.tsx` | `<Animated.ScrollView>` | **`168`** | 🟠 **Alto** (`12` LOC margen) | ✅ Worklet en `usePokemonDetailParallax.ts` | ✅ `bottomSpacer` dinámico (`bottomClearance`) | Integrar histéresis en `usePokemonDetailParallax.ts` (`topThreshold = initialScrollOffset + 16`, solo tras `isReady`); llamar `resetScrollHide()` al cambiar `activeTab`. Mantener `PokemonDetailView.tsx ≤ 180` LOC. |
| 7 | `src/features/pokedex/components/TypeListContainer.tsx` | `<FlatList>` | `128` | 🟢 Bajo | ✅ Sí | ✅ Añadir `bottomClearance` | Conectar `useTabBarScroll()` + `edges={['top','left','right']}` + `paddingBottom: bottomClearance`. |
| 8 | `src/features/pokedex/components/GenerationsListContainer.tsx` | `<FlatList>` | `99` | 🟢 Bajo | ✅ Sí | ✅ Añadir `bottomClearance` | Conectar `useTabBarScroll()` + `edges={['top','left','right']}` + `paddingBottom: bottomClearance`. |
| 9 | `src/features/favorites/components/FavoritesView.tsx` | `<FlatList>` | `133` | 🟢 Bajo | ✅ Sí | ✅ Añadir `bottomClearance` | Conectar `useTabBarScroll()` + `edges={['top','left','right']}` + `paddingBottom: bottomClearance`. |
| 10 | `src/features/top-tier/components/TopTierView.tsx` | `<FlatList>` | `141` | 🟢 Bajo | ✅ Sí | ✅ Añadir `bottomClearance` | Conectar `useTabBarScroll()`, llamar `resetTabBar()` en `handleToggleSortOrder` (al volver al puesto `#1`). |
| 11 | `src/features/items/components/ItemsCatalogView.tsx` | `<FlatList>` | **`174`** | 🔴 **Alto** (`6` LOC margen) | ✅ Sí | ✅ Añadir `bottomClearance` | Conectar `useTabBarScroll()`, llamar `resetTabBar()` en `handleSelectCategory`. **Extraer `getItemLayout` o helper de cuerpo vacío a archivo auxiliar** para quedar `≤ 165` LOC. |
| 12 | `src/features/news/components/NewsFeedView.tsx` | `<FlatList>` | `149` | 🟡 Medio | ✅ Sí | ✅ Añadir `bottomClearance` | Conectar `useTabBarScroll()`, llamar `resetTabBar()` al cambiar `selectedTopic` (cuando hace `scrollToOffset(0)`). |
| 13 | `src/features/legal/components/PrivacyPolicyView.tsx` | `<ScrollView>` | `150` | 🟡 Medio | ✅ Sí | ✅ Actualizar `bottomSpacer` con `bottomClearance` | Conectar `useTabBarScroll()` + `edges={['top','left','right']}` + `bottomSpacer` dinámico. |

- **Exclusiones explícitas (NO conectar `useTabBarScroll`):**
  - Barras horizontales de chips/presets (`NewsTopicFilterBar`, `ItemsCategoryBar`, `JudgePresetsBar`, `JudgeStatInputRow`).
  - Listas/scrolls internos de modales `<Modal>` (`PokemonSearchOverlayBody`, `MoveDetailCard`, `AbilityDetailCard`, `ItemDetailCard`, `ClassicJudgeGuideModal`, `NaturePickerModal`, `JudgePokemonPickerModal`, `LanguageSelectorModal`).

---

## 6. Tickets Atómicos y Orden de Ejecución (`B20-`)

```mermaid
flowchart LR
    DATA["B20-DATA-01 ✅<br/>(02-data)<br/>National Dex #1–último"] --> UI1["B20-UI-01 ✅<br/>(03-ui)<br/>FloatingTabBar + Menu"]
    PLAT1["B20-PLAT-01 ✅<br/>(04-platform)<br/>8 llaves × 10 idiomas"] --> UI1
    UI1 --> PLAT2["B20-PLAT-02 ✅<br/>(04-platform)<br/>app/(tabs)/ + _layout.tsx"]
    PLAT2 --> UI2["B20-UI-02 ✅<br/>(03-ui)<br/>TabBar global + useTabBarScroll<br/>+ 13 vistas scrollables"]
    UI2 --> PLAT3["B20-PLAT-03 ✅<br/>(04-platform)<br/>Elevar TabBar a app/_layout.tsx<br/>+ tabBar=null en (tabs)"]
    PLAT3 --> QA["B20-QA-01 ✅<br/>(05-qa)<br/>Gate QA Unificado (Track 1 + 2)"]
```

### Ticket `B20-DATA-01` — National Pokédex (`#001`–último) sobre Caché Compartida (`02-data`)
- **Jurisdicción:** `src/features/pokedex/types/pokedex.types.ts`, `src/features/pokedex/services/pokedex.adapter.ts`, `src/features/pokedex/services/index.ts`, `src/features/pokedex/hooks/usePokemonList.ts`.
- **Requisitos técnicos:**
  1. Exportar `NATIONAL_DEX_MAX_SPECIES_ID = 9999` y `adaptSearchIndexToNationalPokedex(searchIndex: readonly PokemonSearchResult[]): PokemonSummary[]` en `pokedex.adapter.ts` (filtra `1 <= id <= NATIONAL_DEX_MAX_SPECIES_ID`, deduplica por `id`, ordena ascendentemente `a.id - b.id` y asigna `getOfficialArtworkUrl(id)`).
  2. Extender `UsePokemonListParams` en `pokedex.types.ts` añadiendo `mode?: 'filtered' | 'national'`.
  3. Actualizar `usePokemonList` para soportar `mode === 'national'` reutilizando exactamente `queryKey: [...queryKeys.pokedex, 'search-index']`, `queryFn: fetchAllPokemonIndex` y `staleTime: Infinity` (compartido con `usePokemonSearch`), proyectando el National Dex con `useMemo`.
  4. Mantener **100% intacto** el comportamiento actual cuando `mode` es `'filtered'` u omitido (`generation` / `type`).
- **Criterios de aceptación:** `0` imports de RN/Expo en `02-data`, `0` `any`, comentarios bilingües EN/ES, `adaptSearchIndexToNationalPokedex` devuelve `#001` hasta el último ID `< 10000` en orden estricto excluyendo formas `10001+`, y cambiar entre Buscador y National Dex dispara **`0` peticiones HTTP extra**.

### Ticket `B20-PLAT-01` — 8 Llaves i18n con Paridad Estricta en los 10 Idiomas (`04-platform`)
- **Jurisdicción:** `src/shared/i18n/locales/*.json` (10 diccionarios).
- **Requisitos técnicos:**
  1. Añadir las **8 llaves nuevas** definidas en la Sección 5 (`tabs.ivCheck`, `tabs.compare`, `tabs.menu`, `pokedex.nationalSubtitle`, `menu.title`, `menu.appearance`, `menu.language`, `menu.openA11y`) en los 10 diccionarios.
  2. Verificar `652/652` llaves hoja idénticas, `0` valores vacíos, interpolación `{{count}}` idéntica en `pokedex.nationalSubtitle` en los 10 idiomas y etiquetas de `tabs.*` cortas válidas para `360dp`.
- **Criterios de aceptación:** `npx tsc --noEmit` verde (`TranslationDictionary`), paridad `652/652 × 10` verificada y **0 dependencias npm nuevas**.

### Ticket `B20-UI-01` — `FloatingTabBar`, `FloatingMenuModal`, Coordinación Reanimated con `PokemonNewsSheet`, Limpieza Cabecera Home y Adaptación de Vistas Raíz (`03-ui`)
- **Jurisdicción:** `src/shared/theme/spacing.ts`, `src/shared/components/**`, `src/features/home/components/**`, `src/features/news/components/PokemonNewsSheet.tsx`, `src/features/pokedex/components/**`, `src/features/stats-judge/components/**`, `src/features/compare/components/**`, `src/features/pokemon-detail/components/PokemonDetailContainer.tsx`.
- **Requisitos técnicos (cada componente UI `≤ 180 LOC`, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, comentarios EN/ES):**
  1. **Métricas (`src/shared/theme/spacing.ts`):** Añadir `metrics.floatingTabBar` (`height: 64`, `horizontalMargin: 16`, `bottomGap: 12`, `borderRadius: 32`, `clearance: 92`).
  2. **Shell compartido (`src/shared/components/` + barrel `index.ts` puro `.ts`):**
     - `TabBarVisibilityContext.tsx`: `TabBarVisibilityProvider`, `useTabBarVisibility`, `useOptionalTabBarVisibility` con `sheetExpandProgress: SharedValue<number>` + `isSheetExpanded` / `setSheetExpanded`.
     - `PokeballTabIcon.tsx`: micro-SVG (`react-native-svg`) liviano para `Home` (relleno activo / outline inactivo) y `Pokédex` (outline).
     - Promover `ThemeSelectorModal` (+ `.styles.ts`) y `LanguageSelectorModal` (+ `.styles.ts`) a `src/shared/components/` (eliminando sus copias antiguas en `src/features/home/components/`).
     - `FloatingMenuModal.tsx` + `FloatingMenuModal.styles.ts`: menú flotante Android-safe sobre scrim con **Apariencia** (valor actual → abre `ThemeSelectorModal`), **Idioma** (idioma actual → abre `LanguageSelectorModal`) y **Política de Privacidad** (`/privacy`).
     - `FloatingTabBar.tsx` + `FloatingTabBar.styles.ts`: implementa `BottomTabBarProps` de `@react-navigation/bottom-tabs` con cápsula flotante (`useSafeAreaInsets()`), los **5 botones exactos** (`Home`, `Pokédex`, `IV Check`, `Compare` con micro-badge si `compareCount > 0`, `Menu`), punto indicador activo de `4×4`, `triggerLightImpact()`, accesibilidad `tablist`/`tab`/`accessibilityState`, animación UI-thread Reanimated (`translateY` + `opacity` + `pointerEvents="none"` al expandir `PokemonNewsSheet`), guarda anti-bloqueo al cambiar de tab, y endurecimiento Android Fabric (sombra externa `shadows.xl` + recorte interno `overflow: 'hidden'`).
  3. **Coordinación `PokemonNewsSheet.tsx`:** Conectar `useOptionalTabBarVisibility()` pasando `animatedIndex={tabBarVisibility?.sheetExpandProgress}`, `onChange={(idx) => tabBarVisibility?.setSheetExpanded(idx > 0)}`, ajustar `SHEET_SNAP_POINTS = ['30%', '90%']` y reservar `paddingBottom` inferior con `useSafeAreaInsets()` + `metrics.floatingTabBar.clearance`.
  4. **Limpieza estricta de cabecera en `HomeView.tsx` / `HomeContainer.tsx`:**
     - Retirar **únicamente** los botones de Tema e Idioma de `headerTopRow` y los estados locales de `ThemeSelectorModal`/`LanguageSelectorModal` de `HomeContainer`.
     - Mantener intactos el resto de elementos del Home (`subtitle`, buscador, cuadrícula `3×2`, tarjeta `IV Check`, enlace `Privacy Policy`, `PokemonNewsSheet`) y subir `NEWS_SHEET_CLEARANCE` a `220` en `HomeView.styles.ts`.
     - Cambiar `handleOpenCompare` y `handleOpenStatsJudge` a `router.navigate(...)`.
  5. **Adaptación de las 3 vistas raíz restantes:**
     - `PokemonListContainer` / `PokemonListView`: añadir props opcionales `mode?: 'filtered' | 'national'`, `showBackButton?: boolean` (default `true`) y `bottomTabClearance?: boolean` (default `false`); en modo `national` mostrar subtítulo `pokedex.nationalSubtitle` (`#001–#1025`), paginación progresiva en memoria de `60` en `60` + `getItemLayout` y `paddingBottom` reservado cuando `bottomTabClearance` esté activo.
     - `StatsJudgeContainer` / `StatsJudgeView`: añadir `showBackButton?: boolean` (default `true`) y `bottomTabClearance?: boolean` (default `false`); sincronizar `resolvedPokemonId` desde params de ruta mediante `lastAppliedRouteParamIdRef` para que llegar desde `/pokemon/[id]` seleccione ese Pokémon sin resetear estado al alternar tabs manualmente.
     - `CompareContainer` / `CompareView`: añadir `showBackButton?: boolean` (default `true`) y `bottomTabClearance?: boolean` (default `false`).
     - Actualizar `PokemonSearchContainer` (`/compare`) y `PokemonDetailContainer` (`/stats-judge`) a `router.navigate(...)`.
- **Criterios de aceptación:** `0` componentes > `180` LOC, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, `0` imports circulares, barrels `.ts` puros, Android Fabric safe en Claro y Oscuro.

### Ticket `B20-PLAT-02` — Grupo de Rutas `app/(tabs)/` + `Stack` Padre (`04-platform`)
- **Jurisdicción:** `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/pokedex.tsx`, `app/(tabs)/stats-judge.tsx`, `app/(tabs)/compare.tsx`, y eliminación de `app/index.tsx`, `app/stats-judge/index.tsx`, `app/compare/index.tsx`.
- **Requisitos técnicos:**
  1. Crear `app/(tabs)/_layout.tsx` envolviendo `<Tabs detachInactiveScreens={false} screenOptions={{ headerShown: false, lazy: true }} tabBar={renderFloatingTabBar}>` dentro de `<TabBarVisibilityProvider>` con las 4 rutas reales (`index`, `pokedex`, `stats-judge`, `compare`).
  2. Crear los 4 wrappers ligeros en `app/(tabs)/` importando exclusivamente desde barrels `@/features/*` (`showBackButton={false}` y `bottomTabClearance` en `pokedex`, `stats-judge` y `compare`).
  3. Eliminar las rutas duplicadas `app/index.tsx`, `app/stats-judge/index.tsx` y `app/compare/index.tsx`.
  4. Actualizar `app/_layout.tsx` cambiando `<Stack.Screen name="index" />` por `<Stack.Screen name="(tabs)" />`, manteniendo el cerrojo monotónico `hasBooted` (Zero White Flash) y dejando todas las rutas de detalle/secundarias en el `Stack` raíz.
- **Criterios de aceptación:** `0` lógica de negocio ni `StyleSheet` en `app/**`, `0` deep imports, `0` conflictos de rutas Expo Router, `0` dependencias npm nuevas y `npx tsc --noEmit` con `0` errores.

### Ticket `B20-UI-02` *(Track 2)* — `FloatingTabBar` Global Desacoplado, `useTabBarScroll` y Adaptación de las 13 Vistas Scrollables (`03-ui`)
- **Jurisdicción:** `src/shared/components/TabBarVisibilityContext.tsx`, `src/shared/components/useTabBarScroll.ts`, `src/shared/components/FloatingTabBar.tsx`, `src/shared/components/index.ts`, y las vistas listadas en la tabla de la Sección `5B.3` (`home`, `news`, `pokedex`, `stats-judge`, `compare`, `pokemon-detail`, `favorites`, `top-tier`, `items`, `legal`).
- **Requisitos técnicos:**
  1. **Ampliar `TabBarVisibilityContext.tsx`:** añadir `scrollHideProgress: SharedValue<number>`, `isScrollHidden: boolean`, `setScrollHidden(hidden)` y `resetScrollHide()` (`withTiming(0, { duration: 200 })`).
  2. **Crear `useTabBarScroll.ts` (y exportar en `src/shared/components/index.ts` puro `.ts`):** implementar el algoritmo direccional con histéresis de la Sección `5B.2` (`HIDE_SCROLL_DELTA = 12`, `SHOW_SCROLL_DELTA = 8`, `TOP_ALWAYS_VISIBLE_OFFSET = 16`, `BOTTOM_BOUNCE_TOLERANCE = 24`, `MIN_SCROLLABLE_OVERFLOW = 32`, `0` re-renders JS durante el scroll) retornando `{ onScroll, scrollEventThrottle, bottomClearance, resetTabBar }`.
  3. **Desacoplar `FloatingTabBar.tsx`:** eliminar `BottomTabBarProps`; recibir `{ compareCount?: number }`; usar `usePathname()` + `useRouter()`; implementar `resolveActiveRootTab(pathname)` (retornando `null` en rutas secundarias); navegar limpio con `if (router.canDismiss()) router.dismissAll(); router.navigate(targetPath);`; combinar `Math.max(sheetProgress.value, scrollProgress.value)` en `Home` y `scrollProgress.value` fuera de `Home`; resetear `scrollHideProgress -> 0` en cada cambio de `pathname`. Mantener `0` imports desde `@/features/*` dentro de `src/shared/**`, `0` dependencias nuevas y endurecimiento Android Fabric intacto.
  4. **Conectar las 13 pantallas de la Sección `5B.3`:**
     - Conectar `useTabBarScroll` y `bottomClearance` (`metrics.floatingTabBar.clearance + Math.max(insets.bottom, spacing.xs)`) + `edges={['top','left','right']}` en `HomeView`, `PokemonListView` (tanto tab como `/pokemon/list`), `StatsJudgeView`, `CompareView`, `TypeListContainer`, `GenerationsListContainer`, `FavoritesView`, `TopTierView`, `ItemsCatalogView`, `NewsFeedView` y `PrivacyPolicyView`.
     - Integrar detección direccional worklet en `usePokemonDetailParallax.ts` (`topThreshold = initialScrollOffset + 16`, ignorando el `scrollTo` inicial previo a `isReady`), actualizar `bottomSpacer` de `PokemonDetailView` con `bottomClearance` y llamar `resetScrollHide()` al cambiar entre `About`/`Stats`/`Moves`/`Encounters`.
     - En `PokemonNewsSheet.tsx`, llamar `resetScrollHide()` al volver a índice `0`.
     - **Control estricto de `≤ 180 LOC`:** extraer estilos/helpers en archivos al límite (`PokemonNewsSheet.tsx` `178` LOC → `PokemonNewsSheet.styles.ts`, `ItemsCatalogView.tsx` `174` LOC, `PokemonListView.tsx` `170` LOC → `PokemonListView.styles.ts`, `PokemonDetailView.tsx` `168` LOC).
- **Criterios de aceptación:** `0` archivos UI > `180` LOC, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, `0` `any`, `0` imports de `@/features/*` en `src/shared/**`, barrels `.ts` puros, `0` llaves i18n nuevas, `0` dependencias npm nuevas y comentarios bilingües EN/ES.

### Ticket `B20-PLAT-03` *(Track 2)* — Elevación del Shell Global a `app/_layout.tsx` y `tabBar={() => null}` en `app/(tabs)/_layout.tsx` (`04-platform`)
- **Jurisdicción:** `app/_layout.tsx`, `app/(tabs)/_layout.tsx` (y verificar wrappers de `app/(tabs)/` si `bottomTabClearance` pasa a ser automático).
- **Requisitos técnicos:**
  1. En `app/(tabs)/_layout.tsx`: retirar `TabBarVisibilityProvider`, `FloatingTabBar` y `useCompareStore`; pasar `tabBar={renderEmptyTabBar}` (`const renderEmptyTabBar = (): null => null;`) manteniendo intactos `detachInactiveScreens={false}` y `screenOptions={{ headerShown: false, lazy: true }}`.
  2. En `app/_layout.tsx`: importar `useCompareStore` vía barrel `@/features/compare` y `FloatingTabBar`, `TabBarVisibilityProvider` vía `@/shared/components`; envolver el árbol bajo `isBootReady` con `<TabBarVisibilityProvider>` renderizando `<Stack screenOptions={stackScreenOptions}>...</Stack>` seguido de `<FloatingTabBar compareCount={compareCount} />`, preservando intactos `hasBooted` (Zero White Flash), `NavigationThemeProvider` y `StatusBar`.
- **Criterios de aceptación:** `0` lógica de negocio ni `StyleSheet` en `app/**`, `0` deep imports, `0` dependencias npm nuevas, `npx tsc --noEmit` verde y modales nativos cubriendo el Tab Bar sin regresiones.

### Ticket `B20-QA-01` *(Gate Unificado Track 1 + Track 2)* — Auditoría Integral y Gate QA de Cierre (`05-qa`)
- **Entregable:** `docs/audit/32_CYCLE20_FLOATING_TAB_BAR_QA.md`.
- **Verificaciones automatizadas obligatorias:**
  1. `npx tsc --noEmit` (`0` errores) y `npx expo-doctor` (`18/18` checks).
  2. `0` dependencias npm nuevas en `package.json`.
  3. Paridad estricta **`652 / 652` llaves × 10 idiomas**, `0` valores vacíos, `0` llaves huérfanas.
  4. `100%` barrels `.ts` puros, `0` deep imports, `0` imports de `@/features/*` en `src/shared/**`, `0` ciclos en DAG, `0` RN/Expo en `02-data`, `0` `any`, `0` StyleSheets estáticos, **`0` archivos UI > `180` LOC** (verificando explícitamente `PokemonNewsSheet`, `ItemsCatalogView`, `PokemonListView`, `PokemonDetailView` y `FloatingTabBar`), `100%` comentarios EN/ES.
  5. Pruebas unitarias/offline verificando:
     - `adaptSearchIndexToNationalPokedex` (orden `#1 → último < 10000`, exclusión `>= 10001`, deduplicación y artwork oficial).
     - `resolveActiveRootTab` (mapeo exacto de los 4 tabs raíz y `null` para rutas secundarias/detalle).
     - Lógica pura de histéresis de `useTabBarScroll` (bajar `> 12px` oculta, subir `> 8px` muestra, `offsetY <= 16` siempre visible, ignora `offsetY < 0`, listas cortas y rebote inferior).

---

## 7. Matriz de Validación Manual Obligatoria en Emulador (Track 1 + Track 2 · Android + iOS)

| # | Escenario a validar en emulador | Resultado esperado (PASS) |
|---|---|---|
| 1 | **Layout de cápsula en `360dp` (Claro y Oscuro)** | Los 5 botones (`Home`, `Pokédex`, `IV Check`, `Compare`, `Menu`) se leen sin truncamiento ni solapamiento, con punto indicador bajo el activo, despegados de bordes laterales e inferior sobre la barra del sistema (`safeArea`), y sin artefactos rectangulares en Android Oscuro. |
| 2 | **Cabecera Home limpia + resto intacto** | Sin botones de Tema ni Idioma arriba en `Home`; buscador, `3×2` `CategoryCard`, tarjeta `IV Check`, enlace `Privacy Policy` y `PokemonNewsSheet` sin cambios no solicitados. |
| 3 | **Gesto de `PokemonNewsSheet` ↔ `FloatingTabBar`** | En reposo (`30%`), título `"Pokémon News"` y 1.ª noticia visibles sobre la cápsula. Al arrastrar hacia arriba (`90%`), la cápsula se desliza suavemente hacia abajo fuera de pantalla (`pointerEvents="none"`). Al bajar el sheet, regresa con suavidad sin conflicto con el scroll del cuerpo de Home. |
| 4 | **National Pokédex (`#001`–último)** | Tocar **Pokédex** lista desde `#001 Bulbasaur` en orden ascendente hasta la última especie nacional (sin variedades `10001+`), con scroll fluido, *long press* Quick Preview funcional y último elemento totalmente visible sobre la cápsula. `/types` y `/generations` siguen intactos con botón `← Back`. |
| 5 | **Preservación estricta de estado + 0 refetches** | Ingresar valores en **IV Check**, añadir Pokémon en **Compare**, avanzar scroll en **Pokédex** → alternar entre las 4 pestañas varias veces → todo el estado y scroll permanecen intactos sin nuevas peticiones HTTP ni pantallas en blanco. |
| 6 | **Menú flotante (`Menu`) desde cualquier pantalla** | Desde las 4 pestañas raíz y desde rutas secundarias (`/pokemon/[id]`, `/items`, `/news`, etc.), tocar **Menu** abre el panel compacto con **Apariencia**, **Idioma** y **Privacidad**; cambiar tema (Sistema/Claro/Oscuro) o idioma (10 idiomas) actualiza toda la app en caliente sin desmontar pestañas ni perder estado. |
| 7 | **Persistencia global y salto limpio desde rutas secundarias** | Entrar a `/pokemon/[id]`, `/pokemon/list`, `/types`, `/generations`, `/favorites`, `/top-tier`, `/items`, `/news` y `/privacy`: el `FloatingTabBar` permanece visible con ninguno de los 4 tabs marcado como activo. Tocar cualquiera de los 4 tabs vuelve limpio a esa pestaña conservando su estado y sin dejar pantallas apiladas colgadas al pulsar `Back`. |
| 8 | **Auto-hide suave por `scroll down` y protección anti-parpadeo** | En todas las pantallas scrollables (incluidas las 4 pestañas, listas secundarias y `PokemonDetailView` en `About`/`Stats`/`Moves`/`Encounters`): hacer `scroll down` desliza el Tab Bar hacia abajo (`pointerEvents="none"`); hacer `scroll up` o volver al tope lo hace reaparecer. Sin parpadeo al tocar el fondo (*overscroll bounce*), sin ocultarse al abrir `/pokemon/[id]` (`initialScrollOffset`), y reaparece automáticamente al cambiar de ruta o de pestaña interna del detalle. |
| 9 | **Último elemento accesible y modales nativos intactos** | En las 13 vistas scrollables, el último ítem/botón queda completamente accesible sobre la cápsula gracias a `bottomClearance`. Abrir `PokemonSearchOverlay`, `MoveDetailModal`, `AbilityDetailModal`, `ItemDetailModal`, `PokemonQuickPreviewModal`, `FloatingMenuModal`, `ThemeSelectorModal` o `LanguageSelectorModal` cubre por completo el Tab Bar sin regresiones visuales ni táctiles. |

---

## 8. Cierre Oficial del Ciclo 20 y Handoff al Ciclo 21

- **Dictamen Final (`2026-12-25`):** **ARCHIVADO (COMPLETADO)** — Todos los tickets del **Track 1** (`B20-DATA-01`, `B20-PLAT-01`, `B20-UI-01`, `B20-PLAT-02`), del **Track 2** (`B20-UI-02`, `B20-PLAT-03`) y el Gate QA unificado **`B20-QA-01`** quedaron completados y aprobados sin hallazgos bloqueantes en [32_CYCLE20_FLOATING_TAB_BAR_QA.md](../audit/32_CYCLE20_FLOATING_TAB_BAR_QA.md) (`7504f07`).
- **Release Tag:** Listo para etiquetado oficial **`blueprint-20-complete`**.
- **Ítems diferidos explícitamente al Ciclo 21 (`21_BLUEPRINT.md`):**
  1. Rediseño del cuerpo principal de `HomeView`.
  2. Accesos rápidos compactos en `Home`.
  3. Carrusel de Pokémon Favoritos en `Home`.
  4. Retiro del enlace `Privacy Policy` del pie de `HomeView` (ya disponible de forma transversal dentro de `FloatingMenuModal`).
