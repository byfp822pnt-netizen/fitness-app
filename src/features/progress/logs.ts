import type { Session as WorkoutSession } from '../../model/types'
import { formatNumber } from './format'
import type { ExerciseLog, SetValues } from './types'

/** Convierte las sesiones guardadas en registros por ejercicio; solo cuentan las series hechas. */
export const toLogs = (sessions: WorkoutSession[]): ExerciseLog[] =>
  sessions.flatMap((s) =>
    s.exercises.map((e) => ({ date: s.date, exerciseId: e.exerciseId, sets: e.sets.filter((x) => x.done) })),
  )

/** "3×10 con 40 kg" si las series son iguales; si no, las enumera. */
export function describeSets(sets: SetValues[]): string {
  const [first] = sets
  if (sets.every((s) => s.reps === first.reps && s.weightKg === first.weightKg)) {
    const base = `${sets.length}×${first.reps}`
    return first.weightKg > 0 ? `${base} con ${formatNumber(first.weightKg)} kg` : `${base} reps`
  }
  return sets
    .map((s) => (s.weightKg > 0 ? `${s.reps}×${formatNumber(s.weightKg)} kg` : `${s.reps} reps`))
    .join(', ')
}
