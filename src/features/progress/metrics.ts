import type { ExerciseLog, SetValues } from './types'

export interface Session {
  date: string
  sets: SetValues[]
  setCount: number
  totalReps: number
  topWeightKg: number
  /** Suma de repeticiones × peso. */
  volumeKg: number
  /** 1RM estimado (Epley) con series de 1 a 12 reps y peso > 0; null si no hay ninguna. */
  e1rmKg: number | null
}

export type MetricKey = 'topWeightKg' | 'e1rmKg' | 'volumeKg' | 'totalReps' | 'setCount'

export const METRICS: Record<MetricKey, { label: string; unit: string }> = {
  topWeightKg: { label: 'Peso máximo', unit: 'kg' },
  e1rmKg: { label: '1RM estimado', unit: 'kg' },
  volumeKg: { label: 'Volumen', unit: 'kg' },
  totalReps: { label: 'Repeticiones', unit: 'reps' },
  setCount: { label: 'Series', unit: 'series' },
}

const round1 = (n: number) => Math.round(n * 10) / 10

const isValidSet = (s: SetValues) =>
  Number.isFinite(s.reps) && s.reps > 0 && Number.isFinite(s.weightKg) && s.weightKg >= 0

export function summarize(date: string, sets: SetValues[]): Session {
  const e1rms = sets
    .filter((s) => s.weightKg > 0 && s.reps <= 12)
    .map((s) => (s.reps === 1 ? s.weightKg : s.weightKg * (1 + s.reps / 30)))
  return {
    date,
    sets,
    setCount: sets.length,
    totalReps: sets.reduce((a, s) => a + s.reps, 0),
    topWeightKg: sets.reduce((a, s) => Math.max(a, s.weightKg), 0),
    volumeKg: round1(sets.reduce((a, s) => a + s.reps * s.weightKg, 0)),
    e1rmKg: e1rms.length ? round1(Math.max(...e1rms)) : null,
  }
}

/** Sesiones por ejercicio, de la más antigua a la más reciente. Un mismo día cuenta como una sesión. */
export function groupByExercise(logs: ExerciseLog[]): Map<string, Session[]> {
  const byExercise = new Map<string, Map<string, SetValues[]>>()
  for (const log of logs) {
    const sets = log.sets.filter(isValidSet)
    if (!sets.length) continue
    const days = byExercise.get(log.exerciseId) ?? new Map<string, SetValues[]>()
    days.set(log.date, [...(days.get(log.date) ?? []), ...sets])
    byExercise.set(log.exerciseId, days)
  }
  return new Map(
    [...byExercise].map(([id, days]) => [
      id,
      [...days].sort(([a], [b]) => a.localeCompare(b)).map(([date, sets]) => summarize(date, sets)),
    ]),
  )
}

/** Diferencia actual − anterior; null si a alguna sesión le falta el dato. */
export function delta(current: Session, previous: Session, key: MetricKey): number | null {
  const a = current[key]
  const b = previous[key]
  return a === null || b === null ? null : round1(a - b)
}

/** Métricas que tienen sentido para el historial de un ejercicio. */
export function availableMetrics(sessions: Session[]): MetricKey[] {
  if (!sessions.some((s) => s.topWeightKg > 0)) return ['totalReps', 'setCount']
  const keys: MetricKey[] = ['topWeightKg', 'e1rmKg', 'volumeKg', 'totalReps', 'setCount']
  return keys.filter((k) => sessions.some((s) => s[k] !== null))
}
