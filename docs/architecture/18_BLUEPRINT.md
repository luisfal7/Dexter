# 18 — Blueprint del Ciclo 18: Juez de Estadísticas / Evaluador de IVs (Stats Judge) (`B18-`)

- **Estado:** EN PLANIFICACIÓN / LISTO PARA EJECUCIÓN — 2026-12-24 (Track 1 y Track 2)
- **Departamento:** 01 — Arquitectura y Gobierno (*Principal Architect*)
- **Documentos precedentes:** [01_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/01_BLUEPRINT.md) · [02_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/02_BLUEPRINT.md) · [03_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/03_BLUEPRINT.md) · [04_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/04_BLUEPRINT.md) · [05_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/05_BLUEPRINT.md) · [06_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/06_BLUEPRINT.md) · [07_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/07_BLUEPRINT.md) · [08_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/08_BLUEPRINT.md) · [09_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/09_BLUEPRINT.md) · [10_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/10_BLUEPRINT.md) · [11_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/11_BLUEPRINT.md) · [12_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/12_BLUEPRINT.md) · [13_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/13_BLUEPRINT.md) · [14_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/14_BLUEPRINT.md) · [15_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/15_BLUEPRINT.md) · [16_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/16_BLUEPRINT.md) · [17_BLUEPRINT.md](file:///Users/luisfalconi/Projects/Dexter-agents/01-architect/docs/architecture/17_BLUEPRINT.md) *(Todos ARCHIVADOS)*
- **Referencia oficial de dominio:** Bulbapedia — *Stats judge* (`https://bulbapedia.bulbagarden.net/wiki/Stats_judge`)
- **Marco normativo:** `AGENTS.md` y manuales `.agent/departments/01-architect.md` a `05-qa.md`
- **Convención de tickets del Ciclo 18:** Prefijo único **`B18-`** (`B18-DATA-XX`, `B18-PLAT-XX`, `B18-UI-XX`, `B18-QA-XX`)

---

## 1. Objetivo y Estrategia en 2 Tracks Ordenados

Incorporar en Dexter un nuevo feature independiente bajo arquitectura Feature-First —**`src/features/stats-judge/`** con ruta ligera **`app/stats-judge/index.tsx`** (llevando Dexter a **10 features**, **12 rutas wrapper** y **51/51 barrels `.ts` puros**)— que ofrezca un **Juez de Estadísticas / Evaluador de IVs** fiel a las mecánicas oficiales de Pokémon (Gen VII–IX con equivalencia clásica Gen III–VI / *Let's Go*), capaz de sintetizar en menos de 5 segundos qué tan óptimo es un Pokémon, distinguir combate vs crianza (*Entrenamiento Extremo*), reconocer perfiles competitivos reales (`6IV`, `5IV Físico`, `5IV Especial 0 Atk`, *Trick Room* `0 Spe`) y recomendar exactamente cuántas Chapas Plateadas o Dorada necesita, manteniendo **0 dependencias npm nuevas**, **0 llamadas de red en el Juez Rápido** y **paridad estricta en los 10 idiomas oficiales**.

### Justificación de Estructura en 2 Tracks (Máximo Valor Sin Sobreingeniería)
La auditoría confirmó que Dexter **no cuenta aún con catálogo de las 25 Naturalezas** (ni traducciones en los 10 idiomas) ni fórmulas inversas de estadísticas. Dividir el Ciclo 18 en **2 Tracks ordenados y entregables por separado** maximiza el valor inmediato y mantiene cada PR liviano, auditable y en verde:
1. **Track 1 (Core — P0, `0 ms`, `0` llamadas HTTP):** Entrega el feature completo `src/features/stats-judge/`, el acceso equilibrado desde Home + atajo contextual desde la pestaña *Stats* de `/pokemon/[id]`, la entrada en 1 toque por calificación oficial del Juez (más ajuste exacto `0–31`, estado *Hyper Trained* y presets), el **Veredicto sintetizado** (potencial global con rangos honestos, perfiles competitivos, combate vs crianza y guía de Chapas Plateadas/Dorada) y el **modal discreto de equivalencias clásicas (Gen III–VI y Let's Go)**, secuenciando `B18-PLAT-02` (`app/stats-judge/index.tsx` ≤ 20 LOC) justo después de `B18-UI-01` para `0` errores TS por rama.
2. **Track 2 (Complemento Deductivo — P1, reutilizando caché existente):** Añade un segundo modo conmutable (**"Desde Stats"**) dentro de `/stats-judge` para jugadores que aún no desbloquean la función Juez en su partida: selector de Pokémon reutilizando `usePokemonSearch` + stats base cacheadas (`detail-v7` / consulta mínima GraphQL), tabla estática local de las **25 Naturalezas** en los 10 idiomas, Nivel (`1–100`), EVs opcionales, motor inverso exacto en aritmética entera (incluyendo **Shedinja `#292`** con PS fijo en `1` y detección de combinaciones imposibles) que alimenta directamente el **mismo motor de veredicto del Track 1**.

### Índice de Tracks del Ciclo 18

| Track | Alcance | Prioridad | Tickets | Estado |
|---|---|:---:|---|:---:|
| **Track 1** | Acceso equilibrado en Home + atajo contextual en `/pokemon/[id]` (pestaña *Stats*) + ruta `/stats-judge` + motor puro de evaluación de IVs (`0–31`, `0–186`, rangos honestos, *Hyper Trained*, perfiles competitivos y Chapas) + presets 1 toque + guía clásica Gen III–VI / *Let's Go* (`0` HTTP, `0` deps nuevas) | **P0** | `B18-DATA-01`, `B18-PLAT-01`, `B18-UI-01`, `B18-PLAT-02`, `B18-QA-01` | ⏳ **PENDIENTE** |
| **Track 2** | Modo **"Desde Stats"** dentro de `/stats-judge`: tabla estática de las **25 Naturalezas** (10 idiomas) + selector de Pokémon reutilizando `@/features/pokedex` y caché `detail-v7` + deducción entera exacta de rangos IV (`0..31`) con soporte **Shedinja** y validación de imposibles conectada al veredicto del Track 1 | **P1** | `B18-DATA-02`, `B18-PLAT-03`, `B18-UI-02`, `B18-QA-02` | ⏳ **PENDIENTE** |

---

## 2. Auditoría Previa en Solo Lectura y Decisión de Ubicación UX

Se auditaron `HomeView.tsx` (`169` LOC), `HomeView.styles.ts` (`117` LOC), `HomeContainer.tsx` (`141` LOC), `PokemonStats.tsx` (`131` LOC), `PokemonDetailTabContent.tsx` (`150` LOC), `PokemonDetailView.tsx` (`166` LOC), `PokemonDetailContainer.tsx` (`134` LOC), `app/_layout.tsx`, `src/shared/theme/colors.ts`, `src/shared/i18n/locales/en.json` y `src/features/pokemon-detail/types/pokemonDetail.types.ts`:

1. **Decisión de ubicación UX — Combinación limpia (Home equilibrado + Atajo contextual en Ficha):**
   - **Por qué NO solo en la Ficha:** Un jugador que revisa su caja en Nintendo Switch o *Pokémon HOME* quiere abrir la app e ingresar 6 calificaciones del Juez en 3 segundos sin tener que buscar primero una especie concreta.
   - **Por qué NO romper la cuadrícula `3×2` del Home con una 7.ª tarjeta huérfana:** El Home actual tiene 6 `CategoryCard` simétricas (`Tipos` | `Generaciones`, `Favoritos` | `TOP Tier`, `Objetos` | `Comparar`). Añadir una 7.ª tarjeta media dejaría un hueco asimétrico.
   - **Solución óptima (Opción 3 — doble acceso sin sobrecarga):**
     1. **En Home (`HomeView.tsx`):** Añadir debajo de la cuadrícula `3×2` una **tarjeta de herramienta de ancho completo y perfil compacto** (`height: 54px`, color distintivo Verde Esmeralda `colors.categories.statsJudge` `#0EA5A4`, ícono `shield-checkmark`, título *"Juez de IVs"* + subtítulo breve en 1 línea y chevron derecho), visualmente equilibrada e intencional como franja de utilidad, con **`0` suscripciones a stores ni consultas** al arrancar. *(Para mantener `HomeView.tsx` cómodamente ≤ `175` LOC, el botón compacto de herramienta puede integrarse limpio con estilos en `HomeView.styles.ts`.)*
     2. **En la Ficha de Pokémon (`/pokemon/[id]` → pestaña `Stats`):** Añadir inmediatamente debajo de la fila `Total` en `PokemonStats.tsx` (`131` → `~146` LOC) un **botón contextual compacto** (*"Evaluar IVs con el Juez"*) que navega vía Expo Router a `/stats-judge?pokemonId={id}&pokemonName={localizedName}`.
        - **DAG 100% acíclico:** Ni `home` ni `pokemon-detail` importan absolutamente nada desde `@/features/stats-judge`; ambos navegan mediante ruta de Expo Router.
        - **Beneficio progresivo:** En Track 1 el encabezado muestra un chip contextual con el Pokémon elegido (ej. *Evaluando a Garchomp*); en Track 2, al cambiar al modo *"Desde Stats"*, ese Pokémon ya entra preseleccionado con sus Base Stats hidratadas en `0 ms` desde caché `detail-v7`.
2. **Ausencia de Naturalezas en el código actual:**
   - El rastreo global (`grep -i nature`) confirma **0** tablas o traducciones de Naturalezas hoy. Incluir las 25 Naturalezas en el Track 2 como constante pura estática (`0` llamadas HTTP) mantiene el Track 1 ultra liviano (`~52` llaves i18n) y aísla las 250 traducciones de naturalezas en el Track 2.
3. **Reutilización de etiquetas de estadísticas existentes (`0` duplicación):**
   - `pokemonDetail.stats.{hp, attack, defense, specialAttack, specialDefense, speed, total}` ya existe en los **10 diccionarios JSON** y se reutiliza íntegramente.

---

## 3. Especificación del Dominio Oficial y Motor de Síntesis (`statsJudge.engine.ts`)

### 3.1 Escala Oficial del Juez Moderno (Gen VII–IX) y Potencial Global (`0–186`)

| Calificación (`JudgeStatRating`) | EN / ES Oficial | Rango Natural (`IV`) | Combate (`combatMin..Max`) | Heredable en Crianza |
|---|---|---:|---:|:---:|
| `best` | Best / Inmejorable | `31` | `31..31` | ✅ Sí (`31`) |
| `hyperTrained` | Hyper Trained! / ¡Al máximo! | Original desconocido | `31..31` | ❌ No (no se hereda) |
| `fantastic` | Fantastic / Espectacular | `30` | `30..30` | — |
| `veryGood` | Very Good / Muy bueno | `26–29` | `26..29` | — |
| `prettyGood` | Pretty Good / Notable | `16–25` | `16..25` | — |
| `decent` | Decent / Decente | `1–15` | `1..15` | — |
| `noGood` | No Good / Cojea | `0` | `0..0` | ✅ Sí (`0` estratégico) |

- **Bandas de Potencial Global (suma de los 6 IVs, `0..186`):**
  - `amazing` (*Sobresaliente*): **`151–186`**
  - `great` (*Excelente*): **`121–150`**
  - `good` (*Bueno*): **`91–120`**
  - `ok` (*Normal*): **`0–90`**
- **Honestidad matemática ante rangos que cruzan bandas:**
  - El motor calcula `minTotal = Σ stat.combatMin` y `maxTotal = Σ stat.combatMax`, resolviendo `minTier = resolvePotentialTier(minTotal)` y `maxTier = resolvePotentialTier(maxTotal)`.
  - Si `minTier !== maxTier` (ej. `6 × Notable (16–25)` → `96–150 / 186`, `minTier: 'good'`, `maxTier: 'great'`), expone `isAmbiguousTier: true` y la UI muestra explícitamente el rango **`Bueno – Excelente`** y **`52%–81%`**, sin inventar precisión inexistente.

### 3.2 Motor de Diagnóstico de "Perfección Real" y Regla de Chapas Plateadas vs Dorada

Cada entrada de estadística (`JudgeStatInput`) acepta `{ mode: 'rating', rating: JudgeStatRating }` o `{ mode: 'exact', value: number /* 0..31 */ }`, normalizada a un `EvaluatedStatRange` unificado (`min`, `max`, `combatMin`, `combatMax`, `isMaxCombat`, `isMaxBreeding`, `isHyperTrained`, `isZero`, `isStrategicZero`).

1. **Detección de `0` estratégico (nunca marcado como "malo" sin contexto):**
   - `isStrategicZeroSpeed`: `speed` es exactamente `0` **y** al menos `3` de las otras 5 estadísticas tienen `combatMin >= 26`.
   - `isStrategicZeroAttack`: `attack` es exactamente `0` **y** `specialAttack.combatMin >= 26` (protege a atacantes especiales frente a *Juego Sucio* / daño de confusión).
2. **Clasificación determinista de perfiles competitivos (`JudgeCompetitiveProfile`):**
   - `perfect6Iv`: las 6 estadísticas en `31` efectivo (`6/6`). Distingue `hyperTrainedCount === 0` (perfecto para combate y crianza) frente a `hyperTrainedCount > 0` (listo para combate, con aviso de crianza).
   - `trickRoomOptimal`: `speed === 0` y todas las estadísticas relevantes (las 5 restantes, o las 4 físicas `{hp, atk, def, spd}`, o las 4 especiales `{hp, def, spa, spd}`) en `31` efectivo (con mención especial si además `attack === 0`).
   - `competitiveSpecial`: `{hp, def, spa, spd, spe}` en `31` efectivo y `attack < 31` (con insignia dorada extra si `attack === 0`).
   - `competitivePhysical`: `{hp, atk, def, spd, spe}` en `31` efectivo y `specialAttack < 31`.
   - `nearOptimal`: faltan `1–2` estadísticas relevantes para alcanzar uno de los perfiles anteriores.
   - `solidCandidate`: `maxTotal >= 121` o `perfectCombatCount >= 3`.
   - `needsTraining`: cualquier otro caso (incluyendo `6 × 0`).
3. **Recomendación accionable de Chapas (*Bottle Caps*):**
   - Calcula las estadísticas de combate que requieren Entrenamiento Extremo (`statsToTrain`), **excluyendo automáticamente** cualquier `0` estratégico (`0 Spe` o `0 Atk`) y cualquier estadística ofensiva inútil cuando el rol ya es claramente físico (`attack === 31` y `specialAttack < 31` con `≤ 2` stats restantes por subir).
   - Ordena `priorityStats` de mejora: `speed` (si no es `0` estratégico) → ofensiva principal (`attack` o `specialAttack`) → `hp` → `defense` → `specialDefense` → ofensiva secundaria.
   - **Regla anti-error de Chapa Dorada:**
     - `0` stats → `plan: 'none'` (ya listo para combate).
     - `1–3` stats → `plan: 'silver'` (`silverCapsNeeded: 1..3`).
     - `4–6` stats **sin `0` estratégico** → `plan: 'gold'` (recomienda `1` Chapa Dorada o `N` Plateadas).
     - `4–5` stats **con `0` estratégico activo (`0 Spe` o `0 Atk`)** → `plan: 'silverPreserveZero'` (**prohíbe recomendar Chapa Dorada** porque subiría el `0` a `31` arruinando el set, indicando explícitamente usar `N` Chapas Plateadas!).

### 3.3 Motor Deductivo Inverso en Aritmética Entera (Track 2 — `ivReverseCalculator.ts`)

Para el modo **"Desde Stats"** (Nivel `1–100`, Naturaleza entre las 25 oficiales, EVs `0–252` con suma `≤ 510`, y las 6 estadísticas visibles):
- **Aritmética entera exacta de cartucho (0 errores de punto flotante IEEE-754):**
  - `calculateHpStat(base, iv, ev, level, isShedinja)`: si `isShedinja` (`pokemonId === 292`), retorna `1`; si no, `Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10`.
  - `calculateOtherStat(base, iv, ev, level, natureMod)`: `pre = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5`; si `+10%` → `Math.floor((pre * 11) / 10)`; si `-10%` → `Math.floor((pre * 9) / 10)`; si neutral → `pre`.
- **Resolución exhaustiva `0..31` (`32 × 6 = 192` operaciones enteras, `< 0.05 ms`):**
  - Para cada stat se prueban los 32 enteros `iv ∈ [0..31]` y se recopilan todos los que producen exactamente el valor ingresado:
    - Si `validIvs.length === 0`: retorna `isImpossible: true` (ej. Shedinja con `HP !== 1`, o estadística fuera del rango posible para ese Nivel/Naturaleza/EV).
    - Si `isShedinja` y `HP === 1`: retorna `min: 0, max: 31, isShedinjaHp: true` con aviso informativo claro.
    - Si válido: pasa `[min, max]` directamente a `evaluateStatsJudge(...)` del Track 1 (`100%` reutilización del veredicto y guía de Chapas!).

---

## 4. Diseño UX Móvil (`360dp`), Tema Claro/Oscuro y Arquitectura de Archivos

### 4.1 Experiencia en Menos de 5 Segundos (`360dp`)

```text
┌──────────────────────────────────────────────────────────┐
│  ←   Juez de IVs                                     [?] │ ← [?] Abre Guía Clásica (Gen III-VI/LGPE)
├──────────────────────────────────────────────────────────┤
│  [6IV] [5IV Fís.] [5IV Esp. 0Atk] [Trick Room] [Reset]   │ ← Presets 1 toque (scroll horizontal)
├──────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────┐ │
│ │ ★ Potencial sobresaliente         155–155 / 186 (83%)│ │ ← Veredicto siempre visible / inmediato
│ │ [5IV Competitivo Especial · 0 Atk Óptimo]            │ │
│ │ Combate: 5/6 máx · Crianza: 5/6 heredables           │ │
│ │ ✓ Listo para combate — sin Chapas necesarias         │ │
│ └──────────────────────────────────────────────────────┘ │
│  PS       [Cojea][Dec.][Not.][M.B.][Esp.][★31][Ext] [31] │ ← 1 toque calificación o stepper exacto
│  Ataque   [★0]   [Dec.][Not.][M.B.][Esp.][31] [Ext] [ 0] │ ← 0 estratégico en Índigo (nunca rojo)
│  Defensa  ...                                            │
└──────────────────────────────────────────────────────────┘
```

- **Selector compacto por estadística (`JudgeStatInputRow`):** para evitar 7 chips apretados en `360dp`, cada fila muestra el nombre de la stat + insignia de valor actual (`Inmejorable · 31` o `0 · Estratégico`) + botón compacto de modo exacto (`#`) a la derecha, y debajo una **tira horizontal fluida de 7 píldoras cortas** (`0`, `1–15`, `16–25`, `26–29`, `30`, `31`, `Ext.`) con etiqueta localizada clara y área táctil cómoda (`height: 34` + `hitSlop: 4`). Al activar `#`, despliega un stepper `- / [0..31] / +` limpio para números exactos.
- **Guía Clásica discreta (`ClassicJudgeGuideModal`):** modal Android-safe (scrim `<Pressable>` hermano externo) accesible desde el botón `?` en la cabecera, con tabla compacta de frases de Gen III–VI y *Let's Go* traducidas a la escala actual (`0` ruido en la pantalla principal).
- **Árbol del feature (`src/features/stats-judge/`) y ruta:**

```text
app/stats-judge/index.tsx                                    # 04-platform (≤ 20 LOC · Track 1)
src/shared/theme/colors.ts                                   # 03-ui (+ categories.statsJudge, statsJudge.*)
src/features/stats-judge/
├── index.ts                                                 # 03-ui (barrel raíz .ts · Track 1)
├── types/
│   ├── statsJudge.types.ts                                  # 02-data (Track 1 + Track 2)
│   └── index.ts                                             # 02-data (barrel .ts)
├── services/
│   ├── statsJudge.engine.ts                                 # 02-data (Track 1 · motor 0 ms)
│   ├── statsJudge.presets.ts                                # 02-data (Track 1 · presets 1 toque)
│   ├── pokemonNatures.constants.ts                          # 02-data (Track 2 · 25 naturalezas estáticas)
│   ├── ivReverseCalculator.ts                               # 02-data (Track 2 · aritmética entera + Shedinja)
│   └── index.ts                                             # 02-data (barrel interno .ts)
├── hooks/
│   ├── useStatsJudge.ts                                     # 02-data (Track 1 · estado + memo veredicto)
│   ├── useIvReverseCalculator.ts                            # 02-data (Track 2 · caché detail-v7 + inverso)
│   └── index.ts                                             # 02-data (barrel .ts)
└── components/
    ├── StatsJudgeContainer.tsx                              # 03-ui (público · ≤ 130 LOC)
    ├── StatsJudgeView.tsx / .styles.ts                      # 03-ui (privados · ≤ 155 / ≤ 100 LOC)
    ├── JudgeVerdictCard.tsx / .styles.ts                    # 03-ui (privados · ≤ 155 / ≤ 115 LOC)
    ├── JudgeStatInputRow.tsx / .styles.ts                   # 03-ui (privados · ≤ 155 / ≤ 105 LOC)
    ├── JudgePresetsBar.tsx / .styles.ts                     # 03-ui (privados · ≤ 95 / ≤ 60 LOC)
    ├── ClassicJudgeGuideModal.tsx / .styles.ts              # 03-ui (privados · ≤ 145 / ≤ 95 LOC)
    ├── IvReverseCalculatorSection.tsx / .styles.ts          # 03-ui (privados · ≤ 165 / ≤ 110 LOC · Track 2)
    ├── NaturePickerModal.tsx / .styles.ts                   # 03-ui (privados · ≤ 140 / ≤ 90 LOC · Track 2)
    ├── JudgePokemonPickerModal.tsx / .styles.ts             # 03-ui (privados · ≤ 155 / ≤ 105 LOC · Track 2)
    └── index.ts                                             # 03-ui (barrel .ts · expone solo StatsJudgeContainer)
```

---

## 5. Tickets Atómicos Priorizados — Ciclo 18

### Orden de Ejecución y Dependencias

```mermaid
flowchart LR
    subgraph T1["Track 1 — Juez Rápido de IVs, Veredicto Inteligente, Guía Clásica y Accesos"]
        D1["B18-DATA-01<br/>(02-data — tipos + statsJudge.engine + presets + useStatsJudge)"]
        P1["B18-PLAT-01<br/>(04-platform — llaves Track 1 en 10 idiomas)"]
        U1["B18-UI-01<br/>(03-ui — tokens + Home card + Detalle CTA + UI Juez + barrel raíz)"]
        P2["B18-PLAT-02<br/>(04-platform — app/stats-judge/index.tsx <= 20 LOC)"]
        Q1["B18-QA-01<br/>(05-qa — Gate QA Track 1)"]
        D1 --> U1
        P1 --> U1
        U1 --> P2
        P2 --> Q1
    end

    subgraph T2["Track 2 — Modo Desde Stats Reales (25 Naturalezas + Inverso Entero + Shedinja)"]
        D2["B18-DATA-02<br/>(02-data — 25 naturalezas + ivReverseCalculator + useIvReverseCalculator)"]
        P3["B18-PLAT-03<br/>(04-platform — 25 naturalezas + llaves calculadora en 10 idiomas)"]
        U2["B18-UI-02<br/>(03-ui — switch de modo + IvReverseCalculatorSection + Nature/Pokemon pickers)"]
        Q2["B18-QA-02<br/>(05-qa — Gate QA Final Ciclo 18)"]
        D2 --> U2
        P3 --> U2
        U2 --> Q2
    end

    Q1 --> D2
    Q1 --> P3
```

---

## Track 1 — Juez Rápido de IVs (`0 ms`, `0` HTTP), Accesos Home/Detalle, Veredicto y Guía Clásica

### `B18-DATA-01` — [P0] Motor puro del Juez de IVs, perfiles competitivos, Chapas y hook `useStatsJudge`
- **Departamento dueño:** `02-data`
- **Dependencias:** Ninguna (paralelizable con `B18-PLAT-01`)
- **Archivos a crear:**
  - `src/features/stats-judge/types/{statsJudge.types.ts, index.ts}`
  - `src/features/stats-judge/services/{statsJudge.engine.ts, statsJudge.presets.ts, index.ts}`
  - `src/features/stats-judge/hooks/{useStatsJudge.ts, index.ts}`
- **Especificación técnica:**
  1. `JUDGE_RATING_RANGES`: mapeo oficial exacto (`best: 31..31`, `hyperTrained: 31..31` no heredable, `fantastic: 30..30`, `veryGood: 26..29`, `prettyGood: 16..25`, `decent: 1..15`, `noGood: 0..0`).
  2. `evaluateStatsJudge(inputs)`: función pura determinista que calcula por stat (`combatMin/Max`, `isMaxCombat`, `isMaxBreeding`, `isHyperTrained`, `isZero`, `isStrategicZero`) y a nivel global (`minTotal`, `maxTotal`, `minPercent`, `maxPercent`, `minTier`, `maxTier`, `isAmbiguousTier`, `perfectCombatCount`, `perfectBreedingCount`, `hyperTrainedCount`, `zeroCount`, `profile`, `hasOptimalZeroAttack`, `bottleCapPlan`, `silverCapsNeeded`, `priorityStatsToTrain`).
  3. `STATS_JUDGE_PRESETS`: `perfect6Iv`, `competitivePhysical`, `competitiveSpecialZeroAtk`, `trickRoom` y estado inicial por defecto (`6 × best` (`31`), de modo que la mayoría de jugadores que evalúan un Pokémon de incursión o crianza solo tengan que ajustar las 1–2 estadísticas imperfectas en 2 segundos, ahorrando toques; botón `reset` restablece a `6 × prettyGood` o `6 × best` según preset limpio).
  4. `useStatsJudge()`: hook fachada puro que gestiona los 6 `JudgeStatInput`, expone `setStatRating`, `setStatExactValue`, `toggleStatExactMode`, `applyPreset`, `resetInputs` y `verdict` memoizado (`0` HTTP, `0` imports RN/Expo).
- **Criterios de aceptación:**
  - Exactitud 100% frente a Bulbapedia (`0–90`, `91–120`, `121–150`, `151–186`; `0`, `1–15`, `16–25`, `26–29`, `30`, `31`, `Hyper Trained`).
  - Maneja honestamente rangos ambiguos entre dos bandas (`96–150` → `good`–`great`), `6×31`, `6×0`, `Hyper Trained` (combate vs crianza), `0` estratégico (`0 Atk` especial, `0 Spe` Trick Room) y nunca recomienda Chapa Dorada si destruiría un `0` estratégico.
  - `0` HTTP, `0` RN/Expo, `0` `any`, barrels `.ts` puros (sin crear `src/features/stats-judge/index.ts`), `npx tsc --noEmit` limpio y `100%` EN/ES.

---

### `B18-PLAT-01` — [P0] Diccionario Track 1 del Juez de IVs (Terminología Oficial) en los 10 Idiomas
- **Departamento dueño:** `04-platform`
- **Dependencias:** Ninguna (paralelizable con `B18-DATA-01`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Reutilizar `pokemonDetail.stats.*` y `common.*` sin duplicar.
  - Añadir con paridad estricta en los **10 diccionarios JSON** las llaves Track 1:
    - `screens.statsJudge`, `home.categories.statsJudge`, `home.statsJudgeSubtitle`, `pokemonDetail.stats.evaluateIvsCta`.
    - `statsJudge`: `title`, `subtitle`, `evaluatingPokemon` (`"Evaluating {{name}}"`), `exactModeToggle`, `classicGuideButton`, `ratings.{best, fantastic, veryGood, prettyGood, decent, noGood, hyperTrained}`, `tiers.{amazing, great, good, ok}`, `tierRange` (`"{{min}} – {{max}}"`), `presets.{perfect6, physical5, special5, trickRoom, reset}`, `verdict.{totalExact, totalRange, percentExact, percentRange, ambiguousNote, combatMaxCount, breedingMaxCount, hyperTrainedNote, strategicZeroBadge}`, `profiles.{perfect6Iv, perfect6IvBattleOnly, competitivePhysical, competitiveSpecial, competitiveSpecialZeroAtk, trickRoomOptimal, nearOptimal, solidCandidate, needsTraining}`, `bottleCaps.{none, silver, gold, silverPreserveZero, priorityLabel}`, `classicGuide.{title, subtitle, modernCol, gen3To6Col, letsGoCol, bestPhrase, zeroPhrase, amazingRange, greatRange, goodRange, okRange}`.
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON** (`0` vacías, placeholders idénticos, terminología oficial fiel en los 10 idiomas y etiquetas cortas para `360dp`), `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B18-UI-01` — [P0] Tokens `statsJudge`, Accesos Home/Detalle, UI del Juez Rápido, Guía Clásica y Barrel Raíz
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B18-DATA-01`, `B18-PLAT-01`
- **Archivos a crear/modificar:**
  - `src/shared/theme/colors.ts` *(añadir `categories.statsJudge` `#0EA5A4` y bloque `statsJudge.{best, hyperTrained, fantastic, veryGood, prettyGood, decent, noGood, strategicZero, verdictSurface}` con paridad claro/oscuro)*
  - `src/features/home/components/{HomeContainer.tsx, HomeView.tsx, HomeView.styles.ts}` *(añadir botón compacto de herramienta de ancho completo debajo de la cuadrícula `3×2`, `onOpenStatsJudge` → `router.push('/stats-judge')`, todos ≤ 180 LOC)*
  - `src/features/pokemon-detail/components/{PokemonDetailContainer.tsx, PokemonDetailView.tsx, PokemonDetailTabContent.tsx, PokemonStats.tsx}` *(añadir callback `onOpenStatsJudge` navegando a `/stats-judge?pokemonId=...&pokemonName=...` desde un botón compacto al pie de `PokemonStats`, todos ≤ 180 LOC y `0` imports de `stats-judge`)*
  - `src/features/stats-judge/components/`:
    - `JudgePresetsBar.tsx` + `.styles.ts` *(privados, ≤ 95 / ≤ 60 LOC)*
    - `JudgeVerdictCard.tsx` + `.styles.ts` *(privados, ≤ 155 / ≤ 115 LOC)*
    - `JudgeStatInputRow.tsx` + `.styles.ts` *(privados, ≤ 155 / ≤ 105 LOC — 7 chips horizontales por stat + stepper exacto `0–31` + feedback háptico ligero)*
    - `ClassicJudgeGuideModal.tsx` + `.styles.ts` *(privados, ≤ 145 / ≤ 95 LOC — scrim `<Pressable>` externo Android-safe)*
    - `StatsJudgeView.tsx` + `.styles.ts` *(privados, ≤ 155 / ≤ 100 LOC)*
    - `StatsJudgeContainer.tsx` *(público, ≤ 130 LOC — lee `pokemonId`/`pokemonName` opcionales de ruta)*
    - `index.ts` *(barrel `.ts` exponiendo solo `StatsJudgeContainer` y `StatsJudgeContainerProps`)*
  - `src/features/stats-judge/index.ts` *(barrel raíz `.ts` exponiendo solo `./components`, `./hooks`, `./types`)*
- **Criterios de aceptación:**
  - Todos los archivos UI creados/modificados **≤ 180 LOC**, `0` colores hardcodeados, `0` `any`, `0` textos JSX hardcodeados, `0` imports `../services` en `03-ui`, `0` imports de `@/features/stats-judge` desde `home/` o `pokemon-detail/`, **51/51 barrels `.ts` puros**, `npx tsc --noEmit` limpio y `100%` comentarios EN/ES.

---

### `B18-PLAT-02` — [P0] Ruta ligera `app/stats-judge/index.tsx`
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B18-UI-01`
- **Archivos a crear:**
  - `app/stats-judge/index.tsx` *(≤ 20 LOC — importa únicamente `StatsJudgeContainer` desde `@/features/stats-judge` y `useTranslation` desde `@/shared/i18n`, `Stack.Screen` con `title: t('screens.statsJudge'), headerShown: false`, sin `StyleSheet` ni lógica de negocio)*
- **Criterios de aceptación:**
  - Ruta ≤ 20 LOC, `0` *deep imports*, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y `100%` EN/ES.

---

### `B18-QA-01` — [P0] Gate QA del Track 1 — Precisión del Juez, Perfiles, Chapas, Multi-Idioma y Accesos
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B18-PLAT-02`
- **Entregable:** `docs/audit/27_CYCLE18_STATS_JUDGE_CORE_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (`0` errores), `npx expo-doctor --verbose` (`18/18`), `git diff` contra el cierre del Ciclo 17 (**0 dependencias npm nuevas**).
  2. Auditoría AST/estática global: **51/51 barrels `.ts` puros**, DAG `0` ciclos (`home/` y `pokemon-detail/` tienen `0` imports hacia `stats-judge/`), `app/stats-judge/index.tsx` ≤ 20 LOC, todos los UI ≤ 180 LOC, `0` `any`, `0` colores/textos JSX hardcodeados, `0` RN/Expo en `02-data`, `0` llamadas HTTP en Track 1 y `100%` EN/ES.
  3. Paridad estricta de los **10 diccionarios JSON** y **100% llaves nuevas consumidas** (`0` huérfanas, `0` duplicación de `pokemonDetail.stats.*`).
  4. **Suite Node offline de `statsJudge.engine.ts` (`0` HTTP):**
     - `6×31` (`186/186`, `100%`, `amazing`, `perfect6Iv`, `0` caps) y `6×0` (`0/186`, `0%`, `ok`, `needsTraining`, `gold` cap).
     - Rangos amplios cruzando bandas (`6×Pretty Good` → `96–150`, `good–great`, `isAmbiguousTier: true`; `6×Decent` → `6–90`, `ok`, `isAmbiguousTier: false`).
     - `Hyper Trained` (ej. `4×Best + 2×Hyper Trained` → combate `6/6` perfecto, crianza `4/6` heredables, `0` caps).
     - `5IV Especial 0 Atk` (`strategicZero: true` en Attack, `hasOptimalZeroAttack: true`, `0` caps) y `5IV Físico` (`0` caps).
     - `Trick Room 0 Spe` (`strategicZero: true` en Speed) + caso `0 Spe` con `4` stats imperfectas verificando que devuelve **`silverPreserveZero`** (jamás Chapa Dorada!).
     - Todos los presets y el modo exacto `0–31`.
  5. Matriz manual en emulador Android/iOS: Home `3×2` + franja compacta equilibrada, atajo desde pestaña *Stats* de `/pokemon/[id]`, respuesta en `< 5 s` en `360dp`, guía clásica modal, contraste claro/oscuro, 10 idiomas y cero regresiones.

---

## Track 2 — Modo Complementario "Desde Stats Reales" (25 Naturalezas + Inverso Entero + Shedinja)

### `B18-DATA-02` — [P1] 25 Naturalezas estáticas, calculadora inversa entera (`ivReverseCalculator.ts`) y `useIvReverseCalculator`
- **Departamento dueño:** `02-data`
- **Dependencias:** Cierre Track 1 (`B18-QA-01`; paralelizable con `B18-PLAT-03`)
- **Archivos a crear/modificar:**
  - `src/features/stats-judge/types/{statsJudge.types.ts, index.ts}` *(añadir `PokemonNatureId`, `PokemonNatureInfo`, `ReverseStatCalcInput`, `ReverseStatCalcResult`)*
  - `src/features/stats-judge/services/pokemonNatures.constants.ts` *(nuevo — las 25 Naturalezas oficiales con `increasedStat` / `decreasedStat` o `null` para las 5 neutrales, `0` HTTP)*
  - `src/features/stats-judge/services/ivReverseCalculator.ts` y `services/index.ts` *(nuevo — `calculateHpStat`, `calculateOtherStat` en aritmética entera exacta, `deduceIvRangesFromStats` con manejo explícito de Shedinja `#292`, detección de imposibles `validIvs.length === 0`, validación de suma EV ≤ 510 y conversión directa a `JudgeStatInput` para alimentar `evaluateStatsJudge`)*
  - `src/features/stats-judge/hooks/useIvReverseCalculator.ts` y `hooks/index.ts` *(nuevo — reutiliza caché `detail-v7` vía `queryClient.getQueryData` o consulta mínima de Base Stats sin crear endpoints nuevos; conserva entrada intacta ante cambio de idioma)*
- **Criterios de aceptación:**
  - Precisión 100% en aritmética entera (nivel `1`, `50`, `100`, naturalezas `+10%`/`-10%`/neutrales, EVs `0` y `252`), Shedinja `#292` (`HP === 1` válido `0..31`; `HP !== 1` imposible), combinaciones imposibles detectadas sin crashes, `0` RN/Expo, `0` `any`, `npx tsc --noEmit` limpio y `100%` EN/ES.

---

### `B18-PLAT-03` — [P1] 25 Naturalezas y Llaves de Calculadora Inversa en los 10 Idiomas Oficiales
- **Departamento dueño:** `04-platform`
- **Dependencias:** `B18-PLAT-01` (paralelizable con `B18-DATA-02`)
- **Archivos a modificar:**
  - `src/shared/i18n/locales/{en,es,pt,fr,de,it,ja,ko,zh-Hans,zh-Hant}.json` *(10 archivos)*
- **Especificación técnica:**
  - Añadir bajo `statsJudge`:
    - `natures.*` (las **25 Naturalezas oficiales** fieles en los 10 idiomas).
    - `calculator.*`: `modeQuick`, `modeFromStats`, `selectPokemon`, `changePokemon`, `levelLabel`, `natureLabel`, `natureNeutral`, `evsToggle`, `evsHint`, `evsLimitError`, `statPlaceholder`, `impossibleStat`, `impossibleBanner`, `shedinjaHpNotice`, `deducedRange` (`"IV {{min}}–{{max}}"`), `deducedExact` (`"IV {{value}}"`), `loadBaseStatsError`.
- **Criterios de aceptación:**
  - Paridad estricta 100% en los **10 diccionarios JSON**, `0` vacías, placeholders idénticos, `npx tsc --noEmit` limpio, `npx expo-doctor` 18/18 y **0 dependencias npm nuevas**.

---

### `B18-UI-02` — [P1] Switch de Modo, `IvReverseCalculatorSection`, `NaturePickerModal` y `JudgePokemonPickerModal`
- **Departamento dueño:** `03-ui`
- **Dependencias:** `B18-DATA-02`, `B18-PLAT-03`, `B18-UI-01`
- **Archivos a crear/modificar:**
  - `src/features/stats-judge/components/NaturePickerModal.tsx` y `.styles.ts` *(privados, ≤ 140 / ≤ 90 LOC — selector filtrable de 25 naturalezas mostrando `+Stat / -Stat` o Neutral, scrim `<Pressable>` Android-safe)*
  - `src/features/stats-judge/components/JudgePokemonPickerModal.tsx` y `.styles.ts` *(privados, ≤ 155 / ≤ 105 LOC — reutiliza públicamente `usePokemonSearch` desde `@/features/pokedex`)*
  - `src/features/stats-judge/components/IvReverseCalculatorSection.tsx` y `.styles.ts` *(privados, ≤ 165 / ≤ 110 LOC — selección de Pokémon pre-hidratada si vino de `/pokemon/[id]`, Nivel `1–100`, Naturaleza, 6 inputs numéricos con rango IV deducido inline y avisos de Shedinja/imposible)*
  - `src/features/stats-judge/components/{StatsJudgeContainer.tsx, StatsJudgeView.tsx}` *(añadir switch segmentado `Juez Rápido | Desde Stats` conectando el veredicto en vivo en ambos modos, ambos ≤ 165 LOC)*
- **Criterios de aceptación:**
  - Todos los archivos UI **≤ 180 LOC**, `0` `any`, `0` colores/textos JSX hardcodeados, `0` imports `../services`, `0` *deep imports*, **51/51 barrels `.ts` puros**, preservación de datos al cambiar idioma en caliente y `100%` comentarios EN/ES.

---

### `B18-QA-02` — [P1] Gate QA Final del Track 2 y Cierre del Ciclo 18
- **Departamento dueño:** `05-qa`
- **Dependencias:** `B18-UI-02`
- **Entregable:** `docs/audit/28_CYCLE18_STATS_JUDGE_CALC_QA.md`
- **Protocolo de verificación:**
  1. `npx tsc --noEmit` (`0` errores), `npx expo-doctor --verbose` (`18/18`), **0 dependencias npm nuevas** acumuladas en ambos Tracks.
  2. Auditoría AST/estática global: **51/51 barrels `.ts` puros**, DAG `0` ciclos, todos los UI ≤ 180 LOC, `0` `any`, `0` colores/textos hardcodeados, `0` RN/Expo en `02-data` y `100%` EN/ES.
  3. Paridad estricta de los **10 diccionarios JSON** (incluidas las 25 naturalezas × 10 idiomas) y `0` huérfanas.
  4. **Suite Node offline de `ivReverseCalculator.ts`:**
     - Verificar casos canónicos exactos (ej. `#445` Garchomp Nv.50 Alegre `Jolly` con `31` IVs y `0`/`252` EVs → deducción exacta `31..31`; `#25` Pikachu Nv.5 con rangos amplios precisos; `#292` Shedinja `HP=1` → `0..31` válido y `HP=2` → imposible; combinación imposible con stat `999` a Nv.50 → `isImpossible: true`; suma EV `> 510` rechazada).
     - Integración de rangos deducidos con `evaluateStatsJudge` y veredicto honesto.
  5. Matriz manual en emulador Android/iOS: flujo completo desde `/pokemon/445` → pestaña *Stats* → *Evaluar IVs* → modo *Desde Stats* (Garchomp precargado en `0 ms`), cambio de idioma en caliente conservando valores, Shedinja `#292`, imposibles y cero regresiones en Ciclos 9–17.

---

## 6. Criterios de Cierre del Ciclo 18

El Ciclo 18 se considerará **COMPLETADO Y ARCHIVADO** cuando:
1. Track 1 (`B18-DATA-01`, `B18-PLAT-01`, `B18-UI-01`, `B18-PLAT-02`) haya aprobado `B18-QA-01` (`docs/audit/27_CYCLE18_STATS_JUDGE_CORE_QA.md`) con **51/51 barrels `.ts` puros**, `0` HTTP en modo rápido, paridad 100% en 10 idiomas y `0` dependencias npm nuevas.
2. Track 2 (`B18-DATA-02`, `B18-PLAT-03`, `B18-UI-02`) haya aprobado `B18-QA-02` (`docs/audit/28_CYCLE18_STATS_JUDGE_CALC_QA.md`) validando las 25 naturalezas, aritmética entera exacta, Shedinja y cero regresiones.
3. El usuario confirme la validación manual en emulador Android/iOS.
