import type { ExerciseId, SetEntry } from '../../model/types'

/** Lo único de una serie que usa el progreso. */
export type SetValues = Pick<SetEntry, 'reps' | 'weightKg'>

/** Un ejercicio realizado en una fecha, ya sin series pendientes. */
export interface ExerciseLog {
  date: string
  exerciseId: ExerciseId
  sets: SetValues[]
}
