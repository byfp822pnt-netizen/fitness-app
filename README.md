# Fitness App (PWA)

React + TypeScript + Vite. Datos en IndexedDB del dispositivo. Interfaz en español, kg.

    npm install && npm run dev     # desarrollo
    npm run build && npm test

## Estructura
- `src/model/types.ts`  modelo de datos (Exercise, Routine, RoutineDay, Session, SetEntry)
- `src/db/db.ts`        lectura y escritura en IndexedDB
- `src/lib/`            fechas locales ("YYYY-MM-DD"), ids
- `src/app/`, `src/features/routines`, `src/features/log`  base de la app
- `src/features/exercises`  guía de ejercicios
- `src/features/progress`   progreso

Rutas (HashRouter): `/` registro del día, `/dia/:date`, `/rutinas`, `/progreso`, `/ejercicios`, `/ejercicios/:id`.

## Publicar
`npm run build` genera `dist/`, que se puede servir desde cualquier hosting estático con HTTPS
(rutas relativas y HashRouter). Esta versión es de uso personal y carga las vistas previas de
MoveKit (ver `src/main.tsx`): publicarla solo detrás de un inicio de sesión privado.

## Créditos y licencias
Datos de ejercicios de [MoveKit](https://movekit.com)
([exercise-database](https://github.com/movekit-dev/exercise-database)), con licencia
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptados para esta app (selección de campos
y textos de apoyo en español).

Los videos y pósteres de MoveKit no están en este repositorio ni tienen licencia CC BY. La app los carga
desde el servidor de MoveKit, con marca de agua. Su
[aviso de licencia](https://github.com/movekit-dev/exercise-database/blob/main/NOTICE) los limita a
desarrollo y evaluación: no publiques la app con ellos en un sitio público.
