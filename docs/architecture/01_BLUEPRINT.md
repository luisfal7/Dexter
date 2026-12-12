# 01 — Blueprint de Arquitectura Feature-First y Plan de Tickets Atómicos

- **Estado:** COMPLETADO Y ARCHIVADO — 2026-12-11
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documento base:** [01_INITIAL_AUDIT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/audit/01_INITIAL_AUDIT.md)
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`

---

## 1. Decisiones Arquitectónicas Clave

Para resolver la deuda técnica diagnosticada en la auditoría inicial sin romper la separación de jurisdicciones departamentales, se establecen las siguientes decisiones obligatorias:

1. **Separación de dominios en 7 Features cohesivos (`kebab-case`):**
   - `home`, `pokedex`, `pokemon-detail`, `favorites`, `top-tier`, `news`, `legal`.
   - Se descompone el actual monolito `src/features/pokemon/` en tres dominios claros: `pokedex` (catálogo, búsqueda, tipos y generaciones), `pokemon-detail` (detalle, evoluciones, stats, movimientos y tabla de tipos) y `favorites` (colección persistida de favoritos).
   - Se elimina `src/features/shared/` y se promueve `src/shared/` como única capa transversal.
2. **Alineación estricta con jurisdicciones departamentales:**
   - **`02-data`:** Dueño exclusivo de `src/shared/api/`, `src/shared/store/`, `src/shared/types/` y de `services/` (incluyendo DTOs internos y *Adapters/Mappers*), `hooks/` (fachadas TanStack Query) y `types/` dentro de cada feature.
   - **`03-ui`:** Dueño exclusivo de `src/shared/theme/`, `src/shared/components/` y de `components/` dentro de cada feature. Los contenedores de pantalla (*Containers*) residen en `src/features/<feature>/components/` junto a sus vistas presentacionales (`*View.tsx` y `*.styles.ts`), garantizando respeto total a la jurisdicción `src/features/**/components/**` definida en `.agent/departments/03-ui.md`.
   - **`04-platform`:** Dueño exclusivo de `app/**`, `app.json`, `eas.json`, `babel.config.js` y `src/shared/i18n/**`. Cada archivo en `app/` será un envoltorio ligero (≤ 20 líneas) que tipa `useLocalSearchParams<...>`, configura `<Stack.Screen>` con llaves de `i18next` e importa el contenedor público desde `@/features/<feature>`.
3. **Alias de ruta y Barrel Exports obligatorios:**
   - `tsconfig.json` debe actualizarse (prerrequisito de `01-architect`) a `"@/*": ["./src/*"]`.
   - Todos los archivos puros de TypeScript (servicios, stores, theme, tipos y barrels `index.ts`) usarán extensión `.ts` (solo `.tsx` cuando exista JSX).
   - Prohibido importar rutas internas de un feature desde otro feature o desde `app/`.
4. **Reglas de datos y rendimiento:**
   - **Singleton HTTP:** `src/shared/api/pokeApiClient.ts` concentra `axios`, `baseURL`, `timeout` e interceptores; `src/shared/api/spriteUrls.ts` centraliza toda construcción de URLs de sprites/artworks.
   - **Adapter obligatorio:** Ningún componente visual recibe `snake_case` ni estructuras anidadas de PokéAPI (`base_stat`, `flavor_text_entries`, `sprites.other['official-artwork']`).
   - **Divide y Vencerás de estado:** TanStack Query + `PersistQueryClientProvider` para todo *Server State* (incluido `news`, `evolution`, `type-matchups`, `search` y `top-tier`); Zustand exclusivamente para *Global Client State* (`favorites`, y a futuro preferencias de idioma/tema).
   - **Estrategia segura para `top-tier`:** Se prohíbe disparar 1,500 requests sin control en un store Zustand. Se reemplaza por carga controlada/paginada por lotes o por generación con TanStack Query (`useInfiniteQuery` o query cacheado con `staleTime` prolongado y límite de concurrencia controlado).
5. **Comentarios bilingües y 0 `any`:** Todo archivo nuevo o refactorizado debe superar `npx tsc --noEmit` sin errores, sin `any` (explícito ni implícito) y con comentarios `// English:` + `// Español:`.

---

## 2. Diagrama de Flujo de Dependencias Permitidas

```mermaid
flowchart TD
    App["app/ (04-platform)<br/>Rutas ligeras Expo Router + Stack options"]
    I18n["src/shared/i18n (04-platform)<br/>i18next + expo-localization"]
    Features["src/features/&lt;feature&gt;/index.ts<br/>API Pública del Feature (Barrel)"]
    UI["src/features/&lt;feature&gt;/components (03-ui)<br/>Containers + Presentational Views + .styles.ts"]
    Hooks["src/features/&lt;feature&gt;/hooks (02-data)<br/>Custom Hooks Facade (TanStack Query)"]
    Services["src/features/&lt;feature&gt;/services (02-data)<br/>Endpoints + Adapters/Mappers"]
    Types["src/features/&lt;feature&gt;/types (02-data)<br/>Domain Models + Internal DTOs"]
    SharedUI["src/shared/components &amp; theme (03-ui)"]
    SharedData["src/shared/api, store &amp; types (02-data)"]

    App --> Features
    App --> I18n
    Features --> UI
    Features --> Hooks
    Features --> Types
    UI --> Hooks
    UI --> SharedUI
    UI --> I18n
    UI --> Types
    Hooks --> Services
    Hooks --> SharedData
    Hooks --> Types
    Services --> SharedData
    Services --> Types
```

> [!IMPORTANT]
> **Regla de Oro de Fronteras:** Un componente en `src/features/A/components/` **NUNCA** puede importar de `src/features/B/components/` ni de `src/features/B/services/`. Si dos features necesitan una pieza visual (ej. `CategoryCard` en `home` y `pokedex`), esa pieza pertenece a `src/shared/components/`. Si un feature compone un widget de otro feature (ej. `PokemonNewsSheet` dentro de `HomeContainer`), solo puede importarlo a través del Barrel público `@/features/news`.

---

## 3. Árbol Objetivo de Carpetas

```text
dexter/
├── app/                                       # [04-platform] Rutas ligeras de Expo Router
│   ├── _layout.tsx                            # RootLayout: GestureHandler + PersistQueryClientProvider + i18n + Stack
│   ├── index.tsx                              # Wrapper -> HomeContainer (@/features/home)
│   ├── favorites/
│   │   └── index.tsx                          # Wrapper -> FavoritesContainer (@/features/favorites)
│   ├── generations/
│   │   └── index.tsx                          # Wrapper -> GenerationsListContainer (@/features/pokedex)
│   ├── news/
│   │   └── index.tsx                          # Wrapper -> NewsListContainer (@/features/news)
│   ├── pokemon/
│   │   ├── list.tsx                           # Wrapper tipado -> PokemonListContainer (@/features/pokedex)
│   │   └── [id].tsx                           # Wrapper tipado -> PokemonDetailContainer (@/features/pokemon-detail)
│   ├── types/
│   │   └── index.tsx                          # Wrapper -> TypeListContainer (@/features/pokedex)
│   ├── top-tier.tsx                           # Wrapper -> TopTierContainer (@/features/top-tier)
│   └── privacy.tsx                            # Wrapper -> PrivacyPolicyContainer (@/features/legal)
│
└── src/
    ├── shared/                                # Capas transversales reutilizables
    │   ├── api/                               # [02-data]
    │   │   ├── pokeApiClient.ts               # Singleton Axios (baseURL, timeout, interceptors)
    │   │   ├── queryClient.ts                 # QueryClient + AsyncStoragePersister + queryKeys base
    │   │   ├── spriteUrls.ts                  # Builders centralizados de URLs de sprites/artworks/items
    │   │   └── index.ts                       # Barrel público de api
    │   ├── store/                             # [02-data]
    │   │   ├── useFavoritesStore.ts           # Zustand persistido (solo global client state, deduplicado)
    │   │   └── index.ts                       # Barrel público de store
    │   ├── types/                             # [02-data]
    │   │   ├── pokemon.types.ts               # PokemonSummary, PokemonTypeName, NamedApiResource
    │   │   ├── react-native-rss-parser.d.ts   # Declaración ambiental del parser RSS
    │   │   └── index.ts                       # Barrel público de tipos compartidos
    │   ├── theme/                             # [03-ui]
    │   │   ├── colors.ts                      # Tokens de marca, superficies, textos, modo claro/oscuro y tipos
    │   │   ├── spacing.ts                     # Escala de espaciado, radios y métricas responsivas
    │   │   ├── typography.ts                  # Escala tipográfica semántica
    │   │   ├── shadows.ts                     # Presets de elevación/sombras iOS y Android
    │   │   └── index.ts                       # Barrel público de theme
    │   ├── components/                        # [03-ui] Componentes visuales puros compartidos
    │   │   ├── ScreenHeader.tsx               # Header reutilizable con botón back + título
    │   │   ├── CategoryCard.tsx               # Tarjeta de categoría (usada por home y pokedex, sin `any`)
    │   │   ├── TypeBadge.tsx                  # Insignia/píldora de tipo Pokémon con icono tipado
    │   │   ├── LoadingState.tsx               # Indicador de carga unificado
    │   │   ├── EmptyState.tsx                 # Estado vacío reutilizable
    │   │   ├── pokemonTypeIcons.ts            # Mapa tipado de iconos de tipos Pokémon
    │   │   └── index.ts                       # Barrel público de shared/components
    │   └── i18n/                              # [04-platform]
    │       ├── i18n.ts                        # Inicialización de i18next + expo-localization
    │       ├── locales/
    │       │   ├── en.json                    # Diccionario en inglés
    │       │   └── es.json                    # Diccionario en español
    │       └── index.ts                       # Barrel público de i18n
    │
    └── features/
        ├── home/                              # Dashboard principal
        │   ├── components/                    # [03-ui]
        │   │   ├── HomeContainer.tsx          # Conecta navegación y compone dashboard + PokemonNewsSheet
        │   │   ├── HomeView.tsx               # Vista presentacional pura del dashboard
        │   │   ├── HomeView.styles.ts         # Estilos extraídos
        │   │   └── index.ts
        │   └── index.ts                       # Exporta: HomeContainer
        │
        ├── pokedex/                           # Catálogo, búsqueda, tipos y generaciones
        │   ├── types/                         # [02-data]
        │   │   ├── pokedex.types.ts           # Modelos de dominio (GenerationInfo, PokemonSearchResult)
        │   │   ├── pokedex.dto.ts             # DTOs internos crudos de PokéAPI (no exportados en raíz)
        │   │   └── index.ts
        │   ├── services/                      # [02-data]
        │   │   ├── pokedex.service.ts         # Endpoints PokéAPI tipados (list, search index, type, generation)
        │   │   ├── pokedex.adapter.ts         # Mappers DTO -> PokemonSummary + generaciones constantes
        │   │   ├── generations.constants.ts   # Catálogo de generaciones usando spriteUrls builder
        │   │   └── index.ts
        │   ├── hooks/                         # [02-data]
        │   │   ├── usePokemonList.ts          # Fachada TanStack Query por tipo/generación
        │   │   ├── usePokemonSearch.ts        # Fachada TanStack Query + filtrado/ordenamiento memoizado
        │   │   ├── usePokemonTypes.ts         # Fachada para catálogo de tipos
        │   │   └── index.ts
        │   ├── components/                    # [03-ui]
        │   │   ├── PokemonSearchBar.tsx       # Presentacional puro (usa expo-image, recibe results/callbacks)
        │   │   ├── PokemonSearchContainer.tsx # Conecta usePokemonSearch con PokemonSearchBar
        │   │   ├── PokemonCard.tsx            # Tarjeta presentacional pura (recibe imageUrl ya adaptado)
        │   │   ├── PokemonListContainer.tsx   # Conecta usePokemonList + navegación con PokemonListView
        │   │   ├── PokemonListView.tsx        # Vista presentacional de cuadrícula Pokémon
        │   │   ├── GenerationCard.tsx         # Tarjeta de generación
        │   │   ├── GenerationsListContainer.tsx
        │   │   ├── TypeListContainer.tsx      # Usa CategoryCard desde @/shared/components
        │   │   └── index.ts
        │   └── index.ts                       # Exporta: Containers, PokemonSearchContainer, PokemonCard, hooks y tipos públicos
        │
        ├── pokemon-detail/                    # Ficha detallada, evolución y matchups
        │   ├── types/                         # [02-data]
        │   │   ├── pokemonDetail.types.ts     # Modelos planos camelCase (PokemonDetail, PokemonStatItem, EvolutionStage, TypeMatchupGroups)
        │   │   ├── pokemonDetail.dto.ts       # DTOs crudos snake_case de PokéAPI (privados)
        │   │   └── index.ts
        │   ├── services/                      # [02-data]
        │   │   ├── pokemonDetail.service.ts   # Endpoints tipados: detail, species, evolutionChain, typeRelations
        │   │   ├── pokemonDetail.adapter.ts   # Mappers: apiToPokemonDetail, apiToEvolutionPaths, calculateTypeMatchups
        │   │   └── index.ts
        │   ├── hooks/                         # [02-data]
        │   │   ├── usePokemonDetail.ts        # Fachada TanStack Query (detail + species adaptados + favorito)
        │   │   ├── usePokemonEvolution.ts     # Fachada TanStack Query (cadenas evolutivas adaptadas)
        │   │   ├── usePokemonTypeMatchups.ts  # Fachada TanStack Query (debilidades/resistencias calculadas)
        │   │   └── index.ts
        │   ├── components/                    # [03-ui]
        │   │   ├── PokemonDetailContainer.tsx # Conecta hooks fachada de detail, evolution y matchups
        │   │   ├── PokemonDetailView.tsx      # Layout limpio (≤ 180 LOC), delegando gestos/tabs
        │   │   ├── PokemonDetailView.styles.ts
        │   │   ├── PokemonDetailTabs.tsx      # Selector de pestañas + gestos horizontales aislados
        │   │   ├── PokemonHeader.tsx          # Header animado puro (recibe imageUrl + types planos)
        │   │   ├── PokemonAbout.tsx           # Descripción + altura/peso ya convertidos a m/kg
        │   │   ├── PokemonStats.tsx           # Barras de stats con constante MAX_BASE_STAT = 255
        │   │   ├── PokemonMoves.tsx           # Lista de movimientos ya formateados
        │   │   ├── PokemonEvolution.tsx       # Presentacional puro (sin useRouter ni hooks de red)
        │   │   ├── PokemonTypeMatchups.tsx    # Presentacional puro (sin fetch ni cálculo de multiplicadores)
        │   │   └── index.ts
        │   └── index.ts                       # Exporta: PokemonDetailContainer, hooks fachada y tipos de dominio
        │
        ├── favorites/                         # Gestión de favoritos del usuario
        │   ├── hooks/                         # [02-data]
        │   │   ├── useFavorites.ts            # Fachada sobre useFavoritesStore
        │   │   └── index.ts
        │   ├── components/                    # [03-ui]
        │   │   ├── FavoritesContainer.tsx     # Conecta useFavorites con FavoritesView
        │   │   ├── FavoritesView.tsx          # Vista presentacional (usa ScreenHeader + EmptyState + PokemonCard)
        │   │   └── index.ts
        │   └── index.ts                       # Exporta: FavoritesContainer, useFavorites
        │
        ├── top-tier/                          # Ranking por estadísticas totales
        │   ├── types/                         # [02-data]
        │   │   ├── topTier.types.ts           # Modelo plano camelCase (TopTierPokemon con imageUrl, totalStats)
        │   │   └── index.ts
        │   ├── services/                      # [02-data]
        │   │   ├── topTier.service.ts         # Fetch paginado/lotes controlados + adapter
        │   │   └── index.ts
        │   ├── hooks/                         # [02-data]
        │   │   ├── useTopTierPokemon.ts       # Fachada TanStack Query + ordenamiento memoizado
        │   │   └── index.ts
        │   ├── components/                    # [03-ui]
        │   │   ├── TopTierContainer.tsx       # Conecta useTopTierPokemon con TopTierView (sin Stack.Screen)
        │   │   ├── TopTierView.tsx            # Vista presentacional con SortButton externo al render
        │   │   ├── TopTierItem.tsx            # Fila presentacional pura
        │   │   └── index.ts
        │   └── index.ts                       # Exporta: TopTierContainer, useTopTierPokemon, TopTierPokemon
        │
        ├── news/                              # Noticias Pokémon desde RSS
        │   ├── types/                         # [02-data]
        │   │   ├── news.types.ts              # Modelo único NewsArticle (id, title, publishedAt, url, thumbnailUrl)
        │   │   └── index.ts
        │   ├── services/                      # [02-data]
        │   │   ├── news.service.ts            # Fetch RSS con timeout, parser, adapter y fallback
        │   │   └── index.ts
        │   ├── hooks/                         # [02-data]
        │   │   ├── usePokemonNews.ts          # Fachada TanStack Query (reutilizada por Sheet y NewsList)
        │   │   └── index.ts
        │   ├── components/                    # [03-ui]
        │   │   ├── NewsCard.tsx               # Tarjeta reutilizable única (elimina duplicación)
        │   │   ├── PokemonNewsSheet.tsx       # BottomSheet conectado a usePokemonNews (consumido por home)
        │   │   ├── NewsListContainer.tsx      # Conecta usePokemonNews con NewsListView
        │   │   ├── NewsListView.tsx           # Vista presentacional usando ScreenHeader + NewsCard
        │   │   └── index.ts
        │   └── index.ts                       # Exporta: NewsListContainer, PokemonNewsSheet, usePokemonNews, NewsArticle
        │
        └── legal/                             # Pantallas legales / informativas
            ├── components/                    # [03-ui]
            │   ├── PrivacyPolicyContainer.tsx # Unifica y reemplaza app/privacy.tsx y features/shared/
            │   ├── PrivacyPolicyView.tsx      # Presentacional puro con textos traducidos por i18n
            │   └── index.ts
            └── index.ts                       # Exporta: PrivacyPolicyContainer
```

---

## 4. Contratos de Barrel Exports (`index.ts`) y Encapsulamiento

| Módulo | API Pública Exportada (`index.ts`) | Interno / Privado (Prohibido importar desde fuera) |
| :--- | :--- | :--- |
| `@/shared/api` | `pokeApiClient`, `queryClient`, `asyncStoragePersister`, `getOfficialArtworkUrl`, `getSpriteUrl`, `getItemSpriteUrl` | Configuraciones internas de interceptores |
| `@/shared/store` | `useFavoritesStore` | Tipos de middleware de persistencia |
| `@/shared/types` | `PokemonSummary`, `PokemonTypeName`, `NamedApiResource` | — |
| `@/shared/theme` | `colors`, `spacing`, `metrics`, `typography`, `shadows` | Paletas raw internas |
| `@/shared/components` | `ScreenHeader`, `CategoryCard`, `TypeBadge`, `LoadingState`, `EmptyState`, `POKEMON_TYPE_ICONS` | Archivos `*.styles.ts` |
| `@/shared/i18n` | `i18n`, `initI18n`, `useTranslation` (re-export tipado) | Archivos JSON internos `locales/*.json` |
| `@/features/home` | `HomeContainer` | `HomeView`, `HomeView.styles.ts` |
| `@/features/pokedex` | `PokemonListContainer`, `TypeListContainer`, `GenerationsListContainer`, `PokemonSearchContainer`, `PokemonCard`, `usePokemonList`, `usePokemonSearch`, `GenerationInfo` | `pokedex.dto.ts`, `pokedex.service.ts`, `pokedex.adapter.ts`, `PokemonListView`, `GenerationCard` |
| `@/features/pokemon-detail` | `PokemonDetailContainer`, `usePokemonDetail`, `PokemonDetail`, `EvolutionStage`, `TypeMatchupGroups` | `pokemonDetail.dto.ts`, `pokemonDetail.service.ts`, `pokemonDetail.adapter.ts`, subcomponentes internos (`PokemonHeader`, `PokemonAbout`, etc.) |
| `@/features/favorites` | `FavoritesContainer`, `useFavorites` | `FavoritesView` |
| `@/features/top-tier` | `TopTierContainer`, `useTopTierPokemon`, `TopTierPokemon` | `topTier.service.ts`, `TopTierView`, `TopTierItem` |
| `@/features/news` | `NewsListContainer`, `PokemonNewsSheet`, `usePokemonNews`, `NewsArticle` | `news.service.ts`, `NewsCard`, `NewsListView` |
| `@/features/legal` | `PrivacyPolicyContainer` | `PrivacyPolicyView` |

---

## 5. Prerrequisitos de Gobierno (`01-architect`)

Antes de ejecutar la Fase 0 de refactorización por los demás departamentos, `01-architect` (bajo su jurisdicción exclusiva sobre `tsconfig.json` y `.agent/departments/**`) deberá aprobar y ejecutar dos ajustes menores de gobierno:

- **ARCH-01 (P0):** Actualizar `tsconfig.json` cambiando `"paths": { "@/*": ["./*"] }` a `"paths": { "@/*": ["./src/*"] }` para habilitar Clean Imports conforme a `AGENTS.md`.
- **ARCH-02 (P0 — Clarificación de jurisdicción):** Confirmar en los manuales departamentales que cada departamento crea y actualiza el barrel de su propia carpeta (`hooks/index.ts`, `services/index.ts`, `types/index.ts` para `02-data`; `components/index.ts` para `03-ui`), y definir explícitamente qué departamento ensambla el barrel raíz `src/features/<feature>/index.ts` (se recomienda `03-ui` al cerrar la integración del feature, re-exportando `./components`, `./hooks` y `./types`, bajo revisión de `05-qa`).

---

## 6. Lista Priorizada de Tickets Atómicos por Departamento

Los tickets están ordenados en **4 Fases secuenciales** (`P0` → `P1` → `P2` → `P3`) para minimizar conflictos entre ramas/worktrees y asegurar que cada entrega compile y pase el gate de `05-qa`.

```mermaid
flowchart LR
    P0["Fase 0 (P0)<br/>Cimientos Compartidos<br/>DATA-01, DATA-02, UI-01, PLAT-01"]
    P1["Fase 1 (P1)<br/>Core Pokédex y Detalle<br/>DATA-03, DATA-04, UI-02, UI-03, UI-04"]
    P2["Fase 2 (P2)<br/>Features Secundarios<br/>DATA-05, DATA-06, DATA-07, UI-05, UI-06, UI-07"]
    P3["Fase 3 (P3)<br/>Rutas app/, i18n y Limpieza<br/>PLAT-02, PLAT-03, PLAT-04, UI-08, DATA-08"]

    P0 --> P1 --> P2 --> P3
```

---

### 6.1 Departamento `02-data` (*Data & API Engineer*)

> **Jurisdicción:** `src/shared/api/**`, `src/shared/store/**`, `src/shared/types/**`, `src/features/**/services/**`, `src/features/**/hooks/**`, `src/features/**/types/**`.  
> **Gate obligatorio en todos los tickets:** 0 `any`, DTOs internos separados de modelos de dominio en `camelCase`, comentarios bilingües (EN/ES), barrels `.ts` y 0 imports de React Native.

#### `DATA-01` — [P0] Crear infraestructura compartida `src/shared/api/` y `src/shared/types/`
- **Dependencias:** `ARCH-01`
- **Archivos en alcance:**
  - `src/shared/api/pokeApiClient.ts`, `src/shared/api/queryClient.ts`, `src/shared/api/spriteUrls.ts`, `src/shared/api/index.ts`
  - `src/shared/types/pokemon.types.ts`, `src/shared/types/react-native-rss-parser.d.ts`, `src/shared/types/index.ts`
- **Tareas:**
  1. Migrar el Singleton de Axios desde `src/services/api.tsx` a `src/shared/api/pokeApiClient.ts` con constantes nombradas (`POKEAPI_BASE_URL`, `API_TIMEOUT_MS`).
  2. Migrar `src/api/queryClient.tsx` a `src/shared/api/queryClient.ts` (extensión `.ts`) con constantes nombradas para `staleTime` y `gcTime`.
  3. Crear `src/shared/api/spriteUrls.ts` con helpers puros `getOfficialArtworkUrl(id, isShiny)`, `getSpriteUrl(id)` y `getItemSpriteUrl(itemName)` eliminando las 30+ URLs hardcodeadas en el repo.
  4. Unificar `PokemonSummary`, `PokemonTypeName` y `NamedApiResource` en `src/shared/types/pokemon.types.ts` y migrar `react-native-rss-parser.d.ts`.
- **Criterios de aceptación:** Exportaciones vía `index.ts`, cero `.tsx` sin JSX, comentarios bilingües completos.

#### `DATA-02` — [P0] Migrar y sanear el store de favoritos a `src/shared/store/` y fachada en `favorites`
- **Dependencias:** `DATA-01`
- **Archivos en alcance:**
  - `src/shared/store/useFavoritesStore.ts`, `src/shared/store/index.ts`
  - `src/features/favorites/hooks/useFavorites.ts`, `src/features/favorites/hooks/index.ts`
- **Tareas:**
  1. Migrar `src/store/usePokemonStore.tsx` a `src/shared/store/useFavoritesStore.ts` tipado con `PokemonSummary`.
  2. Blindar `addFavorite` contra duplicados por `id`.
  3. Crear hook fachada `useFavorites` en `src/features/favorites/hooks/useFavorites.ts`.
- **Criterios de aceptación:** Sin duplicados en favoritos, estado persistido en AsyncStorage, comentarios bilingües.

#### `DATA-03` — [P1] Construir capa de datos completa del feature `pokedex` (catálogo, búsqueda, tipos y generaciones)
- **Dependencias:** `DATA-01`
- **Archivos en alcance:**
  - `src/features/pokedex/types/{pokedex.types.ts, pokedex.dto.ts, index.ts}`
  - `src/features/pokedex/services/{pokedex.service.ts, pokedex.adapter.ts, generations.constants.ts, index.ts}`
  - `src/features/pokedex/hooks/{usePokemonList.ts, usePokemonSearch.ts, usePokemonTypes.ts, index.ts}`
- **Tareas:**
  1. Definir DTOs estrictos de PokéAPI (`GenerationDetailDto`, `TypeDetailDto`, `PokemonListResponseDto`) y adaptadores que siempre produzcan `PokemonSummary` con `imageUrl` resuelto desde `spriteUrls.ts`.
  2. Migrar `generations.ts` a `generations.constants.ts` generando URLs con `getOfficialArtworkUrl(id)` (eliminando 27 URLs literales).
  3. Crear `usePokemonSearch` usando `useQuery` (caché global de `/pokemon?limit=10000`, `staleTime: Infinity`) + lógica de filtrado/ordenamiento por relevancia y límite constante (`MAX_SEARCH_RESULTS = 20`) que hoy vive acoplada en `SearchBar.tsx`.
  4. Crear `usePokemonList` y `usePokemonTypes` como fachadas TanStack Query.
- **Criterios de aceptación:** Ningún componente necesita llamar `getAllPokemonNames`, `getGenerationDetails` ni `getPokemonsByType`; 0 `any`; funciones de servicio con tipos de retorno explícitos `Promise<T>`.

#### `DATA-04` — [P1] Construir capa de datos y adaptadores del feature `pokemon-detail` (detalle, evolución y matchups)
- **Dependencias:** `DATA-01`, `DATA-02`
- **Archivos en alcance:**
  - `src/features/pokemon-detail/types/{pokemonDetail.types.ts, pokemonDetail.dto.ts, index.ts}`
  - `src/features/pokemon-detail/services/{pokemonDetail.service.ts, pokemonDetail.adapter.ts, index.ts}`
  - `src/features/pokemon-detail/hooks/{usePokemonDetail.ts, usePokemonEvolution.ts, usePokemonTypeMatchups.ts, index.ts}`
- **Tareas:**
  1. Separar DTOs crudos (`PokemonDetailDto`, `PokemonSpeciesDto`, `EvolutionChainDto`, `TypeDamageRelationsDto`) de los modelos planos de dominio en `camelCase` (`PokemonDetail`: `heightInMeters`, `weightInKg`, `description`, `types: PokemonTypeName[]`, `stats: { name, value }[]`, `moves: string[]`, `artworkUrl`, `shinyArtworkUrl`).
  2. Extraer toda la limpieza de `flavor_text_entries`, conversión de decímetros/hectogramos y formateo de nombres de movimientos (`replace(/-/g, ' ')`) al adapter `pokemonDetail.adapter.ts`.
  3. Migrar `usePokemonEvolution` a **TanStack Query**, reemplazando el parseo frágil `url.split('/')[6]` por un extractor regex seguro y devolviendo metadatos estructurados de triggers (listos para traducir en UI con `i18next`, sin strings hardcodeados en inglés).
  4. Extraer el fetching (`getTypeDetails`) y el cálculo de multiplicadores defensivos (`4x`, `2x`, `1x`, `0.5x`, `0.25x`, `0x`) desde `PokemonTypeMatchups.tsx` hacia `pokemonDetail.adapter.ts` + hook TanStack Query `usePokemonTypeMatchups(types)`, eliminando los 3 `any` de `damage_relations`.
- **Criterios de aceptación:** La capa de detalle expone únicamente modelos planos `camelCase`; 0 `useEffect` de red manual; 0 `any`.

#### `DATA-05` — [P2] Refactorizar capa de datos del feature `news` con TanStack Query
- **Dependencias:** `DATA-01`
- **Archivos en alcance:**
  - `src/features/news/types/{news.types.ts, index.ts}`
  - `src/features/news/services/{news.service.ts, index.ts}`
  - `src/features/news/hooks/{usePokemonNews.ts, index.ts}`
- **Tareas:**
  1. Definir el modelo único `NewsArticle` (`id`, `title`, `publishedAt`, `url`, `thumbnailUrl`) eliminando la duplicación de `NewsItem`.
  2. Centralizar `GOOGLE_NEWS_RSS_URL`, timeout (`NEWS_TIMEOUT_MS = 5000`), `rssParser.parse()`, validación segura de `links[0]?.url` y datos de fallback en `news.service.ts`.
  3. Refactorizar `usePokemonNews(limit?: number)` sobre `useQuery` para que tanto el BottomSheet (`limit = 10`) como `NewsListContainer` compartan la misma caché sin duplicar peticiones.
- **Criterios de aceptación:** Cero `any`, cero `fetch` en pantallas, caché compartida en TanStack Query.

#### `DATA-06` — [P2] Migrar `top-tier` de Zustand server-state a TanStack Query con carga controlada
- **Dependencias:** `DATA-01`
- **Archivos en alcance:**
  - `src/features/top-tier/types/{topTier.types.ts, index.ts}`
  - `src/features/top-tier/services/{topTier.service.ts, index.ts}`
  - `src/features/top-tier/hooks/{useTopTierPokemon.ts, index.ts}`
- **Tareas:**
  1. Reemplazar el tipo crudo `TopTierPokemon` (con `sprites.other['official-artwork']` y `base_stat`) por un modelo plano en `camelCase` (`id`, `name`, `imageUrl`, `types`, `totalStats`).
  2. Eliminar `useTopTierStore.ts` (server state indebido en Zustand) y los 2 usos de `any`.
  3. Implementar `topTier.service.ts` + `useTopTierPokemon` usando TanStack Query (`useInfiniteQuery` por lotes paginados o filtro por generación/página con concurrencia controlada y `staleTime` largo) para eliminar el disparo masivo de 1,500 requests simultáneos al abrir la pantalla.
- **Criterios de aceptación:** Sin Zustand para datos de PokéAPI, modelo plano, 0 `any`, comentarios bilingües.

#### `DATA-07` — [P3] Limpieza de módulos de datos legacy
- **Dependencias:** `UI-08`, `PLAT-04`
- **Archivos en alcance:** Eliminación de archivos obsoletos una vez migrados todos los consumidores: `src/services/api.tsx`, `src/services/index.tsx`, `src/api/queryClient.tsx`, `src/store/usePokemonStore.tsx`, `src/types/index.ts`, `src/features/topTier/store/useTopTierStore.ts`, `src/features/pokemon/{adapters,constants,hooks,types.ts}`.
- **Criterios de aceptación:** Ningún archivo legacy de datos permanece en el repositorio; `npx tsc --noEmit` en 0 errores.

---

### 6.2 Departamento `03-ui` (*UI/UX Specialist*)

> **Jurisdicción:** `src/shared/theme/**`, `src/shared/components/**`, `src/features/**/components/**`.  
> **Gate obligatorio en todos los tickets:** 0 llamadas a APIs o `useQuery` directo en vistas presentacionales, uso exclusivo de `expo-image`, 0 `any`, tokens de `src/shared/theme/` (sin colores/espaciados mágicos), comentarios bilingües (EN/ES), textos preparados para `i18next` (`t(...)`).

#### `UI-01` — [P0] Construir Design System en `src/shared/theme/` y primitivos en `src/shared/components/`
- **Dependencias:** `ARCH-01`, `DATA-01`
- **Archivos en alcance:**
  - `src/shared/theme/{colors.ts, spacing.ts, typography.ts, shadows.ts, index.ts}`
  - `src/shared/components/{ScreenHeader.tsx, CategoryCard.tsx, TypeBadge.tsx, LoadingState.tsx, EmptyState.tsx, pokemonTypeIcons.ts, index.ts}`
- **Tareas:**
  1. Migrar `src/theme/colors.tsx` y `metrics.tsx` a `.ts`, incorporando tokens semánticos (`surface`, `surfaceAlt`, `border`, `textPrimary`, `textMuted`, `overlay`, `shinyGold`), escala tipográfica y sombras para eliminar todos los colores hexadecimales hardcodeados (`#F5F5F5`, `#F7F7F7`, `#eee`, `#333`, `#999`, `#ccc`).
  2. Crear `ScreenHeader`, `TypeBadge`, `LoadingState` y `EmptyState` eliminando las 6 implementaciones repetidas de cabecera y estados de carga.
  3. Mover `CategoryCard.tsx` a `src/shared/components/` eliminando el `IconComponent?: any` (reemplazar por tipo seguro `React.ComponentType<{ name: never; size?: number; color?: string }>` o render prop `renderIcon?: () => React.ReactNode`) y mover `pokemonTypeIcons.ts` aquí.
- **Criterios de aceptación:** Cero `any`, cero colores hardcodeados, barrels `.ts`, comentarios bilingües.

#### `UI-02` — [P1] Refactorizar `SearchBar` en `pokedex` usando `expo-image` y patrón Container/Presentational
- **Dependencias:** `UI-01`, `DATA-03`
- **Archivos en alcance:**
  - `src/features/pokedex/components/{PokemonSearchBar.tsx, PokemonSearchContainer.tsx}`
- **Tareas:**
  1. Separar el actual `src/components/SearchBar.tsx` (211 LOC) en `PokemonSearchBar` (presentacional puro) y `PokemonSearchContainer` (conecta `usePokemonSearch` y prop `onSelectPokemon`).
  2. Reemplazar `<Image>` de `react-native` por `<Image>` de `expo-image`.
  3. Eliminar el `useEffect` con `getAllPokemonNames()`, el parseo de URLs y el import no usado `FlatList`.
- **Criterios de aceptación:** Componente visual 100% puro, usa `expo-image`, sin llamadas directas a servicios ni `useRouter` en la vista presentacional.

#### `UI-03` — [P1] Refactorizar vistas y contenedores del feature `pokedex` (Lista, Tipos y Generaciones)
- **Dependencias:** `UI-01`, `UI-02`, `DATA-03`
- **Archivos en alcance:**
  - `src/features/pokedex/components/{PokemonCard.tsx, PokemonListView.tsx, PokemonListContainer.tsx, GenerationCard.tsx, GenerationsListContainer.tsx, TypeListContainer.tsx, index.ts}`
- **Tareas:**
  1. Actualizar `PokemonCard` para recibir `imageUrl` ya adaptado (sin URL hardcodeada de GitHub).
  2. Refactorizar `PokemonListView`, `GenerationsListContainer` y `TypeListContainer` usando `ScreenHeader`, `CategoryCard` desde `@/shared/components` y `PokemonSearchContainer`.
  3. Retirar `<Stack.Screen>` de `GenerationsListScreen` (pasa a `app/generations/index.tsx`) y limpiar props/estados sin usar (`loading` en `TypeListScreen`, `generation` en `PokemonListView`).
- **Criterios de aceptación:** Sin cruces internos hacia `home`, sin URLs hardcodeadas, barrels limpios.

#### `UI-04` — [P1] Descomponer el *God Component* `PokemonDetailView` (417 LOC) y vistas de `pokemon-detail`
- **Dependencias:** `UI-01`, `DATA-04`
- **Archivos en alcance:**
  - `src/features/pokemon-detail/components/{PokemonDetailContainer.tsx, PokemonDetailView.tsx, PokemonDetailView.styles.ts, PokemonDetailTabs.tsx, PokemonHeader.tsx, PokemonAbout.tsx, PokemonStats.tsx, PokemonMoves.tsx, PokemonEvolution.tsx, PokemonTypeMatchups.tsx, index.ts}`
- **Tareas:**
  1. Dividir `PokemonDetailView.tsx` (417 LOC → ≤ 180 LOC): extraer estilos a `PokemonDetailView.styles.ts`, extraer lógica de pestañas + gestos horizontales a `PokemonDetailTabs.tsx`, eliminar el código muerto comentado (L170–L200) y los imports/constantes sin usar.
  2. Convertir `PokemonTypeMatchups.tsx` en componente presentacional puro que recibe `matchups: TypeMatchupGroups` y `isLoading` por props (sin `getTypeDetails`, sin 6 `useState`, sin `any`).
  3. Convertir `PokemonEvolution.tsx` en componente presentacional puro que recibe `chains`, `isLoading`, `isShiny`, `currentPokemonId` y `onSelectPokemon` por props (sin `usePokemonEvolution`, sin `useRouter`, sin URL hardcodeada).
  4. Adaptar `PokemonHeader`, `PokemonAbout`, `PokemonStats` (constante `MAX_BASE_STAT = 255`) y `PokemonMoves` a los modelos planos `camelCase` de `DATA-04`.
  5. Conectar todos los hooks fachada (`usePokemonDetail`, `usePokemonEvolution`, `usePokemonTypeMatchups`) en `PokemonDetailContainer.tsx`.
- **Criterios de aceptación:** Ningún archivo en `pokemon-detail/components/` supera ~180 LOC ni importa `services/` ni `useQuery`; cero `any`; comentarios bilingües.

#### `UI-05` — [P2] Refactorizar componentes de `favorites` y `top-tier`
- **Dependencias:** `UI-01`, `UI-03`, `DATA-02`, `DATA-06`
- **Archivos en alcance:**
  - `src/features/favorites/components/{FavoritesContainer.tsx, FavoritesView.tsx, index.ts}`
  - `src/features/top-tier/components/{TopTierContainer.tsx, TopTierView.tsx, TopTierItem.tsx, index.ts}`
- **Tareas:**
  1. Crear `FavoritesContainer` + `FavoritesView` usando `ScreenHeader`, `EmptyState` y `PokemonCard` (importado vía `@/features/pokedex`).
  2. Refactorizar `TopTierContainer` + `TopTierView` + `TopTierItem`: retirar `<Stack.Screen>` del componente, extraer `SortButton` fuera del cuerpo del componente, eliminar import no usado `useLayoutEffect`, consumir `item.imageUrl` plano.
- **Criterios de aceptación:** Presentacionales puros, sin `<Stack.Screen>`, sin código legacy de React Navigation.

#### `UI-06` — [P2] Unificar componentes de `news` y refactorizar `home` + `legal`
- **Dependencias:** `UI-01`, `UI-02`, `DATA-05`
- **Archivos en alcance:**
  - `src/features/news/components/{NewsCard.tsx, PokemonNewsSheet.tsx, NewsListContainer.tsx, NewsListView.tsx, index.ts}`
  - `src/features/home/components/{HomeContainer.tsx, HomeView.tsx, HomeView.styles.ts, index.ts}`
  - `src/features/legal/components/{PrivacyPolicyContainer.tsx, PrivacyPolicyView.tsx, index.ts}`
- **Tareas:**
  1. Crear `NewsCard.tsx` reutilizable y eliminar duplicación entre `PokemonNewsSheet` y `NewsListView` (retirando el `any` de `keyExtractor` y el `fetch` de `NewsListScreen`).
  2. Refactorizar `HomeContainer` + `HomeView` + `HomeView.styles.ts` importando `CategoryCard` desde `@/shared/components`, `PokemonSearchContainer` desde `@/features/pokedex` y `PokemonNewsSheet` desde `@/features/news`.
  3. Unificar la política de privacidad en `src/features/legal/components/PrivacyPolicyContainer.tsx` + `PrivacyPolicyView.tsx` usando `ScreenHeader` y sin props legadas de React Navigation.
- **Criterios de aceptación:** Sin deep imports entre features, sin duplicación de tarjetas de noticias, sin textos hardcodeados tras integración con `PLAT-01`.

#### `UI-07` — [P3] Integrar llaves de traducción `i18next` en todos los componentes visuales
- **Dependencias:** `PLAT-01`, `UI-03`, `UI-04`, `UI-05`, `UI-06`
- **Archivos en alcance:** Todos los componentes en `src/shared/components/**` y `src/features/**/components/**`.
- **Tareas:** Reemplazar todos los textos visibles hardcodeados en inglés (`Pokédex`, `Types`, `Generations`, `Favorites`, `TOP Tier`, `About`, `Stats`, `Moves`, `Height`, `Weight`, `Evolution Chain`, `4x Super Weak`, `Total Stats`, `Pokemon News`, `View All`, `Privacy Policy`, etc.) por `t('...')` consumiendo `@/shared/i18n`.
- **Criterios de aceptación:** 0 strings de interfaz visibles hardcodeados; soporte completo inglés/español.

#### `UI-08` — [P3] Limpieza de componentes y pantallas UI legacy
- **Dependencias:** `PLAT-04`, `UI-07`
- **Archivos en alcance:** Eliminación de archivos obsoletos: `src/components/`, `src/theme/`, `src/features/shared/`, `src/features/pokemon/{components,screens}`, `src/features/home/screens`, `src/features/news/screens`, `src/features/topTier/{components,screens}`.
- **Criterios de aceptación:** Únicamente existe el árbol objetivo definido en la Sección 3; 0 referencias rotas.

---

### 6.3 Departamento `04-platform` (*Expo Platform Engineer*)

> **Jurisdicción:** `app/**`, `app.json`, `eas.json`, `babel.config.js`, `src/shared/i18n/**`.  
> **Gate obligatorio en todos los tickets:** Rutas en `app/` ligeras (solo wrapper + parámetros tipados + `<Stack.Screen>`), 0 lógica de negocio/API/StyleSheet en `app/`, 0 textos hardcodeados, comentarios bilingües (EN/ES).

#### `PLAT-01` — [P0] Instalar y configurar sistema de internacionalización `src/shared/i18n/`
- **Dependencias:** `ARCH-01`
- **Archivos en alcance:**
  - `src/shared/i18n/{i18n.ts, locales/en.json, locales/es.json, index.ts}`
  - `app.json` (registrar plugin `expo-localization` si aplica en SDK 54)
- **Tareas:**
  1. Incorporar `i18next`, `react-i18next` y `expo-localization` compatibles con Expo SDK 54 (coordinando validación con `05-qa` vía `npx expo-doctor`).
  2. Configurar detección automática del idioma del dispositivo con fallback a `'en'` en `src/shared/i18n/i18n.ts`.
  3. Crear los diccionarios completos `en.json` y `es.json` cubriendo navegación (`tabs.*`, `screens.*`), Home, Pokédex, Detalle (incluyendo triggers de evolución y matchups), Favoritos, Top Tier, Noticias y Política de Privacidad.
- **Criterios de aceptación:** Exportado vía `@/shared/i18n`, tipado de recursos de traducción, comentarios bilingües.

#### `PLAT-02` — [P3] Refactorizar `app/_layout.tsx` con `PersistQueryClientProvider` e `i18n`
- **Dependencias:** `DATA-01`, `UI-01`, `PLAT-01`
- **Archivos en alcance:**
  - `app/_layout.tsx`
- **Tareas:**
  1. Reemplazar `QueryClientProvider` por `PersistQueryClientProvider` usando `queryClient` y `asyncStoragePersister` importados desde `@/shared/api`.
  2. Inicializar `i18n` desde `@/shared/i18n` en el arranque del layout raíz.
  3. Eliminar el import sin usar `usePokemonStore` y reemplazar rutas relativas por alias `@/`.
  4. Traducir comentarios al formato bilingüe (EN/ES).
- **Criterios de aceptación:** Caché de TanStack Query persistida en AsyncStorage funcionando en arranque; sin imports muertos; comentarios bilingües.

#### `PLAT-03` — [P3] Refactorizar rutas core de `app/` a envoltorios ligeros tipados (`index`, `pokemon/*`, `types`, `generations`)
- **Dependencias:** `UI-03`, `UI-04`, `UI-06`, `PLAT-02`
- **Archivos en alcance:**
  - `app/index.tsx`
  - `app/types/index.tsx`
  - `app/generations/index.tsx`
  - `app/pokemon/list.tsx`
  - `app/pokemon/[id].tsx`
- **Tareas:**
  1. Convertir todas las rutas a wrappers ligeros que importan exclusivamente desde los Barrel Exports (`@/features/home`, `@/features/pokedex`, `@/features/pokemon-detail`).
  2. En `app/pokemon/[id].tsx` y `app/pokemon/list.tsx`, tipar estrictamente `useLocalSearchParams<{ id: string; name?: string; color?: string }>()` y eliminar bloques `StyleSheet` y lógica de reconstrucción manual.
  3. Mover la configuración de `<Stack.Screen>` que estaba incrustada en pantallas de `src/features/` hacia cada ruta en `app/` usando `t('...')`.
- **Criterios de aceptación:** Ningún deep import en `app/`, 0 `StyleSheet` en `app/`, parámetros estrictamente tipados.

#### `PLAT-04` — [P3] Refactorizar rutas secundarias de `app/` (`favorites`, `top-tier`, `news`, `privacy`) y retirar código raíz obsoleto
- **Dependencias:** `UI-05`, `UI-06`, `PLAT-02`
- **Archivos en alcance:**
  - `app/favorites/index.tsx`
  - `app/top-tier.tsx`
  - `app/news/index.tsx`
  - `app/privacy.tsx`
  - Revisión de `babel.config.js`, `app.json` y `eas.json` (y coordinar retirada de `App.tsx` muerto y verificación de `@react-navigation/stack`).
- **Tareas:**
  1. Eliminar acoplamiento a `usePokemonStore` en `app/favorites/index.tsx` delegando en `FavoritesContainer` (`@/features/favorites`).
  2. Eliminar la reimplementación completa de UI/StyleSheet en `app/privacy.tsx` delegando en `PrivacyPolicyContainer` (`@/features/legal`).
  3. Migrar `app/top-tier.tsx` (incluyendo opciones de `<Stack.Screen>` traducidas con `t('screens.topTier')`) y `app/news/index.tsx` a Barrel Exports `@/features/top-tier` y `@/features/news`.
  4. Validar plugins nativos en `babel.config.js` (`react-native-reanimated/plugin`) y `app.json` (`expo-router`, `expo-font`, `expo-localization`) para Expo SDK 54.
- **Criterios de aceptación:** Todas las rutas en `app/` son envoltorios limpios ≤ 20 LOC; cero textos hardcodeados; `npx expo-doctor` sin conflictos.

---

## 7. Criterios Globales de Aceptación (Gate de `05-qa`)

Ninguna fase ni ticket se considerará cerrado hasta superar el protocolo completo de `.agent/departments/05-qa.md`:

1. **Compilación estricta:** `npx tsc --noEmit` retorna **0 errores**.
2. **Salud Expo SDK 54:** `npx expo-doctor` sin conflictos críticos de versiones nativas.
3. **Cero `any`:** Búsqueda estática en `src/` y `app/` confirma **0 ocurrencias** de `any` explícito e implícito.
4. **Encapsulamiento Feature-First:** **0 importaciones profundas** desde `app/` o entre features; 100% de consumo mediante Barrel Exports `index.ts` y alias `@/`.
5. **Rendimiento UI:** **0 usos** de `Image` de `react-native` (100% `expo-image`) y **0 llamadas** a `axios`/`fetch`/`useQuery` dentro de componentes presentacionales.
6. **Documentación Bilingüe:** 100% de los comentarios nuevos/modificados incluyen **Inglés y Español**.
