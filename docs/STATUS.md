# Dexter — Estado del Proyecto y Handoff

- **Última actualización:** 2026-12-18
- **Ciclo actual:** 🚀 **Ciclo 6 EN CURSO** (`docs/architecture/06_BLUEPRINT.md` — Track 1: Quick Preview Card por Long Press con Sprite Clásico y Cry)
- **Ciclos anteriores:** ✅ **Ciclo 1** (`01`) · ✅ **Ciclo 2** (`02`) · ✅ **Ciclo 3** (`03`) · ✅ **Ciclo 4** (`04`) · ✅ **Ciclo 5** (`05`) — *Todos ARCHIVADOS*
- **Rama principal:** `main` (sincronizada con los 5 worktrees en `../Dexter-agents/`)
- **Salud base certificada:** 🟢 `npx tsc --noEmit`: 0 errores | `npx expo-doctor`: 18/18 checks | 181/181 llaves EN/ES | 35/35 barrels `.ts` puros

---

## 1. Ciclo 6 — En Curso (`docs/architecture/06_BLUEPRINT.md`)

### Planificación y Gobierno (`01-architect`)
- [x] Auditoría de `pokemon-detail`, tarjetas de Pokédex/Favoritos/Top Tier y soporte de audio en Expo SDK 54 (`expo-audio` + `expo-haptics`), y creación del Blueprint del Ciclo 6 (`docs/architecture/06_BLUEPRINT.md`) con prefijos únicos `B6-`.
- [ ] **`01-architect` (`B6-ARCH-01`):** Registrar `src/shared/platform/**` en la jurisdicción de `.agent/departments/04-platform.md` y en el checklist de `.agent/departments/05-qa.md`.

### ⏭️ Track 1 — Quick Preview Card (Long Press + Sprite Clásico + Cry)
1. **Ejecutar prerrequisito `01-architect` (`B6-ARCH-01`) y sincronizar.**
2. **Lanzar en paralelo `04-platform` (`B6-PLAT-01`) y `02-data` (`B6-DATA-01`):**
   - [ ] **`04-platform` (`B6-PLAT-01`):** Instalar `expo-audio` y `expo-haptics` (SDK 54, sin `expo-av`), crear `src/shared/platform/{audioPlayer.ts, haptics.ts, index.ts}` con auto-play, cleanup limpio y defensa `.ogg` en iOS, y añadir 6 llaves `quickPreview.*` en `en.json`/`es.json` (**187/187 llaves**).
   - [ ] **`02-data` (`B6-DATA-01`):** Ampliar `PokemonDetailDto`/`PokemonDetail` con `classicSpriteUrl` (resolución cronológica `generation-i` → `generation-vii` → `front_default` → `official-artwork`) y `cryUrl` (`cries.legacy ?? cries.latest`), y elevar `queryKey` a `'detail-v2'` compartida con la pantalla de detalle (`0` imports RN/Expo).
3. **Sincronizar `dept/platform` y `dept/data` → `main` → todos los worktrees.**
4. **Lanzar `03-ui` (`B6-UI-01`, `B6-UI-02`):**
   - [ ] **`03-ui` (`B6-UI-01`):** Construir `PokemonQuickPreviewModal.tsx` (público en `@/features/pokemon-detail`) y `PokemonQuickPreviewCard.tsx` + `.styles.ts` (privados, ≤ 180 LOC) con sprite clásico, `#ID`, `TypeBadge`, descripción localizada, peso/altura, botón cry y CTA *"Ver detalle completo"*.
   - [ ] **`03-ui` (`B6-UI-02`):** Conectar `onLongPress` + `triggerMediumImpact()` + `PokemonQuickPreviewModal` en **Pokédex** (`PokemonCard`), **Favoritos** (`FavoritePokemonCard`, solo en `cardBody`) y **Top Tier** (`TopTierItem`, manteniendo `TOP_TIER_ROW_STRIDE = 92`).
5. **Sincronizar y ejecutar Gate QA de cierre:**
   - [ ] **`05-qa` (`B6-QA-01`):** Ejecutar `npx tsc --noEmit`, `npx expo-doctor`, suite en memoria de `resolveClassicSpriteUrl`/`resolvePokemonCryUrl` y matriz funcional en Android/iOS (`docs/audit/10_CYCLE6_QUICK_PREVIEW_QA.md`).

---

## 2. Historial Consolidado de Gates QA Aprobados

| Ciclo / Track | Resumen de Entregables | Reporte QA | Dictamen |
|---|---|---|---|
| **Ciclo 1 — Fase 0** | `DATA-01`, `DATA-02` (`5f491e2`), `UI-01`, `QA-BL-01/02`, `PLAT-01` (`src/shared/` + i18n) | `docs/audit/01_PHASE0_QA.md` | 🟢 APROBADO (`cca6b1c`) |
| **Ciclo 1 — Fase 1** | `DATA-03`, `DATA-04` (`5823ff9`), `UI-02`–`UI-04` (`92c0859`) (`pokedex` + `pokemon-detail`) | `docs/audit/02_PHASE1_QA.md` | 🟢 APROBADO (`7ce0b21`) |
| **Ciclo 1 — Fase 2** | `DATA-05`, `DATA-06` (`ad0e4eb`), `UI-05`, `UI-06` (`a32327d`, `cac05ca`) (`favorites`, `top-tier`, `news`, `home`, `legal`) | `docs/audit/03_PHASE2_QA.md` | 🟢 APROBADO (`9205e11`) |
| **Ciclo 1 — Fase 3 (Release Gate)** | `PLAT-02`–`PLAT-04` (`f3d904f`), `UI-07`, `UI-08` (`be4d3bc`), `DATA-07` (`d81d68b`) (rutas `app/`, i18n total y limpieza de 53 archivos legacy) | `docs/audit/04_PHASE3_FINAL_QA.md` | 🟢 **APROBADO — APTO PARA RELEASE** |
| **Ciclo 2 — Track 1** | `B2-DATA-01` (`9fd40bb`), `B2-PLAT-01` (`0afc95a`), `B2-UI-01/02` (`c89ca18`) (Search Overlay Modal + validación Android) | `docs/audit/05_CYCLE2_SEARCH_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 2 — Track 2** | `B2-UI-03/04` (`678e4f8`) (`EmptyState` inline + altura dinámica responsiva al teclado + confirmación visual Android) | `docs/audit/06_CYCLE2_OVERLAY_HEIGHT_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 3 — Track 1** | `B3-PLAT-01` (`5ae16fb`), `B3-DATA-01` (`bc9422d`), `B3-UI-01` (`824efe8`) (Noticias RSS y fechas dinámicas + validación Android ES/PT/FR) | `docs/audit/07_CYCLE3_LOCALIZED_NEWS_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 4 — Track 1** | `B4-PLAT-01` (`4fb7afd`), `B4-DATA-01` (`f3e8eab`), `B4-UI-01` (`287276f`) (Top Tier GraphQL `v1beta2` + fallback REST + `FlatList` `O(1)` + validación Android) | `docs/audit/08_CYCLE4_TOP_TIER_PERF_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |
| **Ciclo 5 — Track 1** | `B5-DATA-01` (`eda4699`), `B5-PLAT-01` (`dd3d7e6`), `B5-DATA-02` (`6e566e9`), `B5-UI-01` (`b44fe6e`), hotfix `4149ae5` (Favoritos v2 agrupados + borrado en card + validación Android) | `docs/audit/09_CYCLE5_FAVORITES_QA.md` | 🟢 **APROBADO Y VALIDADO EN ANDROID** |

### Estado Limpio de la Arquitectura Base
- **Blueprints archivados:** `01_BLUEPRINT.md` (Ciclo 1), `02_BLUEPRINT.md` (Ciclo 2), `03_BLUEPRINT.md` (Ciclo 3), `04_BLUEPRINT.md` (Ciclo 4) y `05_BLUEPRINT.md` (Ciclo 5).
- **Capas verificadas:** `src/shared/` (6 módulos: `api`, `components`, `i18n`, `store`, `theme`, `types`), `src/features/` (7 features: `favorites`, `home`, `legal`, `news`, `pokedex`, `pokemon-detail`, `top-tier`) y `app/` (`_layout.tsx` + 9 rutas wrapper ligeras).
- **Calidad certificada:** `0` errores TS, `18/18` checks en `expo-doctor`, `0` `any`, `0` colores hardcodeados, `0` deep imports, **35/35 barrels `.ts` puros**, `expo-image` exclusivo, **181/181 llaves EN/ES** y **100% comentarios EN/ES**.

---

## 3. Comandos rápidos para retomar

### Sincronizar un departamento hacia `main` y repartir a los 5 worktrees
```bash
cd ~/Projects/Dexter && \
git merge dept/<nombre> --no-edit && \
git push origin main && \
for dir in ../Dexter-agents/*; do git -C "$dir" merge main --no-edit; done
```
