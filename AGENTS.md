# AGENTS.md — Constitución de Ingeniería del Proyecto Dexter

## Introducción
Este documento es la **Constitución Global** del proyecto **Dexter**. Define las reglas técnicas innegociables, el stack tecnológico y la estructura departamental bajo la cual opera todo el equipo de agentes de IA. La oficina de gestión de agentes reside exclusivamente en `.agent/` y `docs/`, completamente aislada del código fuente de la aplicación (`src/`, `app/`) para no interferir con los builds de Expo. Todo agente debe leer este archivo antes de ejecutar cualquier tarea y limitarse estrictamente a la jurisdicción de su departamento.

---

## 1. Stack Tecnológico Oficial
- **Core:** Expo SDK 54 / React Native 0.81+ / Expo Router (`app/`) / TypeScript (`strict: true`).
- **Datos & Estado:** TanStack Query, PokéAPI, Zustand / Context API.
- **UI & Animaciones:** `StyleSheet`, `expo-image`, `@gorhom/bottom-sheet`, `react-native-reanimated`.
- **Localización:** `i18next` / `expo-localization`.

---

## 2. Reglas Transversales Obligatorias (Todos los Departamentos)

1. **Arquitectura "Feature-First":**
   Organiza el código por funcionalidad (`src/features/<nombre-feature>/`) en lugar de por tipo de archivo. Dentro de cada feature incluye sus propios componentes, hooks, servicios y tipos. Evita carpetas gigantes mezclando dominios.

2. **Barrel Exports (Clean Imports):**
   Usa archivos `index.ts` para exportar la API pública de cada módulo o carpeta (`import { PokemonCard } from '@/features/pokedex'`). Un feature expone solo lo necesario al resto de la app; prohibido importar rutas internas profundas desde afuera.

3. **Reglas Clean Code:**
   - **Nombres descriptivos:** Variables y funciones deben explicar exactamente qué hacen (`fetchPokemonDetail` vs `getData`).
   - **Funciones pequeñas:** Una función debe hacer una sola cosa.
   - **Evita números mágicos:** Usa constantes con nombres descriptivos.
   - **Comentarios útiles:** Comenta el "por qué", no el "qué".

4. **Principios SOLID:**
   - **S — Single Responsibility:** Un archivo o función debe tener una sola razón para cambiar.
   - **O — Open/Closed:** Abierto para extenderse, cerrado para modificarse.
   - **L — Liskov Substitution:** Los subtipos deben poder usarse igual que su padre sin romper nada.
   - **I — Interface Segregation:** Muchas interfaces pequeñas y específicas antes que una gigante.
   - **D — Dependency Inversion:** Depende de abstracciones, no de implementaciones concretas.

5. **Comentarios Bilingües (Obligatorio):**
   Todos los comentarios en el código deben escribirse en **Inglés y Español** para facilitar el mantenimiento:
   ```typescript
   // English: Maps raw PokeAPI payload into a clean domain model
   // Español: Transforma la respuesta cruda de PokeAPI en un modelo de dominio limpio
   const apiToPokemon = (data: RawPokemonDto): Pokemon => { ... }