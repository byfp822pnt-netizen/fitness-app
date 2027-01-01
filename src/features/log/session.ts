import { newId } from '../../lib/id';
import type { ExerciseId, PlannedExercise, Routine, Session, SessionExercise, SetEntry } from '../../model/types';
import { weekdayOf } from '../../lib/dates';

/** Series realizadas la última vez (antes de `date`) que se hizo el ejercicio. */
export function lastDoneSets(history: Session[], exerciseId: ExerciseId, date: string): SetEntry[] {
  const before = history.filter((s) => s.date < date).sort((a, b) => b.date.localeCompare(a.date));
  for (const s of before) {
    const sets = s.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets).filter((x) => x.done);
    if (sets.length) return sets;
  }
  return [];
}

/** Prepara las series: repeticiones del plan y el peso usado la última vez (o el objetivo). */
export function buildExercise(
  plan: Pick<PlannedExercise, 'exerciseId' | 'targetSets' | 'targetReps' | 'targetWeightKg'>,
  history: Session[],
  date: string,
): SessionExercise {
  const last = lastDoneSets(history, plan.exerciseId, date);
  return {
    uid: newId(),
    exerciseId: plan.exerciseId,
    sets: Array.from({ length: Math.max(1, plan.targetSets) }, (_, i) => ({
      uid: newId(),
      reps: plan.targetReps,
      weightKg: (last[i] ?? last[last.length - 1])?.weightKg ?? plan.targetWeightKg ?? 0,
      done: false,
    })),
  };
}

export function buildSession(date: string, routine: Routine | undefined, history: Session[]): Session {
  const day = routine?.days[weekdayOf(date)];
  return {
    date,
    routineId: routine?.id ?? null,
    exercises: (day?.exercises ?? []).map((p) => buildExercise(p, history, date)),
    notes: '',
    updatedAt: Date.now(),
  };
}
