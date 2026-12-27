# 23 — Blueprint del Ciclo 23: Rediseño y Ranking Multi-Estadística de Top Tier Stats (`B23-`)

- **Estado:** ARCHIVADO (COMPLETADO) — 2026-12-26 · Gate QA aprobado en [35_CYCLE23_TOP_TIER_REDESIGN_QA.md](../audit/35_CYCLE23_TOP_TIER_REDESIGN_QA.md) (`cd57a71`) · Listo para tag `blueprint-23-complete`
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](./01_BLUEPRINT.md) … [21_BLUEPRINT.md](./21_BLUEPRINT.md) · [22_BLUEPRINT.md](./22_BLUEPRINT.md) *(Ciclos 1–22 todos ARCHIVADOS · `v3.0.0`)*
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 23:** Prefijo único **`B23-`** (`B23-DATA-01`, `B23-PLAT-01`, `B23-UI-01`, `B23-QA-01`)

---

## 1. Objetivo y Alcance del Ciclo 23

Evolucionar la pantalla **Top Tier Stats** (`/top-tier`) hacia un **ranking competitivo multi-estadística con tarjetas horizontales 3D en gradiente dual**, permitiendo clasificar los `~1,351` Pokémon por **`Total Stats`**, **`HP`**, **`Attack`**, **`Defense`**, **`Sp. Atk`**, **`Sp. Def`** o **`Speed`** de forma instantánea en memoria (`< 5 ms`, **`0` peticiones HTTP adicionales**), con **`0` dependencias npm nuevas**, **`0` duplicación del mapa de colores del Ciclo 22**, **contraste WCAG 2.1 AA (`≥ 4.5:1`) en toda la franja horizontal** (Claro y Oscuro), **nombres de formas legibles** y **`60 FPS`** constantes.

### Índice de Tracks del Ciclo 23

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Promoción compartida del mapa `O(1)` (`1,347` IDs) + motor WCAG horizontal `resolveTopTierCardPalette` + `formatPokemonFormName` + 6 stats individuales en el mismo POST GraphQL (`catalog-v2`, `0 KB` estático nuevo) (`02-data`) + 10 llaves nuevas + actualización `rankingInfo` × 10 idiomas (`04-platform`) + selector horizontal de 7 chips, píldora de orden, medallas SVG `#1–#3` y `TopTierItem` 3D (`03-ui`) + Gate QA matemático (`05-qa`) | **P0** | `B23-DATA-01`, `B23-PLAT-01`, `B23-UI-01`, `B23-QA-01` | ✅ **COMPLETADO** (`2026-12-26` · [35_CYCLE23_TOP_TIER_REDESIGN_QA.md](../audit/35_CYCLE23_TOP_TIER_REDESIGN_QA.md) `cd57a71`) |

---

## 2. Auditoría Previa en Solo Lectura (Evidencia Exacta del Repositorio)

### 2.1 Estado Actual de `src/features/top-tier/**` y `app/top-tier.tsx`
- **`app/top-tier.tsx` (`17` LOC):** Wrapper ligero de Expo Router que monta `<TopTierContainer />` desde `@/features/top-tier`. No requiere cambios.
- **`src/features/top-tier/services/topTier.service.ts` (`164` LOC):**
  - **Hallazgo clave (`0 KB` estático extra, `0` HTTP extra):** `TOP_TIER_CATALOG_GRAPHQL_QUERY` **ya descarga los 6 `pokemonstats` de todos los Pokémon en 1 único POST GraphQL `v1beta2`** (`staleTime: 24h`, persistido en `AsyncStorage` `72h`). Actualmente solo proyecta `base_stat` para sumarlos; añadiendo `stat_id` y `(order_by: { stat_id: asc })` dentro del mismo campo `pokemonstats` se obtienen las 6 estadísticas individuales sin ninguna llamada adicional.
  - El respaldo REST (`TopTierPokemonDetailDto`) **ya recibe** `stats[].stat.name` y `stats[].base_stat`.
- **`src/features/top-tier/hooks/useTopTierPokemon.ts` (`96` LOC):** Cachea bajo `queryKey: [...queryKeys.topTier, 'catalog']` y ordena solo por `totalStats` (`desc`/`asc`). Deberá versionar la clave a **`catalog-v2`** para evitar hidratar entradas antiguas sin `stats` desde `AsyncStorage`.
- **`src/features/top-tier/components/`:**
  - `TopTierContainer.tsx` (`88` LOC): ya integra tap → `/pokemon/[id]` y ***long press*** → `PokemonQuickPreviewModal` (`triggerMediumImpact`).
  - `TopTierView.tsx` (`146` LOC): ya integra `useTabBarScroll` (`bottomClearance`, `resetTabBar`), `RefreshControl` y `FlatList` con `getItemLayout` `O(1)` (`removeClippedSubviews` activado — deberá pasar a `false` para el pop-out 3D).
  - `TopTierSortButton.tsx` (`79` LOC): botón circular aislado morado (`40×40`) → se rediseña como píldora integrada (`↓ Highest First` / `↑ Lowest First`).
  - `TopTierItem.tsx` (`123` LOC) + `TopTierItem.styles.ts` (`62` LOC): tarjeta plana `84px`, `ROW_STRIDE = 92`, nombre sin formateo de formas (`eternatus-eternamax` sale como `Eternatus-eternamax`), `TypeBadge variant="icon" size="sm"`.

### 2.2 Auditoría del Motor de Colores del Ciclo 22 y Jurisdicción Compartida
- `src/features/pokedex/services/pokemonPrimaryColors.ts` (`38,739 bytes` / `37.83 KB`, `1,347` IDs + `12` pares fallback) y `src/features/pokedex/services/pokemonCardPalette.ts` (`312` LOC) son **100% TypeScript puro (`0` RN/Expo)**.
- `src/shared/api/` (jurisdicción exclusiva de **`02-data`**, `0` RN/Expo, `0` imports de `@/features/*`) ya alberga el motor compartido `pokemonTypeChart.ts` (Ciclo 15) y `pokeApiHelpers.ts`, y `src/shared/types/` alberga `pokemon.types.ts`.
- **Conclusión:** Promover `pokemonPrimaryColors.ts` y `pokemonCardPalette.ts` a `src/shared/api/` (y sus tipos a `src/shared/types/pokemon.types.ts`) elimina toda duplicación, preserva el DAG 100% acíclico y respeta las fronteras exactas de `.agent/departments/02-data.md`.

### 2.3 Auditoría de `TypeBadge` y Llaves i18n Existentes
- `src/shared/components/TypeBadge.tsx` ya soporta `variant="pill"`, `size="xs"` (`paddingHorizontal: 6`, `paddingVertical: 2`, `iconSize: 12`, `typography.micro` `10px`) y `showIcon={true}` — encaja directo en la Zona 3 de `TopTierItem` sin modificar `TypeBadge.tsx`.
- `pokemonDetail.stats.{hp,attack,defense,specialAttack,specialDefense,speed}` ya existen en los **10 idiomas** y se reutilizan para los chips `#2–#7`. Solo faltan llaves para `rankingInfo` dinámico (`{{metric}}`), `Highest First` / `Lowest First`, chip `Total Stats` y micro-etiquetas cortas de la Zona 4 (`TOTAL`, `HP`, `ATK`, `DEF`, `SP. ATK`, `SP. DEF`, `SPEED`).

---

## 3. Decisiones de Arquitectura

### 3.1 Estructura de Datos Multi-Stat y Ordenamiento Determinista (`0` HTTP Extra, `0 KB` Estático Extra)

```mermaid
flowchart LR
    GQL["1 POST GraphQL v1beta2 (catalog-v2)<br/>pokemonstats(order_by:{stat_id:asc}){stat_id,base_stat}<br/>+ Fallback REST acotado (150)"] --> ADP["topTier.adapter.ts<br/>Mapea 6 stats + totalStats<br/>+ displayName = formatPokemonFormName(name)"]
    ADP --> HOOK["useTopTierPokemon<br/>selectedMetric (7) + sortOrder (desc/asc)<br/>useMemo sortTopTierPokemon (< 2 ms, 0 HTTP)"]
    SHARED["src/shared/api/ (02-data · 0 RN/Expo)<br/>pokemonPrimaryColors (37.83 KB, 1,347 IDs)<br/>+ resolveTopTierCardPalette (WCAG AA)"] --> HOOK2["useTopTierCardPalette(id, isDark)"]
    HOOK --> VIEW["TopTierView + TopTierMetricBar + TopTierItem 3D"]
    HOOK2 --> VIEW
```

1. **Mapeo de `stat_id` canónico de PokéAPI (`1..6`):** `1 → hp`, `2 → attack`, `3 → defense`, `4 → spAtk`, `5 → spDef`, `6 → speed`; `totalStats` se calcula sumando los 6 valores validados (`> 0`).
2. **Contratos de dominio (`src/features/top-tier/types/topTier.types.ts`):**
   ```typescript
   export type TopTierStatMetric =
     | 'total' | 'hp' | 'attack' | 'defense' | 'spAtk' | 'spDef' | 'speed';

   export interface TopTierBaseStats {
     readonly hp: number;
     readonly attack: number;
     readonly defense: number;
     readonly spAtk: number;
     readonly spDef: number;
     readonly speed: number;
   }

   export interface TopTierPokemon {
     id: number;
     name: string;
     displayName: string;
     imageUrl: string;
     types: PokemonTypeName[];
     totalStats: number;
     stats: TopTierBaseStats;
   }
   ```
3. **Desempate determinista en `sortTopTierPokemon(list, metric, sortOrder)`:**
   - Nivel 1: diferencia en `getTopTierStatValue(item, metric)` según `sortOrder` (`desc`: `b - a`; `asc`: `a - b`).
   - Nivel 2 (cuando hay empate y `metric !== 'total'`): **`totalStats` descendente** (`b.totalStats - a.totalStats`).
   - Nivel 3 (si persiste empate): **`id` ascendente** (`a.id - b.id`).
4. **Regla semántica de medallas `#1–#3`:**
   - En **`desc` (`Highest First`)**: `#1` muestra medalla **Oro con corona**, `#2` **Plata**, `#3` **Bronce** (`TopTierRankMedal`).
   - En **`asc` (`Lowest First`)**: `#1`, `#2`, `#3` muestran **rango numérico plano** (`#1`, `#2`, `#3`) sin medallas, preservando la semántica de podio exclusivamente para los valores más altos.

### 3.2 Compartición Sin Duplicación del Mapa `O(1)` y Motor WCAG Horizontal (`src/shared/api/`)
- **Promoción limpia:**
  - `src/shared/types/pokemon.types.ts`: aloja `PokemonColorPair`, `PokemonCardPalette` y `TopTierCardPalette = { startColor: string; endColor: string; rankTextColor: string; nameTextColor: string; statLabelColor: string; statValueColor: string; }`.
  - `src/shared/api/pokemonPrimaryColors.ts` y `src/shared/api/pokemonCardPalette.ts`: fuente única de verdad exportada en `src/shared/api/index.ts`. `src/features/pokedex/hooks/usePokemonCardPalette.ts` y `src/features/pokedex/services/index.ts` pasan a importar/re-exportar desde `@/shared/api` (eliminando copias en `pokedex/services/`).
- **Motor horizontal WCAG AA (`resolveTopTierCardPalette(colorsPair, isDark)` en `src/shared/api/pokemonCardPalette.ts`):**
  - En una tarjeta **horizontal**, el rango (`#4+`), el nombre (centro) y la estadística (derecha) recorren de izquierda a derecha toda la transición `startColor → midColor → endColor`. Para garantizar legibilidad uniforme **sin zonas muertas ni cambios bruscos de color de texto en una misma fila**:
    - **Modo Claro:** ordena `L(start) <= L(end)`, conserva el matiz de los 2 colores primarios reales del Pokémon proyectándolos a la banda luminosa armónica **`L ∈ [0.46, 0.90]`** con `ΔL >= 0.08` (`L(start) < L(end)`), y aplica texto oscuro (`#1F252E` para rango/nombre/valor y `#333C4A` para la micro-etiqueta). Como `L >= 0.46` en cada punto del gradiente, el contraste mínimo demostrado es **`≥ 5.4:1` (AA+/AAA)** en `startColor`, `midColor` y `endColor` — incluso en especies muy claras (Chansey, Blissey, Pikachu) o muy oscuras (Eternatus, Umbreon).
    - **Modo Oscuro:** ordena `L(start) <= L(end)`, atenúa ambos tonos a la banda profunda **`L ∈ [0.04, 0.15]`** con `ΔL >= 0.04` (`L(start) < L(end)`), evitando deslumbramiento sobre `#121417`, y aplica `#FFFFFF` para nombre/valor (`≥ 5.25:1`) y `#F1F5F9` para rango/micro-etiqueta (`≥ 4.77:1`), garantizando **WCAG AA (`≥ 4.5:1`) en el 100% de las 3 zonas**.

### 3.3 Formateador Puro de Nombres de Formas (`formatPokemonFormName` en `src/shared/api/pokeApiHelpers.ts`)
- Ejecutado **1 sola vez** al adaptar el catálogo en `topTier.adapter.ts` (`item.displayName`), evitando parsing en render:
  1. **Tabla de especies canónicas con guion o puntuación propia (`CANONICAL_HYPHENATED_SPECIES`):** `ho-oh` → `Ho-Oh`, `porygon-z` → `Porygon-Z`, `jangmo-o` → `Jangmo-o`, `hakamo-o` → `Hakamo-o`, `kommo-o` → `Kommo-o`, `type-null` → `Type: Null`, `mr-mime` → `Mr. Mime`, `mr-rime` → `Mr. Rime`, `mime-jr` → `Mime Jr.`, `tapu-koko`/`lele`/`bulu`/`fini` → `Tapu Koko`…, `wo-chien`/`chien-pao`/`ting-lu`/`chi-yu`, especies Paradox (`great-tusk`, `roaring-moon`, `iron-valiant`, etc.), `nidoran-f` (`Nidoran♀`), `nidoran-m` (`Nidoran♂`), `farfetchd` (`Farfetch'd`), `sirfetchd` (`Sirfetch'd`), `flabebe` (`Flabébé`).
  2. **Tabla de sufijos de forma conocidos (`KNOWN_FORM_SUFFIXES`, ordenados de mayor a menor longitud):** `-mega-x` → `Mega X`, `-mega-y` → `Mega Y`, `-mega` → `Mega`, `-eternamax` → `Eternamax`, `-gmax` → `Gigantamax`, `-primal` → `Primal`, `-origin` → `Origin`, `-alola` → `Alolan`, `-galar` → `Galarian`, `-hisui` → `Hisuian`, `-paldea` → `Paldean`, `-complete` → `Complete`, `-crowned` → `Crowned`, `-therian` → `Therian`, `-incarnate` → `Incarnate`, `-unbound` → `Unbound`, `-ultra` → `Ultra`, `-dusk` → `Dusk`, `-dawn` → `Dawn`, `-black` → `Black`, `-white` → `White`, `-rapid-strike` → `Rapid Strike`, `-single-strike` → `Single Strike`, `-ice` → `Ice Rider`, `-shadow` → `Shadow Rider`, `-bloodmoon` → `Bloodmoon`, `-terastal` → `Terastal`, `-stellar` → `Stellar`, etc.
  3. **Fallback determinista universal:** para cualquier otro slug con guiones no cubierto por excepciones, separa la especie base (respetando prefijos de `CANONICAL_HYPHENATED_SPECIES` como `mr-mime-galar` → `Mr. Mime (Galarian)`) y formatea el sufijo en Title Case entre paréntesis (`Base (Form)`), cubriendo el **100% de los `1,351` registros** sin dejar slugs crudos.

---

## 4. Contrato Visual Exacto (`360dp`, 3D Android Fabric + Claro y Oscuro)

### 4.1 Cabecera, Fila de Contexto y Selector de 7 Chips
- **Header:** `ScreenHeader` con `title={t('topTier.title')}` y botón `onBack`.
- **Fila de contexto (`paddingHorizontal: 20`, `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`, `gap: 8`):**
  - Izquierda (`flex: 1`): subtítulo dinámico `t('topTier.rankingInfo', { metric: activeMetricLabel, count: formattedCount })` (`typography.caption` / `body`, `colors.textMuted`, `numberOfLines={2}`).
  - Derecha (`flexShrink: 0`): **`TopTierSortButton`** rediseñado como píldora compacta (`borderRadius: radii.pill`, `paddingHorizontal: 10`, `paddingVertical: 6`, `backgroundColor: colors.topTierSort.bg`, `borderWidth: 1`, `borderColor: colors.topTierSort.border`, ícono `arrow-down` / `arrow-up` `14px` + texto `Highest First` / `Lowest First` en `colors.topTierSort.text`, `typography.micro`).
- **Selector de 7 métricas (`TopTierMetricBar`) — 1 Fila Horizontal Scrollable:**
  - Elegimos **1 fila horizontal scrollable** (`height: 36`, `paddingHorizontal: 20`, `gap: 8`, `showsHorizontalScrollIndicator={false}`) en lugar de 2 filas fijas para ganar **`+46dp` verticales** en `360dp` (una tarjeta extra visible) y evitar filas huérfanas con etiquetas largas en los 10 idiomas.
  - Chip activo: relleno `colors.accentPurple` (`#7C538C`), borde `colors.accentPurple`, texto `colors.textInverse`; chip `Total Stats` activo incluye ícono `star` (`12px`) a la izquierda.
  - Chips inactivos: `colors.surface`, `borderWidth: 1`, `borderColor: colors.border`, texto `colors.textSecondary`. Auto-scroll suave al chip activo + `triggerLightImpact()`.

### 4.2 Arquitectura 3D de 3 Capas y 4 Zonas de `TopTierItem`

```text
┌───────────────────────────────────────────────────────────┐ y = 0   ──┐ TOP_TIER_POP_OUT_HEADROOM = 12dp
│            [Cresta / Cabeza HD]                           │           │ (aire transparente dentro de la fila)
│ ┌───────────────────────────────────────────────────────┐ │ y = 12  ──┘ Cuerpo 82dp · borderRadius 20
│ │ [Medalla]  [ARTWORK HD]  Eternatus (Eternamax)  TOTAL │ │ zIndex 2 / elev 4 en artwork (72×78, top:0)
│ │  #1 / #4    (72×78)      [Poison] [Dragon]       1125 │ │ SIN caja/fondo/barra en Zona 4 (tabular-nums)
│ └───────────────────────────────────────────────────────┘ │ y = 94
└───────────────────────────────────────────────────────────┘ + marginBottom 10dp = TOP_TIER_ROW_STRIDE = 104dp
```

| Métrica | Valor exacto | Propósito |
|---|---|---|
| `TOP_TIER_POP_OUT_HEADROOM` | `12dp` | Aire transparente superior dentro de la fila para pop-out 3D sin colisión |
| `TOP_TIER_CARD_HEIGHT` | `82dp` | Cuerpo horizontal con `LinearGradient` (`start:(0,0)` → `end:(1,1)`) |
| `TOP_TIER_ITEM_HEIGHT` | `94dp` (`12 + 82`) | Altura total de celda |
| `TOP_TIER_ITEM_MARGIN_BOTTOM` | `10dp` | Separación limpia entre filas |
| **`TOP_TIER_ROW_STRIDE`** (`getItemLayout`) | **`104dp`** (`94 + 10`) | Medición determinista `O(1)` del `FlatList` (`removeClippedSubviews={false}`) |
| `borderRadius` del cuerpo | `20dp` (`radii.xl`) | Esquinas redondeadas suaves; sombra externa + recorte interno (`overflow: 'hidden'`) |
| Android Fabric Guard | Claro: `shadows.md` (`elev: 3`), artwork `elev: 4`; Oscuro: `elev: 0` + `borderWidth: 1` `cardBorder` | Cero solapamiento de sombra sobre artwork en Claro y cero artefactos de borde en Oscuro |
| Zona 1 — Rango / Medalla | `width: 38dp` | Medalla SVG `34×34` (`#1` Oro+corona, `#2` Plata, `#3` Bronce solo en `desc`) o `#rank` (`tabular-nums`, hasta 4 dígitos `#1351`) |
| Zona 2 — Artwork HD 3D | `72×78dp` (`position: 'absolute'`, `top: 0`, `left: 54`, `zIndex: 2`, `elevation: 4`) | `<Image>` `expo-image` (`memory-disk`, `recyclingKey`) rompiendo `12dp` el borde superior |
| Zona 3 — Identidad | `flex: 1`, `minWidth: 0` | `item.displayName` (`1` línea + ellipsis) + hasta 2 `<TypeBadge variant="pill" size="xs" showIcon />` |
| Zona 4 — Estadística | `minWidth: 54dp`, `alignItems: 'flex-end'` | **SIN caja, SIN fondo translúcido, SIN barra**: micro-etiqueta `10px` Bold mayúsculas arriba + valor `22px` ExtraBold `tabular-nums` abajo |

### 4.3 Nuevos Tokens en `src/shared/theme/colors.ts` (`0` Hex Hardcodeados en UI)
- `topTierMedals`: `{ gold, goldRim, silver, silverRim, bronze, bronzeRim, medalText }` (Light y Dark).
- `topTierSort`: `{ bg, border, text }` — Light: `rgba(124, 83, 140, 0.12)` / `rgba(124, 83, 140, 0.30)` / `#6B427B`; Dark: `rgba(192, 148, 212, 0.18)` / `rgba(192, 148, 212, 0.38)` / `#D4B3E8`.

---

## 5. Contrato i18n — `10` Llaves Nuevas + Actualización de `rankingInfo` (Paridad `668 / 668` × 10 Idiomas)

| Llave i18n | `en` | `es` | `pt` | `fr` | `de` | `it` | `ja` | `ko` | `zh-Hans` | `zh-Hant` |
|---|---|---|---|---|---|---|---|---|---|---|
| `topTier.rankingInfo` *(act.)* | `Ranking by {{metric}} ({{count}} Pokémon)` | `Ranking por {{metric}} ({{count}} Pokémon)` | `Ranking por {{metric}} ({{count}} Pokémon)` | `Classement par {{metric}} ({{count}} Pokémon)` | `Rangliste nach {{metric}} ({{count}} Pokémon)` | `Classifica per {{metric}} ({{count}} Pokémon)` | `{{metric}}ランキング（{{count}}匹）` | `{{metric}} 순위 ({{count}}마리)` | `按{{metric}}排名（{{count}}只）` | `按{{metric}}排名（{{count}}隻）` |
| `topTier.highestFirst` | `Highest First` | `Mayor a menor` | `Maior primeiro` | `Plus élevés` | `Höchste zuerst` | `Più alti prima` | `高い順` | `높은 순` | `从高到低` | `由高到低` |
| `topTier.lowestFirst` | `Lowest First` | `Menor a mayor` | `Menor primeiro` | `Plus bas` | `Niedrigste zuerst` | `Più bassi prima` | `低い順` | `낮은 순` | `从低到高` | `由低到高` |
| `topTier.metrics.total` | `Total Stats` | `Total` | `Total` | `Total` | `Gesamt` | `Totale` | `合計種族値` | `종족값 합계` | `种族值总和` | `種族值總和` |
| `topTier.shortLabels.total` | `TOTAL` | `TOTAL` | `TOTAL` | `TOTAL` | `GESAMT` | `TOTALE` | `合計` | `합계` | `总和` | `總和` |
| `topTier.shortLabels.hp` | `HP` | `PS` | `PS` | `PV` | `KP` | `PS` | `HP` | `HP` | `HP` | `HP` |
| `topTier.shortLabels.attack` | `ATK` | `ATQ` | `ATQ` | `ATQ` | `ANG` | `ATK` | `攻撃` | `공격` | `攻击` | `攻擊` |
| `topTier.shortLabels.defense` | `DEF` | `DEF` | `DEF` | `DÉF` | `VER` | `DEF` | `防御` | `방어` | `防御` | `防禦` |
| `topTier.shortLabels.spAtk` | `SP. ATK` | `AT. ESP` | `ATQ. ESP` | `ATQ. SP` | `SP.-ANG` | `AT. SP` | `特攻` | `특공` | `特攻` | `特攻` |
| `topTier.shortLabels.spDef` | `SP. DEF` | `DEF. ESP` | `DEF. ESP` | `DÉF. SP` | `SP.-VER` | `DF. SP` | `特防` | `특방` | `特防` | `特防` |
| `topTier.shortLabels.speed` | `SPEED` | `VEL` | `VEL` | `VIT` | `INIT` | `VEL` | `素早さ` | `스피드` | `速度` | `速度` |

*(Los chips `#2–#7` reutilizan directamente `pokemonDetail.stats.{hp,attack,defense,specialAttack,specialDefense,speed}`.)*

---

## 6. Tickets Atómicos y Orden de Ejecución (`B23-`)

```mermaid
flowchart LR
    DATA["B23-DATA-01 ✅<br/>(02-data)<br/>Promoción mapa+WCAG a shared/api<br/>+ formatPokemonFormName<br/>+ 6 stats GraphQL catalog-v2"] --> UI["B23-UI-01 ✅<br/>(03-ui)<br/>7 chips + Sort pill + Medallas SVG<br/>+ TopTierItem 3D gradiente"]
    PLAT["B23-PLAT-01 ✅<br/>(04-platform)<br/>10 llaves + rankingInfo<br/>× 10 idiomas (668)"] --> UI
    UI --> QA["B23-QA-01 ✅<br/>(05-qa)<br/>Gate QA + Certificación WCAG<br/>1,347 IDs + Emulador"]
```

### Ticket `B23-DATA-01` — Promoción Compartida de Paleta WCAG, Formateador de Formas y Multi-Stat `catalog-v2` (`02-data`)
- **Jurisdicción:** `src/shared/types/pokemon.types.ts`, `src/shared/types/index.ts`, `src/shared/api/pokemonPrimaryColors.ts`, `src/shared/api/pokemonCardPalette.ts`, `src/shared/api/pokeApiHelpers.ts`, `src/shared/api/index.ts`, `src/features/pokedex/types/pokedex.types.ts`, `src/features/pokedex/services/index.ts`, `src/features/pokedex/hooks/usePokemonCardPalette.ts` (eliminando copias duplicadas en `pokedex/services/`), y `src/features/top-tier/{types,services,hooks}/**`.
- **Requisitos técnicos:**
  1. Promover `PokemonColorPair`, `PokemonCardPalette` + añadir `TopTierCardPalette` a `src/shared/types/pokemon.types.ts`; promover `pokemonPrimaryColors.ts` y `pokemonCardPalette.ts` a `src/shared/api/` sin duplicación y manteniendo 100% compatible `usePokemonCardPalette` en `pokedex`.
  2. Implementar `resolveTopTierCardPalette(colorsPair, isDark)` en `src/shared/api/pokemonCardPalette.ts` garantizando `L(startColor) <= L(endColor)` y `getContrastRatio >= 4.5` frente a `startColor`, `midColor` y `endColor` en Claro y Oscuro.
  3. Implementar `formatPokemonFormName(slug)` en `src/shared/api/pokeApiHelpers.ts` (excepciones compuestas + tabla de formas + fallback `Base (Form)`).
  4. Ampliar `TOP_TIER_CATALOG_GRAPHQL_QUERY` (`pokemonstats(order_by: { stat_id: asc }) { stat_id base_stat }`), versionar la query key en `useTopTierPokemon` a `catalog-v2`, adaptar los 6 stats + `displayName` en `topTier.adapter.ts` (GraphQL y REST fallback), actualizar `sortTopTierPokemon(list, metric, sortOrder)` con desempate `metric → totalStats DESC → id ASC`, exponer `selectedMetric`, `setSelectedMetric` y `getTopTierStatValue`, y crear `useTopTierCardPalette(id, isDark)` en `src/features/top-tier/hooks/`.
- **Criterios de aceptación:** `0` RN/Expo en `02-data`, `0` imports de `@/features/*` en `src/shared/**`, `0` duplicación de `pokemonPrimaryColors.ts`, `0` HTTP adicionales, `0` dependencias nuevas, `0` `any`, barrels `.ts` puros y `100%` comentarios EN/ES.

### Ticket `B23-PLAT-01` — Llaves i18n Multi-Stat y Ordenamiento en los 10 Idiomas (`04-platform`)
- **Jurisdicción:** `src/shared/i18n/locales/*.json` (10 diccionarios).
- **Requisitos técnicos:** Actualizar `topTier.rankingInfo` (placeholders `{{metric}}` y `{{count}}`) y añadir las **10 llaves nuevas** de la Sección 5 con paridad **`668 / 668` × 10 idiomas**, `0` valores vacíos y placeholders idénticos.
- **Criterios de aceptación:** `npx tsc --noEmit` verde (`TranslationDictionary`), `0` dependencias nuevas y paridad `668/668 × 10`.

### Ticket `B23-UI-01` — Rediseño Multi-Stat y Tarjeta 3D de Top Tier (`03-ui`)
- **Jurisdicción:** `src/shared/theme/colors.ts`, `src/features/top-tier/components/**`, `src/features/top-tier/index.ts`.
- **Requisitos técnicos (`≤ 180 LOC` por archivo UI, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, `0` `any`, comentarios EN/ES):**
  1. Añadir `topTierMedals` y `topTierSort` a `ColorPalette` (`lightColors` y `darkColors`) en `src/shared/theme/colors.ts`.
  2. Crear `TopTierMetricBar.tsx` + `TopTierMetricBar.styles.ts` (7 chips en 1 fila horizontal scrollable, estrella `★` en `Total Stats` activo, auto-scroll al chip activo y `triggerLightImpact()`).
  3. Crear `TopTierRankMedal.tsx` (medallas vectoriales SVG ligeras `#1` Oro con corona, `#2` Plata, `#3` Bronce).
  4. Rediseñar `TopTierSortButton.tsx` como píldora compacta (`↓ Highest First` / `↑ Lowest First`) integrada en la fila del subtítulo.
  5. Rediseñar `TopTierItem.tsx` + `TopTierItem.styles.ts` según la Sección `4.2` (3 capas 3D Android Fabric safe, `POP_OUT_HEADROOM = 12`, `CARD_HEIGHT = 82`, `ROW_STRIDE = 104`, `LinearGradient` diagonal, 4 zonas: medalla solo en `desc` / `#rank`, artwork HD `72×78` sobresaliente, `displayName` + `TypeBadge variant="pill" size="xs" showIcon`, y columna derecha ultra-minimalista sin caja ni barra con `tabular-nums`).
  6. Actualizar `TopTierView.tsx` + `TopTierView.styles.ts` + `TopTierContainer.tsx`: subtítulo dinámico con conteo formateado, cambio de métrica/orden que ejecuta `scrollToOffset({ offset: 0, animated: false })` + `resetTabBar()`, `removeClippedSubviews={false}`, preservando tap → `/pokemon/[id]`, *long press* → `PokemonQuickPreviewModal`, pull-to-refresh y `useTabBarScroll`.
- **Criterios de aceptación:** `0` archivos UI > `180` LOC, `0` StyleSheets estáticos, `0` colores/textos hardcodeados, `0` deep imports entre features, `0` dependencias npm nuevas y `60 FPS` estables.

### Ticket `B23-QA-01` — Gate QA y Certificación Matemática Multi-Stat (`05-qa`)
- **Entregable:** `docs/audit/35_CYCLE23_TOP_TIER_REDESIGN_QA.md`.
- **Verificaciones automatizadas obligatorias:**
  1. `npx tsc --noEmit` (`0` errores) y `npx expo-doctor` (`18/18` checks).
  2. `0` dependencias npm nuevas, paridad **`668 / 668` × 10 idiomas**, barrels `.ts` puros, `0` deep imports, `0` duplicación de `pokemonPrimaryColors.ts`, `0` `@/features/*` en `src/shared/**`, `0` RN/Expo en `02-data`, `0` `any`, `0` StyleSheets estáticos, `0` archivos UI > `180` LOC, `100%` comentarios EN/ES.
  3. **Suites matemáticas offline (`0` HTTP):**
     - `resolveTopTierCardPalette` sobre los `1,347` IDs + fallback + monocromáticos × Claro y Oscuro: `L(start) <= L(end)` y `contrast >= 4.5` en `startColor`, `midColor` y `endColor` = **100% PASS**.
     - `formatPokemonFormName` sobre especies con guion (`ho-oh`, `porygon-z`, `mr-mime-galar`, `tapu-koko`) y formas (`eternatus-eternamax`, `mewtwo-mega-x`, `rayquaza-mega`, `zygarde-complete`, `kyogre-primal`, `groudon-primal`, `urshifu-rapid-strike-gmax`) = **100% PASS**.
     - `sortTopTierPokemon` en las 7 métricas × `desc`/`asc` verificando desempate `metric → totalStats DESC → id ASC` = **100% PASS**.
  4. No-regresión de `PokemonCard` 3D (Ciclo 22) tras promover el motor de colores a `src/shared/api/`.

---

## 7. Matriz de Validación Manual Obligatoria en Emulador (Android + iOS · Claro y Oscuro)

| # | Escenario a validar en emulador | Resultado esperado (PASS) |
|---|---|---|
| 1 | **Ranking multi-stat instantáneo (7 chips)** | Alternar entre `Total Stats` (con `★` activo), `HP` (`#1` Blissey / Eternamax), `Attack`, `Defense`, `Sp. Atk`, `Sp. Def` y `Speed` (`#1` Regieleki): reordenamiento instantáneo `< 5 ms` sin red, scroll al inicio, subtítulo y columna derecha actualizados (`TOTAL`, `HP`, `ATK`, `DEF`, `SP. ATK`, `SP. DEF`, `SPEED`). |
| 2 | **Píldora `Highest First` / `Lowest First` y medallas** | En `Highest First`: `#1` muestra Oro con corona, `#2` Plata, `#3` Bronce y `#4+` número plano. Al tocar la píldora hacia `Lowest First`: muestra `#1`, `#2`, `#3` numéricos planos (sin medallas) con los valores más bajos arriba y desempate estable. |
| 3 | **Tarjetas 3D, gradiente dual y contraste WCAG (Claro y Oscuro)** | En Claro y Oscuro: gradiente suave con los 2 colores reales del Pokémon (`oscuro → claro`), artwork HD sobresaliendo `12dp` sin recortes ni sombra encima en Android Claro, nombres de formas limpios (`Eternatus (Eternamax)`, `Mewtwo (Mega X)`), `TypeBadge` compactos con ícono, y columna derecha sin caja/barra 100% legible (incl. Blissey, Chansey, Pikachu, Umbreon). Sin artefactos Android Fabric en Oscuro. |
| 4 | **Interacciones, `FloatingTabBar`, i18n y no-regresión Ciclo 22** | Tap abre `/pokemon/[id]`, *long press* abre `PokemonQuickPreviewModal`, pull-to-refresh recarga limpio, `useTabBarScroll` oculta/muestra `FloatingTabBar`, última tarjeta accesible sobre la cápsula. Cambiar idioma (ej. EN / ES / JA) traduce subtítulo, píldora, chips y micro-etiquetas. `/pokedex` sigue mostrando `PokemonCard` 3D sin regresiones. |

---

## 8. Cierre Oficial del Ciclo 23

- **Dictamen Final (`2026-12-26`):** **ARCHIVADO (COMPLETADO)** — Todos los tickets del **Track 1** (`B23-DATA-01`, `B23-PLAT-01`, `B23-UI-01`, `B23-QA-01`) quedaron completados y aprobados sin hallazgos bloqueantes en [35_CYCLE23_TOP_TIER_REDESIGN_QA.md](../audit/35_CYCLE23_TOP_TIER_REDESIGN_QA.md) (`cd57a71`).
- **Release Tag:** Listo para etiquetado oficial **`blueprint-23-complete`**.
