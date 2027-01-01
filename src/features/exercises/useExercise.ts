import { useMemo } from 'react';
import type { Exercise, ExerciseId } from '../../model/types';
import { findExercise, label, useCatalog } from './catalog';

/** Devuelve el ejercicio, o undefined mientras carga o si no existe. */
export function useExercise(id: ExerciseId): Exercise | undefined {
  const { catalog } = useCatalog();
  return useMemo(() => {
    const e = catalog && findExercise(catalog, id);
    if (!e) return undefined;
    return {
      id: e.id,
      name: e.name,
      primaryMuscles: e.primaryMuscles.map((m) => label(catalog, 'muscles', m)),
      equipment: e.equipment.map((q) => label(catalog, 'equipment', q)),
    };
  }, [catalog, id]);
}
