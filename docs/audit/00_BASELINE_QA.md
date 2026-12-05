# 00 — Evaluación QA de Línea Base (Baseline Audit)

| Campo | Valor |
|---|---|
| **Departamento** | 05 — QA & Release Lead (`05-qa`) |
| **Fecha de evaluación** | 2026-12-05 |
| **Proyecto / Versión** | `dexter` v`1.3.1` |
| **Stack verificado** | Expo SDK `54` (`54.0.33`) · React Native `0.81.5` · React `19.1.0` · TypeScript `5.9.3` (`strict: true`) |
| **Herramientas CLI** | Node `v22.23.5` · npm `10.9.9` · `expo-doctor` `v1.21.9` |
| **Alcance** | Evaluación estática de línea base en modo solo lectura sobre `src/` y `app/` (sin modificaciones de código fuente) |
| **Estado del Gate QA** | 🔴 **BLOQUEADO (2 hallazgos abiertos)** |

---

## Resumen Ejecutivo

Se ejecutó el protocolo de validación estática y de salud de entorno definido en `.agent/departments/05-qa.md` respetando la constitución global `AGENTS.md`:

| Validación | Comando | Resultado | Hallazgos |
|---|---|---|---|
| **TypeScript Estricto** | `npx tsc --noEmit` | ❌ Fallido (exit code `2`) | **1 error** (`TS2307` en `App.tsx:5`) |
| **Salud de Expo SDK 54** | `npx expo-doctor --verbose` | ❌ Fallido (exit code `1`) | **17/18 checks aprobados**, **1 check fallido** (5 paquetes Expo con desajuste *patch*) |

> [!NOTE]
> **Preparación de entorno en worktree:** Al iniciar la auditoría, el worktree `05-qa` no contenía el directorio `node_modules/`. Se ejecutó `npm ci` para restaurar las 745 dependencias exactas declaradas en `package-lock.json` sin alterar `package.json`, `package-lock.json`, `src/` ni `app/`.

---

## 1. Validación TypeScript Estricto (`npx tsc --noEmit`)

### Resultado
- **Estado:** ❌ Fallido (`Command exited with code 2`)
- **Total de errores:** `1` (requisito del Gate QA: `0 errores`)
- **Errores en `src/`:** `0`
- **Errores en `app/`:** `0`

### Salida literal del compilador
```text
App.tsx:5:26 - error TS2307: Cannot find module './src/navigation/AppNavigator' or its corresponding type declarations.

5 import AppNavigator from './src/navigation/AppNavigator';
                           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~


Found 1 error in App.tsx:5
```

### Detalle del error y diagnóstico

| Archivo | Línea:Columna | Código | Mensaje | Severidad |
|---|---|---|---|---|
| `App.tsx` | `5:26` | `TS2307` | `Cannot find module './src/navigation/AppNavigator' or its corresponding type declarations.` | 🔴 Bloqueante (Gate) |

- **Causa raíz:**
  1. El proyecto ya opera sobre **Expo Router** (`"main": "expo-router/entry"` en `package.json` y rutas bajo `app/`), por lo que `App.tsx` es un punto de entrada heredado (*legacy*) en desuso.
  2. El módulo `./src/navigation/AppNavigator` fue eliminado; actualmente `src/` solo contiene `api/`, `components/`, `features/`, `services/`, `store/`, `theme/` y `types/`.
  3. `tsconfig.json` incluye `"**/*.ts"` y `"**/*.tsx"`, por lo que el compilador evalúa `App.tsx` y falla el chequeo estricto.
- **Acción recomendada:** Eliminar el archivo huérfano `App.tsx` (o definir su disposición final con Arquitectura) para restablecer `0` errores en `npx tsc --noEmit`.
- **Departamento dueño sugerido:** **01 — Principal Architect** / **04 — Expo Platform Engineer**.

---

## 2. Salud de Dependencias y Entorno Expo SDK 54 (`npx expo-doctor`)

### Resultado
- **Estado:** ❌ Fallido (`Command exited with code 1`)
- **Resumen:** `17/18 checks passed. 1 checks failed.`

### Check fallido (1/18)

#### `✖ Check that packages match versions required by installed Expo SDK`

Se detectaron **5 paquetes desactualizados** con desajustes a nivel de versión *patch* respecto a las versiones recomendadas por Expo SDK 54:

| Paquete | Rango en `package.json` | Versión instalada (`package-lock.json`) | Versión esperada (Expo SDK 54) | Tipo de desajuste |
|---|---|---|---|---|
| `expo` | `~54.0.30` | `54.0.33` | `~54.0.37` | Patch |
| `expo-constants` | `~18.0.13` | `18.0.13` | `~18.0.14` | Patch |
| `expo-font` | `~14.0.11` | `14.0.11` | `~14.0.12` | Patch |
| `expo-linking` | `~8.0.11` | `8.0.11` | `~8.0.12` | Patch |
| `expo-router` | `~6.0.22` | `6.0.23` | `~6.0.24` | Patch |

**Changelogs de referencia reportados por `expo-doctor`:**
- `expo-constants`: https://github.com/expo/expo/blob/sdk-54/packages/expo-constants/CHANGELOG.md
- `expo-font`: https://github.com/expo/expo/blob/sdk-54/packages/expo-font/CHANGELOG.md
- `expo-linking`: https://github.com/expo/expo/blob/sdk-54/packages/expo-linking/CHANGELOG.md
- `expo-router`: https://github.com/expo/expo/blob/sdk-54/packages/expo-router/CHANGELOG.md

**Recomendación oficial de `expo-doctor`:**
- Ejecutar `npx expo install --check` para revisar y actualizar las 5 dependencias a sus versiones *patch* compatibles con Expo SDK 54.
- **Departamento dueño sugerido:** **04 — Expo Platform Engineer** (en coordinación con **01 — Principal Architect**).

### Checks aprobados (17/18)

| # | Verificación (`expo-doctor v1.21.9`) | Estado |
|---|---|---|
| 1 | Check for common project setup issues | ✅ Aprobado |
| 2 | Check that local environment files are not committed | ✅ Aprobado |
| 3 | Check package.json for common issues | ✅ Aprobado |
| 4 | Check Expo config for common issues | ✅ Aprobado |
| 5 | Check if the project meets version requirements for submission to app stores | ✅ Aprobado |
| 6 | Check for lock file | ✅ Aprobado |
| 7 | Check for issues with Metro config | ✅ Aprobado |
| 8 | Check dependencies for packages that should not be installed directly | ✅ Aprobado |
| 9 | Check for app config fields that may not be synced in a non-CNG project | ✅ Aprobado |
| 10 | Check npm/yarn versions | ✅ Aprobado |
| 11 | Check native tooling versions | ✅ Aprobado |
| 12 | Check that required peer dependencies are installed | ✅ Aprobado |
| 13 | Check that native modules do not use incompatible support packages | ✅ Aprobado |
| 14 | Check Expo config (`app.json` / `app.config.js`) schema | ✅ Aprobado |
| 15 | Check that no duplicate dependencies are installed | ✅ Aprobado |
| 16 | Check for legacy global CLI installed locally | ✅ Aprobado |
| 17 | Validate packages against React Native Directory package metadata | ✅ Aprobado |

---

## 3. Observaciones Informativas Adicionales (No bloqueantes en esta fase)

1. **Dependencias transitivas deprecadas en `npm ci`:**
   - `inflight@1.0.6` (fuga de memoria, sin soporte)
   - `rimraf@3.0.2` (versiones `< v4` sin soporte)
   - `glob@7.2.3` (vulnerabilidades publicadas en versiones `< v9`)
   - `xmldom@0.3.0` (deprecado por `CVE-2021-21366`, resuelto en `0.5.0`, proveniente de dependencias transitivas como `react-native-rss-parser`)
2. **Alineación con el Stack Oficial (`AGENTS.md`):**
   - `AGENTS.md` incluye `i18next` y `expo-localization` dentro del stack oficial; actualmente ninguno está instalado en `package.json` (pendiente para el trabajo de internacionalización del Departamento 04).
   - `package.json` define `"overrides": { "react": "19.1.0", "react-dom": "19.1.0" }`, sin conflictos ni duplicados detectados por `expo-doctor`.

---

## 4. Plan de Remediación para Cerrar la Línea Base

| ID | Hallazgo | Severidad | Departamento Responsable | Acción Requerida | Criterio de Cierre |
|---|---|---|---|---|---|
| `QA-BL-01` | Error `TS2307` en `App.tsx:5` por módulo inexistente `./src/navigation/AppNavigator` | 🔴 Alta (Gate) | `01-architect` / `04-platform` | Eliminar el archivo legacy `App.tsx` (proyecto migrado a `expo-router`) | `npx tsc --noEmit` finaliza con `0` errores |
| `QA-BL-02` | 5 paquetes Expo con desajuste *patch* respecto a SDK 54 (`expo`, `expo-constants`, `expo-font`, `expo-linking`, `expo-router`) | 🟠 Media (Gate) | `04-platform` | Ejecutar `npx expo install --check` y actualizar lockfile | `npx expo-doctor` aprueba `18/18` checks |

---

## 5. Declaración de Jurisdicción QA

- **Archivos de producción modificados (`src/`, `app/`):** Ninguno (`0` cambios).
- **Artefacto generado:** `docs/audit/00_BASELINE_QA.md` (dentro de la jurisdicción exclusiva del Departamento 05).
