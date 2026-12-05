# 01 — Auditoría Arquitectónica Inicial del Proyecto Dexter

- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Alcance auditado (solo lectura):** `app/`, `src/`, `App.tsx`, `package.json`, `tsconfig.json`, `babel.config.js`, `app.json`, `eas.json`
- **Marco normativo:** `AGENTS.md` y manuales departamentales `.agent/departments/01-architect.md` a `05-qa.md`
- **Volumen auditado:** 62 archivos fuente (`app/`, `src/`, `App.tsx`) — **4,315 líneas de código (LOC)**

---

## 1. Resumen Ejecutivo

El proyecto **Dexter** ya muestra intenciones iniciales de adopción de una estructura modular (`src/features/`), uso parcial de TanStack Query, Zustand y `expo-image`, así como un intento incipiente del patrón *Adapter* (`pokemon.adapter.ts`). Sin embargo, la auditoría integral detecta **deuda arquitectónica crítica** derivada de una migración incompleta desde React Navigation hacia Expo Router y de la ausencia de contratos formales entre capas.

### Tablero de Salud Arquitectónica

| Dimensión Auditada | Estado | Hallazgos Críticos |
| :--- | :---: | :--- |
| **Arquitectura Feature-First** | 🔴 Crítico | Capas globales dispersas en `src/` raíz (`api/`, `components/`, `services/`, `store/`, `theme/`, `types/`); `src/features/shared/` mal ubicado; feature `pokemon/` sobrecargado con 5 subdominios; código muerto heredado de React Navigation. |
| **Desacoplamiento UI ↔ PokéAPI** | 🔴 Crítico | Llamadas HTTP directas dentro de UI (`SearchBar`, `PokemonTypeMatchups`, `NewsListScreen`); DTOs crudos `snake_case` expuestos hasta los componentes; server state en Zustand (`useTopTierStore`, hasta 1,500 requests en cliente); URLs de sprites/API hardcodeadas en 10+ archivos. |
| **Barrel Exports (`index.ts`) y Clean Imports** | 🔴 Crítico | 0 importaciones con alias `@/`; `tsconfig.json` apunta `@/*` a `./*` en vez de `./src/*`; faltan `index.ts` en `home`, `news`, `api`, `store`; 9+ *deep imports* desde `app/` y cruces internos prohibidos entre features; barrels con extensión `.tsx`. |
| **Tipado Estricto (`strict: true`, sin `any`)** | 🔴 Crítico | **11 ocurrencias explícitas de `any`**; **10 funciones de `src/services/api.tsx` retornando `Promise<any>` implícito**; `useLocalSearchParams()` sin genéricos; interfaces duplicadas (`Pokemon`, `NewsItem`). |
| **Comentarios Bilingües (EN/ES)** | 🟠 Alto | Incumplimiento generalizado: más de 40 archivos presentan comentarios exclusivamente en inglés, comentarios mixtos inconsistentes o ausencia total de documentación bilingüe. |
| **Tamaño y Cohesión (Clean Code / SOLID)** | 🟠 Alto | *God Component* de **417 LOC** (`PokemonDetailView.tsx`) con código muerto comentado, lógica de negocio y gestos mezclados; `SearchBar.tsx` (**211 LOC**) con responsabilidades de red, dominio, navegación y UI. |
| **Plataforma, Persistencia e i18n** | 🟠 Alto | `i18next` y `expo-localization` no instalados ni configurados (100% de textos hardcodeados en inglés); `app/_layout.tsx` descartó `PersistQueryClientProvider`; `SearchBar.tsx` usa `Image` nativo de React Native en vez de `expo-image`. |

> [!NOTE]
> **Observación de entorno:** Durante la auditoría en modo solo lectura no se encontraron dependencias instaladas en `node_modules/` dentro de este worktree, por lo que la validación estática `npx tsc --noEmit` deberá ejecutarse como gate obligatorio en `05-qa` una vez instaladas las dependencias.

---

## 2. Diagnóstico de Archivos Gigantes y *God Components*

Los siguientes archivos violan el principio **S (Single Responsibility)** de SOLID y las reglas de Clean Code al concentrar múltiples razones de cambio (datos, lógica de dominio, gestos/animaciones, navegación, presentación y estilos extensos):

| Archivo | LOC | Responsabilidades Mezcladas / Problemas Detectados |
| :--- | :---: | :--- |
| `src/features/pokemon/components/pokemonDetail/PokemonDetailView.tsx` | **417** | **God Component crítico.** Mezcla: (1) configuración de animaciones y gestos Reanimated/Gesture Handler; (2) ~30 líneas de código muerto comentado (L170–L200) + constantes e imports sin usar (`MAX_TRANSLATE_Y`, `MIN_TRANSLATE_Y`, `withSpring`, `withTiming`, `ScrollView`, `GestureHandlerRootView`); (3) lógica de extracción/limpieza de `flavor_text_entries` de PokéAPI (L205–L206); (4) renderizado duplicado de `PokemonHeader` (encabezado real + *Ghost Header* con `opacity: 0`, L290–L301); (5) pestañas hardcodeadas en inglés (`About`, `Stats`, `Moves`); (6) `StyleSheet` de 83 líneas embebido. |
| `src/components/SearchBar.tsx` | **211** | Mezcla fetching directo de PokéAPI (`getAllPokemonNames` en `useEffect`), parseo manual de IDs desde URLs, construcción de URL de sprite, algoritmo de filtrado/ordenamiento en cliente, navegación con `expo-router`, UI de barra + dropdown y estilos. Importa `FlatList` sin usar y usa `Image` nativo de `react-native`. |
| `src/features/pokemon/components/pokemonDetail/PokemonEvolution.tsx` | **178** | Mezcla consumo directo del hook `usePokemonEvolution`, lógica de navegación (`useRouter`), construcción manual de URLs de sprites shiny/normal y renderizado del árbol evolutivo. |
| `src/features/pokemon/components/pokemonDetail/PokemonTypeMatchups.tsx` | **172** | Mezcla llamadas HTTP directas (`getTypeDetails`), algoritmo de cálculo de multiplicadores defensivos con 6 `useState` separados, catálogo hardcodeado de 18 tipos y presentación visual. |
| `src/features/home/screens/HomeScreen.tsx` | **170** | Mezcla estructura de dashboard, decoración geométrica con dimensiones estáticas (`Dimensions.get`), navegación a 5 rutas, textos hardcodeados en inglés y montaje directo del componente `PokemonNews` de otro feature. |
| `src/features/pokemon/components/pokemonDetail/PokemonHeader.tsx` | **164** | Recibe prop `backgroundColor` sin usar (L32), define `width` sin usar (L9), construye manualmente la URL del sprite (L40) y consume estructura anidada de PokéAPI (`t.type.name`). |
| `src/features/shared/screens/PrivacyPolicyScreen.tsx` | **164** | Pantalla completa de política de privacidad con texto extenso hardcodeado y acoplada a props legadas de React Navigation (`navigation.goBack()`). **Código muerto**, ya que `app/privacy.tsx` reimplementa otra pantalla distinta. |
| `src/features/news/components/PokemonNews.tsx` | **144** | Componente visual que invoca directamente `usePokemonNews()` y `useRouter()`, duplica la tarjeta de noticia y la URL de Pokéball de `NewsListView.tsx`, y declara `width` sin usar (L9). |
| `src/features/news/components/NewsListView.tsx` | **135** | Redefine la interfaz `NewsItem` (duplicada de `usePokemonNews.ts`) y el renderizado de cada tarjeta de noticia con cabecera repetida. |
| `src/features/pokemon/types.ts` | **134** | Mezcla modelos de dominio de la app con DTOs crudos de PokéAPI (`snake_case`) en un solo archivo, sin separación entre contratos externos e internos. |
| `src/features/pokemon/components/PokemonListView.tsx` | **129** | Recibe prop `generation` sin usar (L29), monta `SearchBar` global directamente (que vuelve a disparar fetch de los 10,000 nombres) y repite patrón de header con botón de retroceso. |
| `src/features/pokemon/screens/TypeListScreen.tsx` | **126** | Mezcla generación estática de tipos a partir de `colors.types` con URLs de PokéAPI hardcodeadas (L31), declara estado `loading` sin usar (L22) e importa `CategoryCard` desde otro feature (`../../home/components/CategoryCard`). |
| `src/features/pokemon/hooks/usePokemonEvolution.ts` | **125** | Mezcla fetching manual sin TanStack Query (`useState`/`useEffect`), recorrido DFS del árbol de evolución (`buildPaths`, con parseo frágil `url.split('/')[6]`) y formateo de reglas de evolución hardcodeadas en inglés (`formatTriggerString`, 52 líneas). |
| `src/features/topTier/screens/TopTierScreen.tsx` | **123** | Importa `useLayoutEffect` sin usar (L1), configura `<Stack.Screen>` dentro de `src/features/` (responsabilidad de `app/`), define el subcomponente `SortButton` dentro del cuerpo de render (provoca desmontaje/remontaje en cada render) y tiene textos hardcodeados en inglés. |
| `src/services/api.tsx` | **114** | Archivo monolítico que mezcla la instancia Singleton de Axios con 10 funciones de todos los subdominios de PokéAPI, todas sin tipado de respuesta ni mappers. |

---

## 3. Acoplamiento entre UI y PokéAPI / APIs Externas

### 3.1 Llamadas Directas a Red dentro de Componentes Visuales y Pantallas

| Archivo | Líneas | Violación Detectada |
| :--- | :---: | :--- |
| `src/components/SearchBar.tsx` | L6, L32–L42 | Llama directamente a `getAllPokemonNames()` en un `useEffect`. Cada vez que se monta `SearchBar` (Home, Types, PokemonList), dispara una petición a `/pokemon?limit=10000` sin caché de TanStack Query. |
| `src/features/pokemon/components/pokemonDetail/PokemonTypeMatchups.tsx` | L5, L21–L98 | Componente de presentación que llama directamente a `getTypeDetails(t.type.url)` dentro de `useEffect` con `Promise.all` y calcula toda la matriz de debilidades/resistencias en la capa UI. |
| `src/features/news/screens/NewsListScreen.tsx` | L3, L6, L17–L32 | Ejecuta `fetch(GOOGLE_NEWS_RSS_URL)` y `rssParser.parse()` directamente en la pantalla, ignorando el hook `usePokemonNews` y sin timeout ni manejo de fallback. |

### 3.2 Gestión Incorrecta de Server State (Sin TanStack Query o Persistencia Rota)

1. **`src/features/topTier/store/useTopTierStore.ts` (L15–L83):**
   - Viola la regla *"Divide y Vencerás"* (`02-data.md`): almacena datos del servidor (ranking de PokéAPI) dentro de Zustand en lugar de TanStack Query.
   - Ejecuta `getPokemonList(1500, 0)` seguido de hasta **1,500 llamadas individuales** a `getPokemonDetails(p.url)` en lotes de 20 (`batchSize = 20`) directamente desde el dispositivo móvil, causando latencia extrema, consumo excesivo de memoria y riesgo de bloqueo (*rate limit*) de PokéAPI.
2. **`src/features/pokemon/hooks/usePokemonEvolution.ts` (L16–L63):**
   - Gestiona peticiones de red con `useState` + `useEffect` sin caché, sin deduplicación y sin manejo de error expuesto al consumidor.
3. **`src/features/news/hooks/usePokemonNews.ts` (L14–L76):**
   - Ejecuta `fetch` + `AbortController` manual en `useEffect` en lugar de usar TanStack Query + servicio RSS dedicado.
4. **Persistencia de TanStack Query desconectada (`app/_layout.tsx` vs `App.tsx`):**
   - `src/api/queryClient.tsx` crea `asyncStoragePersister`, pero `app/_layout.tsx` (L17) envuelve la app en `QueryClientProvider` en lugar de `PersistQueryClientProvider`, anulando la caché offline persistente que existía en el obsoleto `App.tsx` (L10–L13).

### 3.3 Fuga de DTOs Crudos de PokéAPI (`snake_case`) hacia la UI (Falta de Patrón Adapter)

A excepción de `PokemonAdapter.fromGeneration` y `PokemonAdapter.fromType` en `src/features/pokemon/adapters/pokemon.adapter.ts`, el resto de la app filtra contratos crudos de PokéAPI directamente hacia la UI:

- `PokemonDetailView.tsx` (L83, L205–L206, L219): accede a `details.types[0].type.name`, `species.flavor_text_entries`, `entry.flavor_text` y `species.evolution_chain?.url`.
- `PokemonHeader.tsx` (L18, L68): espera `details.types: { type: { name: string } }[]`.
- `PokemonStats.tsx` (L6–L12, L20–L24): consume `stat.base_stat` y `stat.stat.name` crudos (además divide por el número mágico `255`).
- `PokemonMoves.tsx` (L6–L11, L17–L18): consume `move.move.name` y aplica `.slice(0, 10)` y `.replace('-', ' ')` en el render (nota: `.replace('-', ' ')` solo reemplaza el primer guion).
- `PokemonAbout.tsx` (L18, L22): divide `height / 10` y `weight / 10` en la vista (conversión de decímetros/hectogramos de PokéAPI que pertenece al *Adapter*).
- `TopTierItem.tsx` (L25) y `src/features/topTier/types.ts` (L5–L25): la UI accede a `item.sprites.other['official-artwork'].front_default` y el tipo expone `base_stat` en `snake_case`.

### 3.4 URLs Externas Hardcodeadas en UI, Constantes y Hooks

Se detectaron **10 archivos** construyendo URLs de PokéAPI, sprites de GitHub o Google News RSS manualmente fuera de una capa centralizada:

- **Sprites y artworks (`raw.githubusercontent.com/PokeAPI/sprites/...`):**
  - `src/components/SearchBar.tsx:77`
  - `src/features/pokemon/components/PokemonCard.tsx:16`
  - `src/features/pokemon/components/pokemonDetail/PokemonHeader.tsx:40`
  - `src/features/pokemon/components/pokemonDetail/PokemonEvolution.tsx:81`
  - `src/features/pokemon/constants/generations.ts:9–91` (27 URLs repetidas literalmente)
  - `src/features/news/components/NewsListView.tsx:32`
  - `src/features/news/components/PokemonNews.tsx:35`
- **Endpoints PokéAPI (`pokeapi.co/api/v2/...`):**
  - `src/features/pokemon/hooks/usePokemonDetails.ts:27, 31`
  - `src/features/pokemon/screens/TypeListScreen.tsx:31`
- **RSS Feed (`news.google.com/rss/...`):**
  - `src/features/news/hooks/usePokemonNews.ts:18` (duplicado)
  - `src/features/news/screens/NewsListScreen.tsx:6` (duplicado)

### 3.5 Acoplamiento en Rutas de `app/` y Violación de Contenedores Ligeros

| Archivo en `app/` | Violación Detectada |
| :--- | :--- |
| `app/privacy.tsx` (63 LOC) | Implementa pantalla completa con `StyleSheet`, `SafeAreaView`, `ScrollView` y textos hardcodeados en inglés directamente en `app/`, ignorando `src/features/shared/screens/PrivacyPolicyScreen.tsx`. |
| `app/pokemon/[id].tsx` (41 LOC) | Define `StyleSheet`, parsea parámetros no tipados, construye el objeto `pokemon` manualmente e importa el componente interno `PokemonDetailContent`, dejando sin uso `PokemonDetailScreen.tsx`. |
| `app/favorites/index.tsx` (34 LOC) | Importa directamente `usePokemonStore` y `colors`, arma lógica de navegación y renderiza `FavoritesView`, dejando sin uso `FavoritesScreen.tsx`. |
| `app/_layout.tsx` (32 LOC) | Importa `usePokemonStore` sin utilizarlo (L3), usa rutas relativas y omite `PersistQueryClientProvider`. |

---

## 4. Falta de Barrel Exports (`index.ts`) y Violaciones de Encapsulamiento

### 4.1 Inventario de Barrels Faltantes o Incorrectos

1. **Módulos sin Barrel Export (`index.ts`):**
   - `src/features/home/` (ausente)
   - `src/features/news/` (ausente; solo existe `components/index.tsx`)
   - `src/features/shared/` (ausente)
   - `src/api/` (ausente)
   - `src/store/` (ausente)
2. **Barrel Exports con extensión `.tsx` incorrecta (sin JSX):**
   - `src/components/index.tsx`
   - `src/services/index.tsx`
   - `src/theme/index.tsx`
   - `src/features/news/components/index.tsx`
   - `src/features/pokemon/components/index.tsx` (además omite exportar `GenerationCard`)
   - `src/features/pokemon/components/pokemonDetail/index.tsx`
3. **Barrels incompletos o con exportaciones muertas:**
   - `src/features/pokemon/index.ts` exporta solo 5 pantallas (dos de ellas legadas/muertas: `FavoritesScreen` y `PokemonDetailScreen`) y no expone los hooks fachada ni tipos de dominio públicos.
   - `src/features/topTier/index.ts` exporta únicamente `TopTierScreen`.

### 4.2 Importaciones Profundas (*Deep Imports*) y Cruces Prohibidos entre Features

| Archivo Consumidor | Importación Prohibida | Problema |
| :--- | :--- | :--- |
| `src/features/home/screens/HomeScreen.tsx:7` | `../../news/components` | Cruce interno directo hacia subcarpeta privada de `news`. |
| `src/features/pokemon/screens/TypeListScreen.tsx:6` | `../../home/components/CategoryCard` | Cruce interno hacia componente privado de `home` (`CategoryCard` debe moverse a `src/shared/components`). |
| `src/features/topTier/store/useTopTierStore.ts:2` | `../../../services/api` | Bypassea el barrel `src/services/index.tsx`. |
| `app/index.tsx:1` | `../src/features/home/screens/HomeScreen` | Deep import de pantalla interna en lugar de `@/features/home`. |
| `app/favorites/index.tsx:4` | `../../src/features/pokemon/components` | Deep import de carpeta interna de componentes. |
| `app/generations/index.tsx:1` | `../../src/features/pokemon/screens/GenerationsListScreen` | Deep import de pantalla interna. |
| `app/news/index.tsx:1` | `../../src/features/news/screens/NewsListScreen` | Deep import de pantalla interna. |
| `app/pokemon/[id].tsx:4` | `../../src/features/pokemon/components/pokemonDetail/PokemonDetailContent` | Deep import de 4 niveles hacia subcomponente interno. |
| `app/pokemon/list.tsx:1` | `../../src/features/pokemon/screens/PokemonListScreen` | Deep import de pantalla interna. |
| `app/types/index.tsx:1` | `../../src/features/pokemon/screens/TypeListScreen` | Deep import de pantalla interna. |

### 4.3 Configuración Defectuosa del Path Alias `@/`

- En `tsconfig.json` (L5–L9):
  ```json
  "paths": { "@/*": ["./*"] }
  ```
  Esto resuelve `@/` hacia la raíz del repositorio en lugar de `./src/*`, contradiciendo `AGENTS.md` (`import { PokemonCard } from '@/features/pokedex'`).
- Resultado actual: **0 importaciones en todo el proyecto utilizan `@/`**; el 100% depende de rutas relativas frágiles (`../../../theme`, `../../../../services`).

---

## 5. Uso de `any` y Deficiencias de Tipado Estricto

### 5.1 Inventario Completo de `any` Explícito (11 ocurrencias)

| # | Archivo | Línea | Fragmento Infractor | Impacto |
| :-: | :--- | :-: | :--- | :--- |
| 1 | `src/features/home/components/CategoryCard.tsx` | L11 | `IconComponent?: any;` | Anula verificación de props del componente de icono. |
| 2 | `src/features/news/screens/NewsListScreen.tsx` | L14 | `useState<any[]>([])` | Pierde el contrato `NewsItem` en estado de pantalla. |
| 3 | `src/features/news/components/PokemonNews.tsx` | L64 | `keyExtractor={(_: any, index: number) => ...}` | Evita tipar `NewsItem` y usa índice como key. |
| 4 | `src/features/pokemon/screens/FavoritesScreen.tsx` | L9 | `navigate: (screen: string, params: any) => void;` | Código legado sin tipado de parámetros de ruta. |
| 5 | `src/features/pokemon/screens/PokemonDetailScreen.tsx` | L6 | `navigation: any;` | Código legado sin tipado de navegación. |
| 6 | `src/features/pokemon/screens/PokemonDetailScreen.tsx` | L9 | `pokemon: any;` | Pierde completamente el contrato de dominio `Pokemon`. |
| 7 | `src/features/pokemon/components/pokemonDetail/PokemonTypeMatchups.tsx` | L54 | `double_damage_from.forEach((source: any) => ...)` | DTO de tipo sin interfaz `TypeRelationDto`. |
| 8 | `src/features/pokemon/components/pokemonDetail/PokemonTypeMatchups.tsx` | L58 | `half_damage_from.forEach((source: any) => ...)` | DTO de tipo sin interfaz `TypeRelationDto`. |
| 9 | `src/features/pokemon/components/pokemonDetail/PokemonTypeMatchups.tsx` | L62 | `no_damage_from.forEach((source: any) => ...)` | DTO de tipo sin interfaz `TypeRelationDto`. |
| 10 | `src/features/topTier/store/useTopTierStore.ts` | L41 | `batch.map(async (p: any) => {` | Lista de PokéAPI sin tipar (`NamedApiResource`). |
| 11 | `src/features/topTier/store/useTopTierStore.ts` | L47 | `details.stats.reduce((acc: number, curr: any) => ...)` | Stats crudos de PokéAPI sin tipar. |

### 5.2 Fuga de `any` Implícito y Tipos Duplicados

- **`src/services/api.tsx` (L10–L112):** Ninguna de las 10 funciones tiene anotación de retorno ni genérico en `api.get<T>()`. Todas devuelven `Promise<any>`, neutralizando `strict: true` en todos los consumidores.
- **Parámetros de Expo Router sin tipar:** `app/pokemon/[id].tsx:8` y `src/features/pokemon/screens/PokemonListScreen.tsx:15` invocan `useLocalSearchParams()` sin genérico `<{ ... }>`.
- **Interfaces duplicadas:**
  - `Pokemon` duplicada idénticamente en `src/types/index.ts:1` y `src/features/pokemon/types.ts:4`.
  - `NewsItem` duplicada en `src/features/news/hooks/usePokemonNews.ts:6` y `src/features/news/components/NewsListView.tsx:8`.
  - `BasicPokemon` (`SearchBar.tsx:20`) y `TypeItem` (`TypeListScreen.tsx:14`) redeclaran `{ name: string; url: string }` (recurso nombrado estándar de PokéAPI).

---

## 6. Auditoría de Comentarios Bilingües (Inglés / Español)

La regla #5 de `AGENTS.md` exige que **todos** los comentarios estén escritos en Inglés y Español (`// English: ...` y `// Español: ...`). El estado actual muestra un cumplimiento parcial e inconsistente:

### 6.1 Archivos con Comentarios Exclusivamente en Inglés (16 archivos)

- `app/_layout.tsx` (L10–L12)
- `app/pokemon/[id].tsx` (L10–L11)
- `src/api/queryClient.tsx` (L8–L9)
- `src/theme/colors.tsx` (L8, L10–L13, L15, L21, L37, L40)
- `src/features/home/components/CategoryCard.tsx` (L22, L35, L89–L91, L96, L106)
- `src/features/home/screens/HomeScreen.tsx` (L14, L16, L25, L28, L74, L99, L105, L136, L145, L156)
- `src/features/news/components/NewsListView.tsx` (L129)
- `src/features/news/screens/NewsListScreen.tsx` (L10, L23)
- `src/features/pokemon/components/GenerationCard.tsx` (L32, L44–L45, L64, L76, L94)
- `src/features/pokemon/components/PokemonCard.tsx` (L50, L54, L60)
- `src/features/pokemon/components/pokemonDetail/PokemonHeader.tsx` (L79, L148)
- `src/features/pokemon/components/pokemonDetail/PokemonTypeMatchups.tsx` (L26–L41, L53, L108)
- `src/features/pokemon/screens/FavoritesScreen.tsx` (L20)
- `src/features/pokemon/screens/PokemonDetailScreen.tsx` (L6)
- `src/features/pokemon/screens/PokemonListScreen.tsx` (L7–L8, L11, L17, L22)
- `src/features/shared/screens/PrivacyPolicyScreen.tsx` (L124, L153)

### 6.2 Archivos Parcialmente Bilingües con Fugas Monolingües (13 archivos)

Estos archivos adoptaron el formato bilingüe en algunos bloques pero mantienen comentarios solo en inglés (o comentarios que omiten el prefijo `// English:`):

- `src/components/SearchBar.tsx` (L63, L173, L178–L179, L183, L185, L188)
- `src/services/api.tsx` (solo L84–L85 es bilingüe; 9 de 10 funciones sin comentarios)
- `src/features/pokemon/components/pokemonDetail/PokemonDetailView.tsx` (L26–L27, L58, L65, L68, L72, L113–L114, L117, L120, L135, L144–L146, L151, L158, L181–L182, L249, L258, L273, L287, L303, L305, L323, L343, L348, L357, L375, L381)
- `src/features/pokemon/components/pokemonDetail/PokemonEvolution.tsx` (L40, L141)
- `src/features/pokemon/hooks/usePokemonEvolution.ts` (L70, L73, L76, L79, L84, L87, L91, L96)
- `src/features/pokemon/hooks/usePokemonDetails.ts` (L53)
- `src/features/pokemon/adapters/pokemon.adapter.ts` (L3, L9, L25)
- `src/features/pokemon/constants/pokemonTypeIcons.ts` (L15, L19, L26)
- `src/features/pokemon/screens/TypeListScreen.tsx` (L12, L67, L109, L119, L121–L122)
- `src/features/news/components/PokemonNews.tsx` (L105)
- `src/features/news/hooks/usePokemonNews.ts` (L23)
- `src/features/topTier/screens/TopTierScreen.tsx` (L41, L55)
- `src/features/topTier/store/useTopTierStore.ts` (L31, L44, L68)

### 6.3 Módulos sin Comentarios Documentales (12+ archivos)

`src/store/usePokemonStore.tsx`, `src/theme/metrics.tsx`, `src/types/index.ts`, `FavoritesView.tsx`, `PokemonListView.tsx`, `PokemonAbout.tsx`, `PokemonMoves.tsx`, `PokemonStats.tsx`, `GenerationsListScreen.tsx`, `TopTierItem.tsx`, `app/favorites/index.tsx`, `app/privacy.tsx`.

---

## 7. Violaciones a la Arquitectura Feature-First y Otros Hallazgos

### 7.1 Estructura de Carpetas Desalineada

1. **Ausencia de `src/shared/`:** Las carpetas transversales (`api/`, `components/`, `services/`, `store/`, `theme/`, `types/`) cuelgan directamente de `src/`.
2. **`src/features/shared/` mal ubicado:** Colocar elementos compartidos dentro de `src/features/` invierte el modelo Feature-First.
3. **Feature `pokemon/` sobrecargado:** Agrupa 5 dominios distintos (catálogo Pokédex, detalle de Pokémon, tipos, generaciones y favoritos) en una sola carpeta sin `services/` propios.
4. **Convención de nombres inconsistente:** `topTier/` y `pokemonDetail/` usan *camelCase*, mientras que `app/top-tier.tsx` usa *kebab-case*.
5. **Extensiones `.tsx` sin JSX:** 10+ archivos de lógica pura, tipos, configuración o barrels usan `.tsx` en lugar de `.ts` (`src/api/queryClient.tsx`, `src/services/api.tsx`, `src/services/index.tsx`, `src/store/usePokemonStore.tsx`, `src/theme/colors.tsx`, `src/theme/metrics.tsx`, `src/theme/index.tsx`, `src/components/index.tsx`, etc.).

### 7.2 Incumplimientos de UI, Plataforma y Dependencias

1. **Uso de `<Image>` nativo de React Native:** `src/components/SearchBar.tsx` (L2, L138) utiliza `Image` de `react-native` en vez de `expo-image`, rompiendo el estándar de caché en disco/memoria.
2. **Internacionalización (`i18next` / `expo-localization`) inexistente:**
   - Las librerías oficiales declaradas en `AGENTS.md` ni siquiera están en `package.json`.
   - No existe `src/shared/i18n/`.
   - Todos los textos visibles (`Pokédex`, `Find your favorite Pokemon`, `Types`, `Generations`, `Favorites`, `TOP Tier`, `Privacy Policy`, `Pokemon News`, `View All`, `Height`, `Weight`, `Evolution Chain`, `4x Super Weak`, `Total Stats:`, etc.) están hardcodeados en inglés.
3. **Código muerto y restos de React Navigation:**
   - `App.tsx` importa `./src/navigation/AppNavigator` (archivo inexistente).
   - `FavoritesScreen.tsx`, `PokemonDetailScreen.tsx` y `PrivacyPolicyScreen.tsx` conservan interfaces `navigation` / `route` obsoletas que no son usadas por Expo Router.
   - `package.json` conserva `@react-navigation/stack` sin uso activo (pendiente validar si puede retirarse tras confirmar dependencias transitivas de `expo-router`).
4. **Sistema de diseño incompleto y valores mágicos:**
   - `src/theme/colors.tsx` carece de tokens semánticos de superficie/borde/sombra, soporte de modo oscuro y escala tipográfica.
   - Colores hardcodeados (`'#F5F5F5'`, `'#F7F7F7'`, `'#eee'`, `'white'`, `'#fff'`, `'#333'`, `'#999'`, `'#FFD700'`, `'#ccc'`) y números mágicos (`255`, `1500`, `20`, `10`, `5000`, `0.85`, `0.55`, `0.10`) se repiten en casi todos los componentes.
5. **Defectos menores de lógica detectados durante la lectura:**
   - `src/store/usePokemonStore.tsx:18`: `addFavorite` no valida duplicados si se invoca directamente sin pasar por `toggleFavorite`.
   - `src/features/pokemon/components/pokemonDetail/PokemonMoves.tsx:18`: `move.move.name.replace('-', ' ')` solo reemplaza el primer guion en nombres de múltiples palabras (ej. `power-up-punch` -> `power up-punch`).
   - `src/features/news/components/NewsListView.tsx:24` y `PokemonNews.tsx:27`: acceso directo `item.links[0].url` sin comprobación segura de array vacío en el caso de `NewsListScreen`.
   - `src/features/pokemon/hooks/usePokemonEvolution.ts:35`: extracción de ID con índice fijo `url.split('/')[6]` (frágil ante cambios de protocolo/host).

---

## 8. Conclusión y Siguiente Paso

La base actual es funcional a nivel de prototipo, pero **no cumple los requisitos de escalabilidad, encapsulamiento ni calidad exigidos por `AGENTS.md`**. La hoja de ruta técnica completa, el árbol objetivo Feature-First y la descomposición en tickets atómicos priorizados para `02-data`, `04-platform` y `03-ui` se definen en [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md).
