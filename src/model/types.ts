/** Modelo de datos compartido. */

/** `id` canónico de MoveKit, p. ej. "589". Siempre string. */
export type ExerciseId = string;

/** Resumen mínimo de un ejercicio que las demás partes pueden mostrar. */
export interface Exercise {
  id: ExerciseId;
  /** Nombre en español. */
  name: string;
  /** Nombres de músculos y equipo ya en español. */
  primaryMuscles: string[];
  equipment: string[];
}

/** 0 = lunes ... 6 = domingo. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface PlannedExercise {
  uid: string;
  exerciseId: ExerciseId;
  targetSets: number;
  targetReps: number;
  /** kg. null = sin peso objetivo. */
  targetWeightKg: number | null;
}

export interface RoutineDay {
  weekday: Weekday;
  /** Etiqueta libre, p. ej. "Pecho y tríceps". */
  name: string;
  /** Lista vacía = día de descanso. */
  exercises: PlannedExercise[];
}

/** Plan semanal. `days` siempre tiene 7 elementos, en orden lunes a domingo. */
export interface Routine {
  id: string;
  name: string;
  days: RoutineDay[];
  createdAt: number;
  updatedAt: number;
}

/** Una serie. */
export interface SetEntry {
  uid: string;
  reps: number;
  /** kg. 0 = solo peso corporal. */
  weightKg: number;
  /** Solo las series con done=true cuentan como realizadas. */
  done: boolean;
}

export interface SessionExercise {
  uid: string;
  exerciseId: ExerciseId;
  sets: SetEntry[];
}

/** Registro de entrenamiento de un día. Hay como máximo una sesión por fecha. */
export interface Session {
  /** Fecha local "YYYY-MM-DD"; es la clave primaria. */
  date: string;
  routineId: string | null;
  exercises: SessionExercise[];
  notes: string;
  updatedAt: number;
}
