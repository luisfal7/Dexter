# Reporte de Auditoría QA — Ciclo 19 Track 1 (Motor de Tema Claro/Oscuro, Zero-White-Flash y Migración Base) (`B19-QA-01`)

- **Fecha:** 2026-12-25
- **Departamento:** `05-qa` (QA & Release Lead)
- **Rama auditada:** `dept/qa` (alineada con `main` en `d32dab7`)
- **Ticket:** `B19-QA-01` — Gate QA del Track 1 del Ciclo 19 (`docs/architecture/19_BLUEPRINT.md`)
- **Línea base comparada:** `blueprint-18-complete` (`59dbd4b`)
- **Commits auditados del Ciclo 19 Track 1:**
  - `70dd7c3` — `docs(architect): create Cycle 19 Light and Dark Theme blueprint` (`01-architect`)
  - `270e8f3` — `feat(data): add 3-state theme types and persisted useThemeStore` (`02-data`)
  - `9e62c57` — `feat(platform): add Cycle 19 appearance and theme selector i18n keys across all 10 locales (B19-PLAT-01)` (`04-platform`)
  - `c4c17d5` — `feat(ui): add reactive theme engine, Home appearance modal, and Track 1 dark-mode migration (B19-UI-01)` (`03-ui`)
  - `d32dab7` — `feat(platform): enable automatic userInterfaceStyle and zero-white-flash reactive root theme sync (B19-PLAT-02)` (`04-platform`)
- **Dictamen Final:** 🟢 **APROBADO** (`0` hallazgos bloqueantes)

---

## 1. Resumen Ejecutivo

El Track 1 del Ciclo 19 introduce el motor completo de **Tema Claro y Tema Oscuro** de Dexter con modelo de 3 estados (**Sistema · Claro · Oscuro**), persistencia resiliente en `AsyncStorage` (`useThemeStore`), proveedor reactivo con caché `WeakMap` `O(1)` (`AppThemeProvider` / `useTheme` / `useThemedStyles`), pulido real de contraste y sombras oscuras (`darkColors` + `createShadows`), control de apariencia con modal de 3 opciones en la cabecera del Home (`ThemeSelectorModal`), sincronización nativa sin destello blanco en `app.json` y `app/_layout.tsx`, y migración reactiva al 100% de **`shared/components`**, **`home`**, **`news`**, **`pokedex`** y **`legal`**.

Todos los controles exigidos por `docs/architecture/19_BLUEPRINT.md` y `AGENTS.md` aprobaron sin hallazgos bloqueantes:
- **Salud CLI, config nativa y cero dependencias nuevas:** `npx tsc --noEmit` (`0` errores), `npx -y expo-doctor --verbose` (`18/18 checks passed`), `0` cambios en `package.json`/`package-lock.json` y únicamente `"userInterfaceStyle": "automatic"` en `app.json`.
- **Cobertura reactiva 100% en Track 1 y arquitectura intacta:** **`0`** `StyleSheet.create` estáticos con `colors`/`shadows` y **`0`** imports estáticos de `colors`/`shadows` en los 49 archivos UI de `shared/components`, `home`, `news`, `pokedex` y `legal`; `ThemeSelectorModal` privado; cerrojo monotónico en `app/_layout.tsx` (nunca desmonta `<Stack>`); **51/51 barrels `.ts` puros**; DAG `0` ciclos; máximo `167` LOC (≤ `180`).
- **Paridad estricta en 10 idiomas (`644/644`):** 10/10 diccionarios JSON idénticos, `0` vacías, placeholder `{{theme}}` exacto y **7/7** llaves `theme.*` consumidas literalmente (`0` huérfanas).
- **Suite offline del motor de tema y persistencia (`6/6 PASS`, `0` llamadas HTTP):** Resolución determinista de 3 estados, inmunidad de overrides manuales frente a cambios del SO, recuperación segura hacia `'system'` ante corrupción de `AsyncStorage`, caché `WeakMap` `O(1)` verificada con 0 recompilaciones al alternar, y tokens oscuros AA verificados.

---

## 2. Verificación CLI, Dependencias y `app.json`

| Control | Comando / Referencia | Resultado | Estado |
| :--- | :--- | :--- | :---: |
| Compilación TypeScript | `npx tsc --noEmit` | Exit `0` — `0` errores en todo el proyecto | ✅ |
| Salud Expo SDK 54 | `npx -y expo-doctor --verbose` (`v1.21.9`) | `18/18 checks passed. No issues detected!` | ✅ |
| Dependencias npm | `git diff blueprint-18-complete..HEAD --stat -- package.json package-lock.json` | Salida vacía — **0 dependencias nuevas** | ✅ |
| Cambio nativo en `app.json` | `git diff blueprint-18-complete..HEAD -- app.json` | Únicamente línea 8: `"userInterfaceStyle": "light"` → `"userInterfaceStyle": "automatic"` | ✅ |

---

## 3. Auditoría AST, Reactividad 100%, `app/_layout.tsx`, Privacidad y Límites LOC

Ejecutada sobre **302 archivos** (`103` `.tsx`) en `src/` y `app/`:

### 3.1 Controles Estáticos y Cobertura Reactiva del Track 1

| Regla auditada | Resultado | Estado |
| :--- | :--- | :---: |
| Imports estáticos de `colors`/`shadows` en `shared/components`, `home`, `news`, `pokedex`, `legal` | **`0`** ocurrencias (`100%` vía `useTheme`/`useThemedStyles`) | ✅ |
| `StyleSheet.create` estáticos de módulo con `colors`/`shadows` en el alcance Track 1 | **`0`** ocurrencias | ✅ |
| `<TextInput>` en el alcance Track 1 con `keyboardAppearance` y `selectionColor` | `100%` conformes (`0` faltantes) | ✅ |
| `RefreshControl` en `NewsFeedView.tsx:133` | Declara `progressBackgroundColor` y `tintColor` reactivos | ✅ |
| Sincronización nativa y Zero-White-Flash en `app/_layout.tsx` (`112` LOC) | `AppThemeProvider` + `NavigationThemeProvider` + cerrojo monotónico `hasBooted` (`isLanguageReady && isThemeReady`, jamás desmonta `<Stack>`) + `<StatusBar style={statusBarStyle} />` + `contentStyle` reactivo | ✅ |
| Privacidad de `ThemeSelectorModal` | `src/features/home/components/index.ts` expone únicamente `HomeContainer`; `ThemeSelectorModal` y sus estilos permanecen privados | ✅ |
| Barrels `.ts` puros en `src/` | **51/51** `index.ts` (`0` `index.tsx`) | ✅ |
| Grafo de dependencias entre features (DAG) | `0` ciclos en los 10 features | ✅ |
| Límite de líneas en los `49` archivos UI del Track 1 | Todos ≤ `180` LOC (`0` excesos; máximo: `167` LOC) | ✅ |
| Imports RN/Expo en `theme.types.ts` y `useThemeStore.ts` | `0` imports de `react-native`/`expo-*` (solo `@react-native-async-storage/async-storage` en store persistido) | ✅ |
| `any`, colores hardcodeados fuera de `colors.ts`, textos JSX (AST), deep imports | `0` / `0` / `0` / `0` en todo el repositorio | ✅ |
| Comentarios bilingües EN/ES en los archivos tocados del Track 1 | `100%` (`0` incidencias) | ✅ |

---

## 4. Paridad Multi-Idioma (`644/644`) y Consumo Literal de `theme.*`

| Idioma | Archivo | Llaves hoja | Faltantes / Vacías | Placeholders `{{theme}}` | Muestra (`selectorTitle` / `options.system` / `light` / `dark`) | Estado |
| :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| English | `en.json` | `644` | `0 / 0` | Base | `Appearance` · `Automatic (System)` · `Light` · `Dark` | ✅ |
| Español | `es.json` | `644` | `0 / 0` | Idéntico | `Apariencia` · `Automático (Sistema)` · `Claro` · `Oscuro` | ✅ |
| Português | `pt.json` | `644` | `0 / 0` | Idéntico | `Aparência` · `Automático (Sistema)` · `Claro` · `Escuro` | ✅ |
| Français | `fr.json` | `644` | `0 / 0` | Idéntico | `Apparence` · `Automatique (Système)` · `Clair` · `Sombre` | ✅ |
| Deutsch | `de.json` | `644` | `0 / 0` | Idéntico | `Darstellung` · `Automatisch (System)` · `Hell` · `Dunkel` | ✅ |
| Italiano | `it.json` | `644` | `0 / 0` | Idéntico | `Aspetto` · `Automatico (Sistema)` · `Chiaro` · `Scuro` | ✅ |
| 日本語 | `ja.json` | `644` | `0 / 0` | Idéntico | `外観` · `自動（システム設定）` · `ライト` · `ダーク` | ✅ |
| 한국어 | `ko.json` | `644` | `0 / 0` | Idéntico | `화면 테마` · `자동 (시스템)` · `라이트` · `다크` | ✅ |
| 简体中文 | `zh-Hans.json` | `644` | `0 / 0` | Idéntico | `外观` · `自动（跟随系统）` · `浅色` · `深色` | ✅ |
| 繁體中文 | `zh-Hant.json` | `644` | `0 / 0` | Idéntico | `外觀` · `自動（跟隨系統）` · `淺色` · `深色` | ✅ |

- **Consumo literal (`7/7`, `0` huérfanas):**
  - `theme.buttonLabel` → `HomeView.tsx:83`
  - `theme.selectorTitle` → `ThemeSelectorModal.tsx:80`
  - `theme.selectorSubtitle` → `ThemeSelectorModal.tsx:81`
  - `theme.systemDetected` → `ThemeSelectorModal.tsx:126`
  - `theme.options.{system, light, dark}` → `ThemeSelectorModal.tsx:23-25`

---

## 5. Suite Offline del Motor de Tema, Persistencia y Caché `WeakMap` (`6/6 PASS`, `0` HTTP)

Ejecutada sobre los módulos TypeScript reales (`theme.types.ts`, `useThemeStore.ts`, `ThemeProvider.tsx`, `colors.ts`, `shadows.ts`) con mock en memoria de `AsyncStorage` y espías estrictos en `fetch`/`http`/`https`:

| # | Escenario verificado | Validaciones clave | Resultado |
| :-: | :--- | :--- | :---: |
| 1 | Resolución determinista de 3 estados e inmunidad de overrides manuales | `system` sigue `'dark'`/`'light'` del SO (respaldo `'light'` ante `null`/`undefined`); `'light'` sobre SO `'dark'` retorna `'light'` y `'dark'` sobre SO `'light'` retorna `'dark'` (jamás sobrescritos); normalización tolera mayúsculas/espacios y cae en `'system'` ante desconocidos. | ✅ PASS |
| 2 | Migración segura ante corrupción (`migratePersistedTheme`) | `12` cargas vacías/nulas/corruptas (`null`, `undefined`, `''`, `'not-json'`, `123`, `[]`, `{}`, `{ preference: 'oled-black' }`, etc.) recuperan silenciosamente `{ preference: 'system' }` sin lanzar excepciones. | ✅ PASS |
| 3 | Persistencia `AsyncStorage` e hidratación resiliente (`useThemeStore`) | `THEME_STORE_VERSION = 1`, escribe en `'dexter-theme-storage'` excluyendo `hasHydrated` (`partialize`); rehidrata `'light'` válido, migra payload corrupto v0 a `'system'` y sobrevive JSON inparseable (`'{corrupt-json'`) marcando siempre `hasHydrated = true`. | ✅ PASS |
| 4 | Caché `WeakMap` `O(1)` (`useThemedStyles`) | `50` invocaciones en claro ejecutan la fábrica `1` sola vez devolviendo la misma referencia `Object.is`; `50` en oscuro añaden `1` compilación con borde oscuro; volver a claro ejecuta **`0` recompilaciones** devolviendo el objeto exacto cacheado; fábricas distintas no colisionan. | ✅ PASS |
| 5 | Pulido de contraste oscuro y sombras (`colors.ts` + `shadows.ts`) | `darkColors.textSubtle === '#8E98A4'` (`4.7:1` AA), `darkColors.heroBackground === '#B83B45'`, `darkColors.spriteBackdrop === 'rgba(255, 255, 255, 0.06)'`, `darkColors.cardBorder === '#2E343D'`, y `createShadows(darkColors, true).md` añade borde hairline `1px`. | ✅ PASS |
| 6 | Cero tráfico de red | `networkCalls === 0` en toda la suite. | ✅ PASS |

---

## 6. Matriz de Validación Manual del Track 1 en Emulador (Android / iOS)

*(Guía rápida antes de habilitar el Track 2 `B19-UI-02` para los 6 features restantes)*

| # | Escenario | Pasos a ejecutar | Resultado esperado |
| :-: | :--- | :--- | :--- |
| **1** | **Modo Sistema en vivo vs Override manual** | Con Dexter en **Automático (Sistema)**, alternar el Modo Oscuro desde los Ajustes Rápidos de Android/iOS. Luego elegir **Oscuro** (o **Claro**) manualmente y volver a cambiar el tema del SO. | En `Sistema`, Dexter cambia al instante sin recargar; en modo manual (`Claro`/`Oscuro`), el cambio del SO **no** sobrescribe la selección del usuario. |
| **2** | **Control de apariencia en Home (`360dp`)** | Observar la cabecera del Home en pantalla estrecha (`[🌗] [🌐 AUTO]`), tocar el botón de tema y probar las 3 opciones en `ThemeSelectorModal`. | Botones equilibrados sin truncar `"Pokédex"`, ícono dinámico (`contrast`/`sunny`/`moon`), subtítulo `"Detectado: Oscuro/Claro"` fiel al SO, cierre por scrim Android-safe y feedback háptico ligero. |
| **3** | **Arranque en frío en Oscuro (Zero White Flash)** | Dejar Dexter en **Oscuro**, cerrar completamente la app y volver a abrirla. | Arranque directo sobre fondo `#121417` sin destello blanco, preferencia recordada y barra de estado legible (`light`). |
| **4** | **Contraste visual en los 4 features del Track 1** | Recorrer en **Oscuro** y **Claro**: **Home** (`heroBackground` + `PokemonNewsSheet`), **Noticias** (`/news` con chips y pull-to-refresh), **Buscador desplegable** (teclado oscuro + filas), **Pokédex** (`Tipos`, `Generaciones`, tarjetas con `spriteBackdrop`) y **Política de Privacidad**. | Superficies claramente separadas con `cardBorder`, sprites oscuros legibles, `BottomSheet` y `RefreshControl` oscuros y `0` pérdida de estado al cambiar de tema en vivo. |

---

## 7. Dictamen por Departamento (Track 1)

| Departamento | Tickets | Evaluación | Dictamen |
| :--- | :--- | :--- | :---: |
| `02-data` | `B19-DATA-01` | `theme.types.ts` y `useThemeStore.ts` deterministas, persistentes, inmunes a corrupción y con `0` RN/Expo. | 🟢 APROBADO |
| `04-platform` | `B19-PLAT-01`, `B19-PLAT-02` | Paridad `644/644` en 10 idiomas (`7/7` consumidas), `app.json` en `"automatic"` y `app/_layout.tsx` con `NavigationThemeProvider`, `StatusBar` dinámico y cerrojo monotónico Zero-White-Flash. | 🟢 APROBADO |
| `03-ui` | `B19-UI-01` | `AppThemeProvider` + `WeakMap` `O(1)`, pulido `darkColors`/`createShadows`, `ThemeSelectorModal` privado y `0` StyleSheets estáticos en `shared/components`, `home`, `news`, `pokedex` y `legal` (todos ≤ `167` LOC). | 🟢 APROBADO |
| **Gate Track 1** | **`B19-QA-01`** | **0 errores TS, 18/18 Expo Doctor, 0 deps nuevas, 51/51 barrels `.ts`, 644/644 i18n, 6/6 suite offline.** | **🟢 APROBADO** |

---

## 8. Declaración de Jurisdicción QA

En estricto cumplimiento de `.agent/departments/05-qa.md` y `AGENTS.md`, esta auditoría se ejecutó en modo de solo lectura sobre `app/`, `src/`, `package.json` y `app.json`. El único archivo creado en el repositorio es este reporte en `docs/audit/30_CYCLE19_THEME_CORE_QA.md`.
