import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { listSessions, listSessionsByExercise, saveSession } from '../../db/db'
import { describeSets, toLogs } from './logs'
import { groupByExercise } from './metrics'

const set = (reps: number, weightKg: number, done = true) => ({ uid: `${reps}-${weightKg}-${done}`, reps, weightKg, done })
const day = (date: string, ...sets: ReturnType<typeof set>[]) => ({
  date,
  routineId: null,
  notes: '',
  updatedAt: 0,
  exercises: [{ uid: date, exerciseId: '589', sets }],
})

describe('lectura desde la base', () => {
  it('compara sesiones guardadas e ignora las series pendientes', async () => {
    await saveSession(day('2026-12-29', set(10, 45), set(10, 99, false)))
    await saveSession(day('2026-12-22', set(10, 40)))
    await saveSession(day('2026-12-31', set(10, 50, false)))

    const expected = ['2026-12-22', '2026-12-29']
    for (const stored of [await listSessions(), await listSessionsByExercise('589')]) {
      const sessions = groupByExercise(toLogs(stored)).get('589')!
      expect(sessions.map((s) => s.date)).toEqual(expected)
      expect(sessions[1].topWeightKg).toBe(45)
    }
  })
  it('resume las series', () => {
    expect(describeSets([set(10, 40), set(10, 40), set(10, 40)])).toBe('3×10 con 40 kg')
    expect(describeSets([set(12, 0), set(12, 0)])).toBe('2×12 reps')
    expect(describeSets([set(10, 40), set(8, 42.5)])).toBe('10×40 kg, 8×42.5 kg')
  })
})
