# 21 — Blueprint del Ciclo 21: Rediseño del Cuerpo del Home (6 Accesos Compactos + Carrusel de Favoritos + Limpieza) (`B21-`)

- **Estado:** ARCHIVADO (COMPLETADO) — 2026-12-25 · Gate QA aprobado en [33_CYCLE21_HOME_REDESIGN_QA.md](../audit/33_CYCLE21_HOME_REDESIGN_QA.md) (`393bb83`) · Listo para tag `blueprint-21-complete`
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](./01_BLUEPRINT.md) … [19_BLUEPRINT.md](./19_BLUEPRINT.md) · [20_BLUEPRINT.md](./20_BLUEPRINT.md) *(Ciclos 1–20 todos ARCHIVADOS · `blueprint-20-complete`)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 21:** Prefijo único **`B21-`** (`B21-PLAT-XX`, `B21-UI-XX`, `B21-QA-XX`) — *sin ticket `B21-DATA-*` requerido gracias al reúso directo de la capa de datos del Ciclo 5*

---

## 1. Objetivo y Alcance del Ciclo 21

Renovar el cuerpo visual de **`HomeView`** completando la segunda etapa de modernización UI/UX de **Dexter** sobre el `FloatingTabBar` global del Ciclo 20, manteniendo ingeniería liviana, **`0` dependencias npm nuevas**, **`0` cascadas HTTP N+1**, **DAG 100% acíclico** y **paridad estricta en los 10 idiomas oficiales**:

1. **Cabecera roja curva estilizada, ortografía localizada de `Pokédex`/`Pokedex` y Buscador superpuesto:** Cabecera curva despejada con título localizado según las reglas ortográficas de cada idioma (`Pokédex` en `es/pt/fr/it`, `Pokedex` en `en/de`, términos nativos en CJK con versión corta para `tabs.pokedex` en `360dp`) y `PokemonSearchBar` flotando en cápsula sobre el borde inferior curvo (sin botones fantasma de filtro).
2. **Limpieza completa del cuerpo antiguo del Home:** Retiro de la cuadrícula `3×2` de `CategoryCard`, del banner horizontal de `IV Check` y del enlace directo `Privacy Policy` en `HomeView`/`HomeContainer` (preservando intactos `app/privacy.tsx`, `PrivacyPolicyView` y `home.privacyPolicy` para `FloatingMenuModal`).
3. **Fila horizontal scrollable de 6 accesos compactos rediseñados:** Tarjetas tintadas con borde sutil coordinado, ícono centrado arriba y etiqueta breve debajo (`Types`, `Generations`, `TOP Tier`, `Items & Berries`, `Compare` con micro-badge si `compareCount > 0`, `IV Check`), calibradas para mostrar **`~3.6` tarjetas (*peek*) en `360dp`**.
4. **Carrusel horizontal de `Favorite Pokémon`:** Encabezado `Favorite Pokémon` + `See All (N) >` (sin `(0)` en estado vacío), tarjetas verticales coloreadas por **tipo primario** con contraste dinámico determinista en los 18 tipos (Claro y Oscuro), formato `#0025` + corazón rojo no destructivo, artwork oficial HD (`expo-image`), nombre y `TypeBadge` compactos (**sin `Lv.`**), soporte de tap → `/pokemon/[id]` y *long press* → `PokemonQuickPreviewModal`, más estado vacío compacto con CTA directo a `/pokedex`.
5. **Convivencia calibrada en `360×800` con `PokemonNewsSheet` y `FloatingTabBar`:** Todo el nuevo Home entra con aire sobre la vista colapsada (`30%`) del `PokemonNewsSheet` y preserva sin regresiones `useTabBarScroll` y el ocultamiento hilo-UI del `FloatingTabBar`.

### Índice de Tracks del Ciclo 21

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Ortografía `Pokedex`/`Pokédex`/CJK + 6 llaves nuevas × 10 idiomas (`04-platform`) + tokens `typeCardSurfaces`/`quickAccessTints`, `TypeBadge size="xs"`, `HomeQuickAccessBar`, `HomeFavoritesCarousel`, `HomeFavoriteCard`, rediseño y limpieza de `HomeView`/`HomeContainer` (`03-ui`) + Gate QA (`05-qa`) | **P0** | `B21-PLAT-01`, `B21-UI-01`, `B21-QA-01` | ✅ **COMPLETADO** (`2026-12-25` · [33_CYCLE21_HOME_REDESIGN_QA.md](../audit/33_CYCLE21_HOME_REDESIGN_QA.md) `393bb83`) |

---

## 2. Auditoría Previa en Solo Lectura (Evidencia Exacta del Repositorio)

### 2.1 Auditoría de `HomeView`, `HomeContainer` y `HomeView.styles.ts`
- `src/features/home/components/HomeContainer.tsx` (`43` LOC): conecta `useCompareStore` (`compareCount`), 8 callbacks de navegación (incluyendo `handleOpenPrivacyPolicy` → `/privacy` que se retirará), `PokemonSearchContainer` y `PokemonNewsSheet`.
- `src/features/home/components/HomeView.tsx` (`125` LOC): renderiza `heroCurve` (`380px`), `pokeballDecoration`, `headerTitle` (`t('home.title')`), `subtitle`, `searchBar`, cuadrícula `3×2` de `CategoryCard`, `utilityCard` de `IV Check`, `policyButton` (`Privacy Policy`) y `newsSheet`, conectado a `useTabBarScroll()`.
- `src/features/home/components/HomeView.styles.ts` (`115` LOC): `HERO_CURVE_HEIGHT = 380`, `NEWS_SHEET_CLEARANCE = 220`.
- `src/features/pokedex/components/PokemonSearchBar.styles.ts` (`30` LOC): cápsula `height: metrics.buttonHeight` (`50px`), `borderRadius: radii.pill`, `backgroundColor: colors.surfaceMuted`. Acepta `inputContainerStyle` vía `PokemonSearchContainer` para personalizar superficie blanca y sombra en `HomeView` sin romper `PokemonListContainer` ni `TypeListContainer`.

### 2.2 Auditoría de `CategoryCard` (Conservación Obligatoria — Sin Código Muerto)
- `grep -rn "CategoryCard" src/ app/` confirmó exactamente **2 consumidores activos**:
  1. `src/features/home/components/HomeView.tsx` *(se retira en `B21-UI-01`)*.
  2. `src/features/pokedex/components/TypeListContainer.tsx` *(uso activo para la cuadrícula de los 18 tipos elementales en `/types`)*.
- **Decisión arquitectónica:** **`CategoryCard` (`src/shared/components/CategoryCard.tsx` + `.styles.ts`) SE CONSERVA intacto** en `src/shared/components/` porque `TypeListContainer` depende activamente de él. El nuevo carrusel de 6 accesos compactos del Home se construye como componente privado dentro de `src/features/home/components/HomeQuickAccessBar.tsx`.

### 2.3 Auditoría de `src/features/favorites/**` y `useFavoritesStore` — **0 Cascadas N+1**
- `src/shared/types/pokemon.types.ts`: `FavoritePokemon` ya modela `{ id, name, imageUrl, types: PokemonTypeName[], totalStats: number | null }`.
- `src/shared/store/useFavoritesStore.ts` (`version: 2`, persistido en `AsyncStorage`):
  - Favoritos añadidos desde `PokemonDetail` ya persisten `types` y `totalStats` completos localmente.
  - Favoritos añadidos desde el buscador rápido (`usePokemonSearchActions.ts`) se guardan con `0` red (`types: []`, `imageUrl: getOfficialArtworkUrl(id)`).
- `src/features/favorites/hooks/useFavorites.ts` (exportado en `@/features/favorites`) + `favorites.service.ts`:
  - Cuando todos los favoritos ya tienen `types` y `totalStats` en `AsyncStorage`: `missingIds.length === 0` → `enabled: false` → **`0` peticiones HTTP al abrir Home**.
  - Cuando existe algún favorito recién marcado desde el buscador o legacy sin `types`: ejecuta **1 único POST GraphQL `v1beta2`** (`fetchFavoritesMetadataByIds`, con respaldo REST acotado y `staleTime: Infinity`), persiste los metadatos una sola vez en `AsyncStorage` vía `hydrateFavoritesMetadata`, protege contra bucles con `attemptedIds` y comparte exactamente el mismo `queryKey` (`['favorites', 'enrichment', missingIdsKey]`) con `/favorites`.
- **Verificación de DAG:** `favorites` nunca importa desde `home`; por tanto `home → { pokedex, news, favorites, pokemon-detail }` mantiene el **DAG 100% acíclico** (`0` ciclos, `0` imports de `@/features/*` en `src/shared/**`) y **no requiere ningún ticket `B21-DATA-*`**.

### 2.4 Auditoría de `TypeBadge` y `colors.types.*` (Contraste WCAG de los 18 Tipos)
- `src/shared/components/TypeBadge.tsx` (`147` LOC): soporta `variant: 'pill' | 'icon' | 'translucent'` y `size: 'sm' | 'md' | 'lg'`. En `sm` (`paddingHorizontal: 8`, `fontSize: 12`, `iconSize: 14`), 2 badges con ícono miden ~`145px` y desbordarían tarjetas verticales de `132px`. Añadir `size: 'xs'` (`paddingHorizontal: 6`, `paddingVertical: 2`, `typography.micro` `10px`) con `showIcon={false}` reutiliza `TypeBadge` fielmente al diseño de referencia.
- Auditoría WCAG de luminancia relativa sobre los 18 tipos:
  - En **Modo Claro**, tipos luminosos (`electric`, `ice`, `ground`, `normal`, `steel`, `bug`, `rock`) requieren texto oscuro (`#303943`, ratios `4.54:1`–`8.95:1`), mientras los otros 11 tipos (`fire`, `water`, `grass`, `poison`, `fighting`, `flying`, `psychic`, `ghost`, `dragon`, `dark`, `fairy`) usan texto blanco (`#FFFFFF`).
  - En **Modo Oscuro**, proyectar los 18 tipos a una paleta profunda dedicada (`darkColors.typeCardSurfaces.*`, luminancia `< 0.16`) evita brillo neón sobre `#121417` y garantiza ratios **AAA (`≥ 7.66:1`)** con texto `#F4F6F8`.

### 2.5 Auditoría de `Pokédex` / `Pokedex` en Código y los 10 Diccionarios i18n
- **Código JSX/TS:** **`0` literales `"Pokédex"` o `"Pokedex"` hardcodeados** en `src/` o `app/`. `HomeView` usa `t('home.title')`, `FloatingTabBar` usa `t('tabs.pokedex')` y `PokemonListContainer` usa `t('screens.pokedex')`.
- **10 diccionarios (`src/shared/i18n/locales/*.json`):**
  - Actualmente `en.json` y `de.json` tienen `"Pokédex"` (con tilde) en `tabs.pokedex`, `screens.home`, `screens.pokedex` y `home.title` → deben ajustarse a **`"Pokedex"`**.
  - `es.json`, `pt.json`, `fr.json` e `it.json` ya tienen **`"Pokédex"`** → se conservan intactos.
  - `ja.json` (`"ポケモン図鑑"`), `ko.json` (`"포켓몬 도감"`), `zh-Hans.json` (`"宝可梦图鉴"`), `zh-Hant.json` (`"寶可夢圖鑑"`) conservan el nombre oficial en `home.title`, `screens.home` y `screens.pokedex`, y se acortan de forma natural en **`tabs.pokedex`** (`"図鑑"`, `"도감"`, `"图鉴"`, `"圖鑑"`) para lucir nítidos dentro de los `62.4dp` del `FloatingTabBar` en `360dp`.

---

## 3. Decisiones de Arquitectura

```mermaid
flowchart TD
    HomeC["HomeContainer (src/features/home/components/)<br/>useCompareStore (compareCount) · useFavorites (@/features/favorites)<br/>PokemonQuickPreviewModal (@/features/pokemon-detail)"]
    HomeV["HomeView (≤ 180 LOC)<br/>Hero curvo 185px + PokemonSearchBar superpuesto<br/>useTabBarScroll + PokemonNewsSheet (30%/90%)"]
    QA["HomeQuickAccessBar (≤ 180 LOC)<br/>ScrollView horizontal · 6 tarjetas 84×82 (peek ~3.6 en 360dp)<br/>Types · Generations · TOP Tier · Items · Compare(badge) · IV Check"]
    FavC["HomeFavoritesCarousel (≤ 180 LOC)<br/>Header 'Favorite Pokémon' + 'See All (N) >'<br/>FlatList horizontal O(1) (getItemLayout) o EmptyState compacto -> /pokedex"]
    FavCard["HomeFavoriteCard (≤ 180 LOC)<br/>132×174 · Fondo colors.typeCardSurfaces[primaryType]<br/>#0025 + corazón indicador · expo-image HD · Nombre + TypeBadge xs (SIN Lv.)"]
    Theme["src/shared/theme/colors.ts<br/>typeCardSurfaces (18×L/D) · quickAccessTints/Borders (6×L/D)<br/>getTypeCardContrastTone(primaryType, isDark)"]

    HomeC --> HomeV
    HomeV --> QA
    HomeV --> FavC
    FavC --> FavCard
    Theme --> QA
    Theme --> FavCard
```

1. **Datos de Favoritos sin N+1 (`0` peticiones en estado hidratado):**
   - `HomeContainer` consume `const { favorites, totalCount } = useFavorites();` desde `@/features/favorites`.
   - Orden en el carrusel: conserva el orden natural de `favorites` (o más recientes primero? Mantener el orden del store `favorites` preservando coherencia inmediata con lo que el usuario guarda; si algún elemento recién marcado desde el buscador tiene `types.length === 0` durante los milisegundos del único POST GraphQL, `HomeFavoriteCard` usa fallback limpio `colors.surface` + `borderColor: colors.border` + texto `colors.textPrimary` sin saltos de layout).
   - Interacción: **tap** abre `/pokemon/[id]` pasando `id`, `name` y `color: getPokemonTypeColor(primaryType, colors)`; ***long press*** dispara `triggerMediumImpact()` y abre `PokemonQuickPreviewModal` reutilizado desde `@/features/pokemon-detail` (con estado `previewPokemon` manejado en `HomeContainer`, manteniendo `HomeView` 100% presentacional y `< 130` LOC).
   - **Corazón superior derecho no destructivo:** En el carrusel horizontal, el ícono de corazón rojo es un indicador visual (no un botón de borrado directo) para prevenir eliminaciones accidentales al deslizar horizontalmente; el borrado en 1 toque permanece en la pantalla `/favorites` (`See All (N) >`).
2. **Retiro del enlace `Privacy Policy` en Home (sin regresiones):**
   - Se eliminan `onOpenPrivacyPolicy` de `HomeViewProps`, `handleOpenPrivacyPolicy` de `HomeContainer`, el `TouchableOpacity` de `policyButton` en `HomeView.tsx` y `policyButton`/`policyText` en `HomeView.styles.ts`.
   - Se **conservan intactos** `app/privacy.tsx`, `src/features/legal/**`, el acceso dentro de `FloatingMenuModal` y la llave `home.privacyPolicy` en los 10 diccionarios.
3. **Buscador superpuesto limpio (`0` botones fantasma):**
   - `HomeView` posiciona `searchBarSlot` superpuesto sobre el borde inferior curvo de `heroCurve` (`heroCurve.height = 185`, `searchBar` con `inputContainerStyle` que aplica `backgroundColor: colors.surface` + `...shadows.md`).
   - **No** se añade ningún botón decorativo de filtros a la derecha del buscador; `PokemonSearchContainer` y `PokemonSearchOverlay` conservan intacto su comportamiento actual.

---

## 4. Contrato Visual Exacto, Métricas (`360×800`) y Contraste Claro / Oscuro

### 4.1 Calibración Vertical en `360×800` (Convivencia con `PokemonNewsSheet` + `FloatingTabBar`)
- **Cabecera curva (`heroCurve`):** `height: 185`, `borderBottomLeftRadius: 30`, `borderBottomRightRadius: 30`, `backgroundColor: colors.heroBackground` (`#FC6C6D` Claro / `#B83B45` Oscuro), `pokeballDecoration` `210×210` (`top: -42, right: -42`, `colors.overlaySubtle`).
- **Título + subtítulo:** `paddingTop: spacing.base` dentro de `SafeAreaView` (`edges={['top', 'left', 'right']}`), `headerTitle` (`typography.hero`, `colors.textInverse`), `subtitle` (`typography.subtitle`, `opacity: 0.9`, `marginBottom: spacing.base`).
- **Buscador superpuesto (`searchBarSlot`):** `height: 50`, `paddingHorizontal: spacing.lg` (`20`), cápsula `colors.surface` + `...shadows.md` centrada a caballo sobre el borde inferior curvo de `heroCurve`, seguida de `marginBottom: spacing.lg` (`20`).
- **Fila de 6 accesos compactos:** `height: 82`, `marginBottom: spacing.lg` (`20`).
- **Encabezado + Carrusel de Favoritos:** encabezado `height: 26` + `marginBottom: spacing.sm` (`8`) + carrusel `height: 174` (o tarjeta vacía `height: 132`).
- **Respiración inferior del `<ScrollView>` (`NEWS_SHEET_CLEARANCE`):** `260px` (garantiza que tanto en `360×800` como en pantallas compactas `640dp`, todo el carrusel de Favoritos pueda scrollear cómodamente por encima de `PokemonNewsSheet` colapsado al `30%` y de `FloatingTabBar`, conservando `useTabBarScroll` sin conflictos con el `BottomSheet`).

### 4.2 Fila Horizontal de 6 Accesos Compactos (`HomeQuickAccessBar`)
- **Contenedor:** `<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>`.
- **Dimensiones fijas:** `width: 84`, `height: 82`, `borderRadius: radii.lg` (`16`), `borderWidth: 1`, `paddingHorizontal: 6`, `paddingVertical: 10`, `alignItems: 'center'`, `justifyContent: 'center'`, `gap: 6`.
  - En `360dp`: `20 + 84 + 10 + 84 + 10 + 84 + 10 + 58 = 360dp` → **`~3.6` tarjetas visibles (*peek* natural)**.
- **Orden, íconos, destino y tokens:**

| # | Llave i18n | Destino | Ícono (`24px`, Ionicons) | Token base | Badge opcional |
|:---:|---|---|---|---|---|
| 1 | `home.categories.types` | `router.push('/types')` | `leaf` | `colors.categories.types` (`#48D0B0`) | — |
| 2 | `home.categories.generations` | `router.push('/generations')` | `globe-outline` | `colors.categories.generations` (`#58ABF6`) | — |
| 3 | `home.categories.topTier` | `router.push('/top-tier')` | `trophy` | `colors.categories.topTier` (`#7C538C`) | — |
| 4 | `home.categories.items` | `router.push('/items')` | `bag-handle` | `colors.categories.items` (`#E89B3C`) | — |
| 5 | `home.categories.compare` | `router.navigate('/compare')` | `git-compare` | `colors.categories.compare` (`#5B6BE1`) | Micro-badge circular `18×18` (`top: 6, right: 6`, `colors.categories.compare`, texto `9px` blanco) cuando `compareCount > 0` |
| 6 | `home.categories.statsJudge` | `router.navigate('/stats-judge')` | `shield-checkmark` | `colors.categories.statsJudge` (`#0EA5A4`) | — |

- **Superficie Claro / Oscuro (Android Fabric safe — `elevation: 0` en ambos modos, contraste limpio):**
  - Nuevos tokens tipados en `src/shared/theme/colors.ts`: `quickAccess: Record<HomeQuickAccessKey, { bg: string; border: string; accent: string }>`:
    - **Light:** `bg` tintado suave (`~12%` alpha del color de categoría), `border` coordinado (`~32%` alpha), `accent` en versión oscurecida AA legible sobre el tinte (ej. `types: '#1E8E72'`, `generations: '#2474C4'`, `topTier: '#6B427B'`, `items: '#B86E14'`, `compare: '#4352C4'`, `statsJudge: '#0A7E7D'`).
    - **Dark:** `bg` tintado oscuro (`~18%` alpha sobre `#1C1F24`), `border` sutil (`~40%` alpha), `accent` luminoso legible sobre fondo oscuro (`#6CE0C3`, `#7CC0FF`, `#C094D4`, `#F5B763`, `#8E9BF5`, `#3AD2D0`).
  - Etiqueta: `typography.micro` (`10px`–`11px` Bold), `numberOfLines={2}`, `textAlign: 'center'`, `adjustsFontSizeToFit`, `minimumFontScale={0.85}`.

### 4.3 Carrusel Horizontal de `Favorite Pokémon` (`HomeFavoritesCarousel` + `HomeFavoriteCard`)
- **Encabezado de sección:** `paddingHorizontal: 20`, fila `space-between`:
  - Izquierda: `t('home.favoritesSectionTitle')` (`typography.sectionTitle`, `colors.textPrimary`).
  - Derecha: `TouchableOpacity` → `router.push('/favorites')` mostrando `totalCount > 0 ? t('home.seeAllWithCount', { count: totalCount }) : t('home.seeAll')` en `typography.bodyBold`, `colors.tertiary` + ícono `chevron-forward` (`16px`).
- **Geometría de `HomeFavoriteCard` (SIN `Lv.`):**
  - `width: 132`, `height: 174`, `borderRadius: radii.lg` (`16`), `gap: 10`, `contentContainerStyle={{ paddingHorizontal: 20 }}` → `CARD_STRIDE = 142` para `getItemLayout` determinista `O(1)`.
  - **Guard Android Fabric:** envoltorio externo (`width: 132`, `height: 174`, `borderRadius: 16`, `...shadows.md`) + envoltorio interno (`flex: 1`, `borderRadius: 16`, `overflow: 'hidden'`, `padding: 10`, `backgroundColor: cardBg`). En Modo Oscuro `shadows.md` aplica `elevation: 0` + `borderWidth: 1, borderColor: colors.cardBorder`.
  - **Fila superior (`height: 22`):** izquierda `#${String(id).padStart(4, '0')}` (`typography.micro`, color `idTextColor`); derecha círculo discreto `22×22` (`rgba(255,255,255,0.22)` en fondos oscuros / `rgba(255,255,255,0.45)` en fondos claros) con ícono `Ionicons name="heart" size={13} color={colors.danger}` (nítido incluso sobre tarjetas `fire`/`fighting`).
  - **Centro:** `<Image source={{ uri: pokemon.imageUrl }} recyclingKey={String(pokemon.id)} cachePolicy="memory-disk" contentFit="contain" style={{ width: 76, height: 76 }} />`.
  - **Zona inferior (SIN `Lv.`):**
    - Nombre del Pokémon capitalizado (`typography.bodyBold`, `color: primaryTextColor`, `numberOfLines={1}`).
    - Fila de badges (`flexDirection: 'row'`, `gap: 4`, `marginTop: 4`): hasta 2 `<TypeBadge key={type} type={type} label={...} size="xs" showIcon={false} variant={badgeVariant} />` (en Modo Claro sobre fondo del mismo tipo primario, usar `variant="translucent"` o `backgroundColor` contrastado para el badge del tipo primario y sólido `pill` para el secundario, garantizando que el badge jamás se funda con el fondo de la tarjeta!).
- **Paleta de tarjetas por tipo (`colors.typeCardSurfaces` en `src/shared/theme/colors.ts`) y contraste determinista:**
  - Función pura `getTypeCardContrastTone(primaryType: PokemonTypeName | undefined, isDark: boolean): 'dark' | 'light'`:
    - Si `isDark === true` → siempre `'light'` (texto `#F4F6F8`, ID `rgba(244,246,248,0.78)`; contraste mínimo certificado **`7.66:1` AAA** en los 18 tipos).
    - Si `isDark === false` y `primaryType` pertenece a `LIGHT_SURFACE_POKEMON_TYPES = new Set(['electric', 'ice', 'ground', 'normal', 'steel', 'bug', 'rock'])` → `'dark'` (texto `#303943`, ID `rgba(48,57,67,0.72)`; ratios `4.54:1`–`8.95:1`).
    - Resto de los 11 tipos en Light (`fire`, `water`, `grass`, `poison`, `fighting`, `flying`, `psychic`, `ghost`, `dragon`, `dark`, `fairy`) → `'light'` (texto `#FFFFFF`, ID `rgba(255,255,255,0.85)`).
  - **Tokens exactos `typeCardSurfaces`:**
    - **Light:** `grass: '#45C4A6'`, `fire: '#F87166'`, `water: '#4B96E8'`, `electric: '#FDE068'`, `poison: '#9B4B9E'`, `normal: '#A8A77A'`, `ice: '#98D8D8'`, `fighting: '#C93B35'`, `ground: '#E2BF65'`, `flying: '#9B82EE'`, `psychic: '#F25C8B'`, `bug: '#A6B91A'`, `rock: '#B6A136'`, `ghost: '#6E5294'`, `dragon: '#6F35FC'`, `dark: '#4D556B'`, `steel: '#B7B7CE'`, `fairy: '#D97EA8'`.
    - **Dark:** `grass: '#1F5448'`, `fire: '#7A2E32'`, `water: '#234A73'`, `electric: '#5C4D17'`, `poison: '#4F2654'`, `normal: '#4A4A38'`, `ice: '#275257'`, `fighting: '#6B2220'`, `ground: '#594A22'`, `flying: '#453870'`, `psychic: '#6E2642'`, `bug: '#465214'`, `rock: '#52481A'`, `ghost: '#3B2B52'`, `dragon: '#371E7A'`, `dark: '#2D3242'`, `steel: '#3E4254'`, `fairy: '#63314B'`.
- **Estado vacío (`totalCount === 0`):** Tarjeta horizontal compacta (`marginHorizontal: 20`, `minHeight: 132`, `borderRadius: radii.lg`, `colors.surface`, `...shadows.sm`, `padding: 16`) con ícono corazón sutil (`colors.primarySoft` + `colors.primary`), `home.favoritesEmptyTitle`, `home.favoritesEmptySubtitle` y botón píldora `home.favoritesEmptyCta` (`backgroundColor: colors.primary`, `router.navigate('/pokedex')`).

---

## 5. Contrato i18n — Ajustes de `Pokédex`/`Pokedex` + 6 Llaves Nuevas (Paridad `658 / 658` × 10 Idiomas)

### 5.1 Ortografía Localizada de `Pokédex` / `Pokedex` en Llaves Existentes
| Idioma | `home.title`, `screens.home`, `screens.pokedex` | `tabs.pokedex` *(≤ `62.4dp` en `360dp`)* |
|---|---|---|
| `en`, `de` | **`Pokedex`** *(sin acento agudo)* | **`Pokedex`** |
| `es`, `pt`, `fr`, `it` | **`Pokédex`** *(con acento agudo)* | **`Pokédex`** |
| `ja` | `ポケモン図鑑` | **`図鑑`** |
| `ko` | `포켓몬 도감` | **`도감`** |
| `zh-Hans` | `宝可梦图鉴` | **`图鉴`** |
| `zh-Hant` | `寶可夢圖鑑` | **`圖鑑`** |

### 5.2 Las 6 Llaves Nuevas (`652 → 658` × 10 Idiomas)

| Llave i18n | `en` | `es` | `pt` | `fr` | `de` | `it` | `ja` | `ko` | `zh-Hans` | `zh-Hant` |
|---|---|---|---|---|---|---|---|---|---|---|
| `home.favoritesSectionTitle` | `Favorite Pokémon` | `Pokémon Favoritos` | `Pokémon Favoritos` | `Pokémon Favoris` | `Lieblings-Pokémon` | `Pokémon Preferiti` | `お気に入りポケモン` | `즐겨찾기 포켓몬` | `收藏的宝可梦` | `收藏的寶可夢` |
| `home.seeAll` | `See All` | `Ver todos` | `Ver todos` | `Tout voir` | `Alle ansehen` | `Vedi tutti` | `すべて見る` | `모두 보기` | `查看全部` | `查看全部` |
| `home.seeAllWithCount` | `See All ({{count}})` | `Ver todos ({{count}})` | `Ver todos ({{count}})` | `Tout voir ({{count}})` | `Alle ({{count}})` | `Vedi tutti ({{count}})` | `すべて見る ({{count}})` | `모두 보기 ({{count}})` | `查看全部 ({{count}})` | `查看全部 ({{count}})` |
| `home.favoritesEmptyTitle` | `No favorite Pokémon yet` | `Aún no tienes favoritos` | `Ainda sem favoritos` | `Aucun Pokémon favori` | `Noch keine Favoriten` | `Nessun preferito` | `お気に入りはまだありません` | `즐겨찾기가 아직 없어요` | `暂无收藏的宝可梦` | `尚無收藏的寶可夢` |
| `home.favoritesEmptySubtitle` | `Tap the heart on any Pokémon to keep it here.` | `Toca el corazón en cualquier Pokémon para verlo aquí.` | `Toque no coração de qualquer Pokémon para vê-lo aqui.` | `Touchez le cœur d'un Pokémon pour le garder ici.` | `Tippe auf das Herz eines Pokémon, um es hier zu sehen.` | `Tocca il cuore su un Pokémon per mostrarlo qui.` | `ポケモンのハートをタップするとここに表示されます。` | `포켓몬의 하트를 누르면 여기에 표시돼요.` | `点击任意宝可梦的爱心即可收藏到这里。` | `點擊任意寶可夢的愛心即可收藏到這裡。` |
| `home.favoritesEmptyCta` | `Explore Pokedex` | `Explorar Pokédex` | `Explorar Pokédex` | `Explorer le Pokédex` | `Pokedex erkunden` | `Esplora il Pokédex` | `ポケモン図鑑を見る` | `포켓몬 도감 보기` | `浏览宝可梦图鉴` | `瀏覽寶可夢圖鑑` |

---

## 6. Tickets Atómicos y Orden de Ejecución (`B21-`)

```mermaid
flowchart LR
    PLAT["B21-PLAT-01 ✅<br/>(04-platform)<br/>Ortografía Pokedex/Pokédex<br/>+ 6 llaves × 10 idiomas (658)"] --> UI["B21-UI-01 ✅<br/>(03-ui)<br/>Tokens + TypeBadge xs<br/>+ 6 Accesos + Carrusel Favoritos<br/>+ Limpieza HomeView"]
    UI --> QA["B21-QA-01 ✅<br/>(05-qa)<br/>Gate QA + Validación Emulador"]
```

### Ticket `B21-PLAT-01` — Ortografía Localizada de `Pokedex`/`Pokédex` + 6 Llaves Nuevas (`04-platform`)
- **Jurisdicción:** `src/shared/i18n/locales/*.json` (10 diccionarios).
- **Requisitos técnicos:**
  1. Aplicar los ajustes de ortografía de la Sección `5.1` (`en`/`de` → `"Pokedex"`, `es`/`pt`/`fr`/`it` → `"Pokédex"`, CJK corto en `tabs.pokedex`).
  2. Añadir las **6 llaves nuevas** de la Sección `5.2` en los 10 diccionarios manteniendo `home.privacyPolicy` intacta.
  3. Verificar paridad estricta **`658 / 658` llaves hoja × 10 idiomas**, `0` cadenas vacías e interpolación `{{count}}` idéntica en `home.seeAllWithCount`.
- **Criterios de aceptación:** `npx tsc --noEmit` verde (`TranslationDictionary`), `0` dependencias npm nuevas y paridad `658/658 × 10`.

### Ticket `B21-UI-01` — Rediseño del Cuerpo del Home, 6 Accesos Compactos y Carrusel de Favoritos (`03-ui`)
- **Jurisdicción:** `src/shared/theme/colors.ts`, `src/shared/theme/index.ts`, `src/shared/components/TypeBadge.tsx`, `src/features/home/components/**`.
- **Requisitos técnicos (`≤ 180 LOC` por archivo UI, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, `0` `any`, barrels `.ts` puros, comentarios EN/ES):**
  1. **Tema (`src/shared/theme/colors.ts` + `index.ts`):**
     - Añadir `typeCardSurfaces` (18 tipos en `lightColors` y `darkColors`) y `quickAccess` (`types`, `generations`, `topTier`, `items`, `compare`, `statsJudge` con `{ bg, border, accent }` en `lightColors` y `darkColors`).
     - Exportar `LIGHT_SURFACE_POKEMON_TYPES` y el helper puro `getTypeCardContrastTone(primaryType, isDark): 'dark' | 'light'`.
  2. **`TypeBadge` (`src/shared/components/TypeBadge.tsx`):**
     - Añadir preset de tamaño compacto `'xs'` (`iconOnlySize: 20`, `iconSize: 12`, `paddingHorizontal: 6`, `paddingVertical: 2`, texto `typography.micro`) 100% retrocompatible con `'sm' | 'md' | 'lg'`.
     - **Conservar intacto** `CategoryCard` en `src/shared/components/` (usado por `TypeListContainer`).
  3. **Nuevos subcomponentes privados en `src/features/home/components/`:**
     - `HomeQuickAccessBar.tsx` + `HomeQuickAccessBar.styles.ts`: `<ScrollView horizontal>` con las 6 tarjetas compactas `84×82` (`gap: 10`, *peek* ~3.6 en `360dp`, micro-badge numérico en `Compare` si `compareCount > 0`, `elevation: 0`, colores desde `colors.quickAccess.*`).
     - `HomeFavoriteCard.tsx` + `HomeFavoriteCard.styles.ts`: tarjeta `132×174` (Android Fabric safe: sombra externa + recorte interno `overflow: 'hidden'`), fondo `colors.typeCardSurfaces[primaryType]` (fallback `colors.surface` si `types` está vacío), contraste dinámico `getTypeCardContrastTone`, `#0025` + corazón indicador rojo no destructivo, `<Image>` de `expo-image` (`cachePolicy="memory-disk"`), nombre bold y `TypeBadge size="xs" showIcon={false}` (**sin `Lv.`**).
     - `HomeFavoritesCarousel.tsx` + `HomeFavoritesCarousel.styles.ts`: cabecera `Favorite Pokémon` + `See All (N) >` (o `See All >` sin `(0)` en vacío), `<FlatList horizontal>` con `getItemLayout` (`CARD_STRIDE = 142`), `initialNumToRender={4}`, `removeClippedSubviews`, y tarjeta de estado vacío compacta con CTA → `/pokedex`.
  4. **Rediseño y limpieza de `HomeView.tsx`, `HomeView.styles.ts` y `HomeContainer.tsx`:**
     - Retirar del cuerpo del Home: cuadrícula `3×2` de `CategoryCard`, banner `IV Check` y enlace `Privacy Policy` (`onOpenPrivacyPolicy` / `handleOpenPrivacyPolicy` / `policyButton` / `policyText`).
     - Estilizar `heroCurve` (`height: 185`) + `PokemonSearchBar` en cápsula blanca (`colors.surface` + `shadows.md`) superpuesta sobre el borde inferior curvo (sin botón de filtros fantasma).
     - Conectar `HomeContainer` a `useFavorites()` (`@/features/favorites`) y `PokemonQuickPreviewModal` (`@/features/pokemon-detail`) con tap → `/pokemon/[id]` y *long press* → Quick Preview, manteniendo `NEWS_SHEET_CLEARANCE = 260`, `useTabBarScroll` y `PokemonNewsSheet` sin regresiones.
- **Criterios de aceptación:** `0` archivos UI > `180` LOC, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, `0` `any`, `0` imports desde `@/features/*` en `src/shared/**`, DAG acíclico (`0` ciclos), `0` peticiones HTTP al abrir Home cuando favoritos están hidratados, y `0` dependencias npm nuevas.

### Ticket `B21-QA-01` — Auditoría Integral y Gate QA de Cierre (`05-qa`)
- **Entregable:** `docs/audit/33_CYCLE21_HOME_REDESIGN_QA.md`.
- **Verificaciones automatizadas obligatorias:**
  1. `npx tsc --noEmit` (`0` errores) y `npx expo-doctor` (`18/18` checks).
  2. `0` dependencias npm nuevas en `package.json`.
  3. Paridad estricta **`658 / 658` llaves × 10 idiomas**, verificando ortografía exacta (`en`/`de` `"Pokedex"`, `es`/`pt`/`fr`/`it` `"Pokédex"`, CJK corto en `tabs.pokedex`) y `0` textos `"Pokédex"`/`"Pokedex"` hardcodeados en JSX.
  4. `100%` barrels `.ts` puros, `0` deep imports, `0` ciclos en DAG (`home → favorites/pokemon-detail`), `0` imports de `@/features/*` en `src/shared/**`, `0` `any`, `0` StyleSheets estáticos, `0` archivos UI > `180` LOC, `100%` comentarios EN/ES.
  5. Verificación unitaria/offline de `getTypeCardContrastTone` sobre los 18 tipos (Light y Dark) y confirmación de que `CategoryCard` permanece intacto para `TypeListContainer` y `app/privacy.tsx` + `FloatingMenuModal` siguen funcionales.

---

## 7. Matriz de Validación Manual Obligatoria en Emulador (Android + iOS · Claro y Oscuro)

| # | Escenario a validar en emulador | Resultado esperado (PASS) |
|---|---|---|
| 1 | **Cabecera curva, ortografía por idioma y Buscador superpuesto** | Cambiar idioma entre `en`/`de` (`Pokedex`), `es`/`pt`/`fr`/`it` (`Pokédex`) y `ja`/`ko`/`zh-Hans`/`zh-Hant` (título completo en Home + etiqueta corta nítida en `FloatingTabBar`). La cápsula blanca del buscador flota limpia sobre el borde curvo rojo sin botón de filtros fantasma y abre `PokemonSearchOverlay` normalmente. |
| 2 | **Limpieza del Home y accesibilidad intacta de Privacidad** | En `Home` ya no aparecen la cuadrícula `3×2`, el banner `IV Check` ni el enlace `Privacy Policy`. Abrir `Menu` en `FloatingTabBar` → *Política de Privacidad* sigue abriendo `/privacy` correctamente. `/types` sigue renderizando sus 18 `CategoryCard` sin regresiones. |
| 3 | **Fila horizontal de 6 accesos compactos en `360dp` (Claro y Oscuro)** | Se ven `~3.6` tarjetas (*peek*) con altura uniforme (`82px`), sin truncar etiquetas en los 10 idiomas, fondo tintado y borde sutil limpio en Claro y Oscuro (sin artefactos Android Fabric). Tocar `Types`, `Generations`, `TOP Tier`, `Items` hace `push`; tocar `Compare` (con micro-badge si hay selecciones) e `IV Check` salta a sus pestañas preservando el estado. |
| 4 | **Carrusel de `Favorite Pokémon` (tipos, contraste y sin `Lv.`)** | Encabezado `Favorite Pokémon` + `See All (N) >` navega a `/favorites`. Cada tarjeta muestra fondo de su tipo primario, contraste legible (ej. Pikachu texto oscuro; Charizard/Umbreon/Greninja texto blanco; todos legibles en Modo Oscuro), `#0025` + corazón rojo, artwork HD, nombre y 1–2 `TypeBadge` compactos **sin ninguna línea `Lv.`**. Tocar abre `/pokemon/[id]`; *long press* abre `PokemonQuickPreviewModal`; deslizar horizontalmente no borra favoritos accidentalmente. |
| 5 | **Estado vacío de Favoritos (`0` favoritos) y cero N+1** | Sin favoritos, muestra `See All >` (sin `(0)`) y la tarjeta compacta vacía con CTA que salta a la pestaña `/pokedex`. Marcar un favorito desde `PokemonSearchOverlay` hidrata su color y tipos en Home con 1 solo POST GraphQL (y `0` HTTP en reaperturas posteriores). |
| 6 | **Convivencia con `PokemonNewsSheet` y `FloatingTabBar` en `360×800`** | En reposo (`30%`), cabecera + buscador + 6 accesos + carrusel de Favoritos + vista previa de `PokemonNewsSheet` + `FloatingTabBar` conviven sin solaparse. Expandir `PokemonNewsSheet` oculta suavemente `FloatingTabBar`; hacer scroll en Home en pantallas pequeñas respeta `useTabBarScroll` sin conflictos de gesto. |

---

## 8. Cierre Oficial del Ciclo 21

- **Dictamen Final (`2026-12-25`):** **ARCHIVADO (COMPLETADO)** — Todos los tickets del **Track 1** (`B21-PLAT-01`, `B21-UI-01`, `B21-QA-01`) quedaron completados y aprobados sin hallazgos bloqueantes en [33_CYCLE21_HOME_REDESIGN_QA.md](../audit/33_CYCLE21_HOME_REDESIGN_QA.md) (`393bb83`).
- **Release Tag:** Listo para etiquetado oficial **`blueprint-21-complete`**.
