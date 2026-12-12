# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-12
- **Ciclo actual:** 🚀 **Ciclo 3 EN CURSO** (`docs/architecture/03_BLUEPRINT.md` — Track 1: Noticias Pokémon dinámicas según idioma del dispositivo)
- **Ciclos anteriores:** ✅ **Ciclo 1** (`01_BLUEPRINT.md` — ARCHIVADO) · ✅ **Ciclo 2** (`02_BLUEPRINT.md` — ARCHIVADO)
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 175/175 llaves EN/ES | 33/33 barrels `.ts` puros

---

## 1. Ciclo 3 — En Curso (`docs/architecture/03_BLUEPRINT.md`)

### Planificación y Gobierno (`01-architect`)
- [x] Cierre formal del Ciclo 2 (`docs/architecture/02_BLUEPRINT.md` marcado como **COMPLETADO Y ARCHIVADO**).
- [x] Auditoría de la capa de noticias e internacionalización y creación del Blueprint del Ciclo 3 (`docs/architecture/03_BLUEPRINT.md`) con prefijos únicos `B3-`.

### ⏭️ Track 1 — Noticias Pokémon Dinámicas por Idioma del Dispositivo (Pendiente de Ejecución)
1. **Lanzar `04-platform` (`B3-PLAT-01`):**
   - [ ] **`04-platform` (`B3-PLAT-01`):** Crear `src/shared/i18n/deviceLocale.ts` (`DeviceLocale`, `getDeviceLocale`, `useDeviceLocale` reactivo a `AppState`, `formatLocalizedDate` con `Intl.DateTimeFormat`) y exponerlo vía `src/shared/i18n/index.ts`.
2. **Sincronizar `dept/platform` → `main` → todos los worktrees.**
3. **Lanzar `02-data` (`B3-DATA-01`):**
   - [ ] **`02-data` (`B3-DATA-01`):** Parametrizar Google News RSS (`buildGoogleNewsRssUrl`, mapa de regiones por defecto y query localizado para `ja`/`ko`/`zh`), implementar fallback en cascada (feed localizado → feed `en-US` → fallback offline), segmentar `queryKey` por `deviceLocale.cacheKey` y exponer `localeTag` en `usePokemonNews`.
4. **Sincronizar `dept/data` → `main` → todos los worktrees.**
5. **Lanzar `03-ui` (`B3-UI-01`):**
   - [ ] **`03-ui` (`B3-UI-01`):** Reemplazar `toDateString()` en `NewsCard.tsx` por `formatLocalizedDate(article.publishedAt, localeTag)` y propagar `localeTag` desde `NewsListContainer`, `NewsFeedView` y `PokemonNewsSheet`.
6. **Sincronizar y ejecutar Gate QA de cierre:**
   - [ ] **`05-qa` (`B3-QA-01`):** Ejecutar `npx tsc --noEmit`, `npx expo-doctor`, pruebas en memoria de URL/fallback/fechas y matriz funcional multilenguaje en Android/iOS (`docs/audit/07_CYCLE3_LOCALIZED_NEWS_QA.md`).

---

## 2. Ciclos Completados y Archivados

### Historial Consolidado de Gates QA Aprobados
| Ciclo / Track | Resumen de Entregables | Reporte QA | Dictamen |
|---|---|---|---|
| **Ciclo 1 — Fase 0** | `DATA-01`, `DATA-02` (`5f491e2`), `UI-01`, `QA-BL-01/02`, `PLAT-01` (`src/shared/` + i18n) | `docs/audit/01_PHASE0_QA.md` | 🟢 APROBADO (`cca6b1c`) |
| **Ciclo 1 — Fase 1** | `DATA-03`, `DATA-04` (`5823ff9`), `UI-02`–`UI-04` (`92c0859`) (`pokedex` + `pokemon-detail`) | `docs/audit/02_PHASE1_QA.md` | 🟢 APROBADO (`7ce0b21`) |
| **Ciclo 1 — Fase 2** | `DATA-05`, `DATA-06` (`ad0e4eb`), `UI-05`, `UI-06` (`a32327d`, `cac05ca`) (`favorites`, `top-tier`, `news`, `home`, `legal`) | `docs/audit/03_PHASE2_QA.md` | 🟢 APROBADO (`9205e11`) |
| **Ciclo 1 — Fase 3 (Release Gate)** | `PLAT-02`–`PLAT-04` (`f3d904f`), `UI-07`, `UI-08` (`be4d3bc`), `DATA-07` (`d81d68b`) (rutas `app/`, i18n total y limpieza de 53 archivos legacy) | `docs/audit/04_PHASE3_FINAL_QA.md` | 🟢 **APROBADO — APTO PARA RELEASE** |
| **Ciclo 2 — Track 1** | `B2-DATA-01` (`9fd40bb`), `B2-PLAT-01` (`0afc95a`), `B2-UI-01/02` (`c89ca18`) (Search Overlay Modal + validación Android) | `docs/audit/05_CYCLE2_SEARCH_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 2 — Track 2** | `B2-UI-03/04` (`678e4f8`) (`EmptyState` inline + altura dinámica responsiva al teclado + confirmación visual Android) | `docs/audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `docs/architecture/01_BLUEPRINT.md` (Ciclo 1) y `docs/architecture/02_BLUEPRINT.md` (Ciclo 2).
- **Capas verificadas:** `src/shared/` (6 módulos: `api`, `components`, `i18n`, `store`, `theme`, `types`), `src/features/` (7 features: `favorites`, `home`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 9 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` deep imports, **33/33 barrels `.ts` puros**, `expo-image` exclusivo, **175/175 llaves EN/ES** y **100% comentarios EN/ES**.

---

## 3. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
