# Catálogo y guía visual de ejercicios

## Integración

La app importa solo desde `index.tsx`: `useExercise`, `ExercisePicker`,
`ExercisesPage` (`/ejercicios`) y `ExerciseDetailPage` (`/ejercicios/:id`).

- `ExercisePicker` va dentro del diálogo de la app. `onSelect` entrega el `id`.
  `selectedIds` es opcional y marca los ya añadidos.
- PWA: `data/catalog.json` sale en un fragmento `.js` aparte (unos 545 kB, 98 kB
  con gzip); debe entrar en el precaché para funcionar sin conexión. Los videos
  no están disponibles sin conexión.

## Biblioteca de fuerza

La lista y el selector ocultan los ejercicios retirados según `strength.ts`
(categorías completas, equipo y ejercicios sueltos). Los 850 siguen en
`data/catalog.json`, así que las rutinas y registros que usen uno retirado no
cambian. Para recuperar alguno se edita `strength.ts`.

Los nombres se muestran en inglés; la búsqueda también acepta los nombres en
español. El único filtro es el grupo muscular.

## Videos

Solo `media.ts` decide la fuente. En desarrollo: vistas previas con marca de agua.
En producción: ninguno, porque esa licencia no permite publicarlas. Con un paquete
de pago: `setMediaProvider(packMedia(metadata, '/movekit'))` al arrancar.

## Datos

MoveKit exercise-database, CC BY 4.0 (el crédito `MoveKitAttribution` es obligatorio).
No hay instrucciones paso a paso; no inventar indicaciones de técnica.

Actualizar:

```sh
git clone --depth 1 --branch <etiqueta> https://github.com/movekit-dev/exercise-database.git /tmp/movekit
node src/features/exercises/scripts/build-catalog.mjs /tmp/movekit <etiqueta>
```

Nota: el usuario pidió los videos en su versión personal; `src/main.tsx` activa
`previewMedia` también en producción. Sin conexión se muestra un aviso.
