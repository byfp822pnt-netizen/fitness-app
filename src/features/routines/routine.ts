import { newId } from '../../lib/id';
import type { ExerciseId, PlannedExercise, Routine, RoutineDay, Weekday } from '../../model/types';

export function newRoutine(name: string): Routine {
  const now = Date.now();
  return {
    id: newId(),
    name,
    days: ([0, 1, 2, 3, 4, 5, 6] as Weekday[]).map((weekday): RoutineDay => ({ weekday, name: '', exercises: [] })),
    createdAt: now,
    updatedAt: now,
  };
}

export function newPlanned(exerciseId: ExerciseId): PlannedExercise {
  return { uid: newId(), exerciseId, targetSets: 3, targetReps: 10, targetWeightKg: null };
}
