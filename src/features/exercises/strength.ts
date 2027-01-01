// Qué entra en la biblioteca. No se borra ningún ejercicio: los retirados siguen en
// el catálogo (rutinas y registros los muestran igual) y se ven con la casilla
// "Mostrar también los ejercicios retirados". Para cambiar la selección basta con
// editar las tres listas de abajo.
import type { CatalogExercise } from './types';

/**
 * Categorías completas que se retiran. Cada ejercicio cuenta en una sola: el primer
 * valor de `movementPattern` de MoveKit (Push, Pull, Squat, Hinge, Lunge, Isolation,
 * Core, Carry, Hip Abduction, Rotation, Cardio, Stretch, Mobility, Plyometric).
 * 'Test' (pruebas de evaluación física) se aplica aparte, sea cual sea la categoría.
 */
const REMOVED_CATEGORIES = new Set(['Cardio', 'Stretch', 'Mobility', 'Plyometric', 'Test']);

/** Se retira cualquier ejercicio que requiera este equipo (valores de `equipment`). */
const REMOVED_EQUIPMENT = new Set(['Band', 'Medicine Ball', 'Box', 'Suspension Straps']);

/** Ejercicios sueltos (nombre en inglés) que se quedan aunque su categoría o equipo salga. */
const KEEP = new Set([
  'Turkish Get-Up',
  'Turkish Get-Up (Dumbbell)',
  'Kettlebell Turkish Get-Up',
  'Cossack Squat',
  'Dumbbell Cossack Squat',
  // MoveKit les pone cajón, pero solo hace de apoyo o asiento: sirve un banco.
  'Dumbbell Bulgarian Split Squat',
  'One Leg Barbell Squat',
  'Decline Push Up',
  'Incline Push Up',
  'Incline Push-Up Reverse Grip',
  'Elevated Pike Push-Up',
  'Dumbbell Feet Elevated Glute Bridge',
  'Dumbbell Seated Rear Delt Fly',
  'Seated Calf Raise',
  'Negative Pull-Up',
]);

/** Ejercicios sueltos (nombre en inglés) que salen aunque su categoría se quede. */
const REMOVE = new Set<string>([]);

export const isTest = (e: CatalogExercise) => /\bTest\b/.test(e.nameEn);

export function isInLibrary(e: CatalogExercise): boolean {
  if (REMOVE.has(e.nameEn)) return false;
  if (KEEP.has(e.nameEn)) return true;
  if (isTest(e) && REMOVED_CATEGORIES.has('Test')) return false;
  if (e.equipment.some((q) => REMOVED_EQUIPMENT.has(q))) return false;
  return !REMOVED_CATEGORIES.has(e.movementPattern[0]);
}
