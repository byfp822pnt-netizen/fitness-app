import { describe, expect, it } from 'vitest'
import { niceTicks } from './chart-scale'
import { formatDate, formatDelta } from './format'
import { availableMetrics, delta, groupByExercise, summarize } from './metrics'

const s = (reps: number, weightKg: number) => ({ reps, weightKg })

describe('summarize', () => {
  it('calcula series, reps, peso máximo, volumen y 1RM', () => {
    const r = summarize('2026-12-01', [s(10, 60), s(8, 65), s(15, 40)])
    expect(r).toMatchObject({ setCount: 3, totalReps: 33, topWeightKg: 65, volumeKg: 1720, e1rmKg: 82.3 })
  })
  it('1RM: 1 rep es el propio peso; sin series aptas es null', () => {
    expect(summarize('d', [s(1, 100)]).e1rmKg).toBe(100)
    expect(summarize('d', [s(20, 30)]).e1rmKg).toBeNull()
    expect(summarize('d', [s(10, 0)]).e1rmKg).toBeNull()
  })
})

describe('groupByExercise', () => {
  const logs = [
    { date: '2026-12-08', exerciseId: 'a', sets: [s(8, 62.5)] },
    { date: '2026-12-01', exerciseId: 'a', sets: [s(8, 60), s(0, 60), s(5, -1), s(NaN, 5)] },
    { date: '2026-12-08', exerciseId: 'a', sets: [s(6, 65)] },
    { date: '2026-12-08', exerciseId: 'b', sets: [] },
  ]
  const groups = groupByExercise(logs)
  it('ordena por fecha, une el mismo día y descarta series inválidas', () => {
    const a = groups.get('a')!
    expect(a.map((x) => x.date)).toEqual(['2026-12-01', '2026-12-08'])
    expect(a[0].setCount).toBe(1)
    expect(a[1].setCount).toBe(2)
    expect(groups.has('b')).toBe(false)
  })
  it('compara con la sesión anterior', () => {
    const [prev, curr] = groups.get('a')!
    expect(delta(curr, prev, 'topWeightKg')).toBe(5)
    expect(delta(curr, prev, 'volumeKg')).toBe(410)
    expect(delta(curr, summarize('d', [s(30, 5)]), 'e1rmKg')).toBeNull()
  })
  it('peso corporal: solo reps y series', () => {
    expect(availableMetrics([summarize('d', [s(12, 0)])])).toEqual(['totalReps', 'setCount'])
  })
})

describe('formato y escala', () => {
  it('no cambia de día por la zona horaria', () => expect(formatDate('2027-01-01')).toMatch(/^1 ene/))
  it('muestra el signo', () => {
    expect(formatDelta(2.5, 'kg')).toBe('▲ +2.5 kg')
    expect(formatDelta(-1, 'reps')).toBe('▼ −1 reps')
    expect(formatDelta(0, 'kg')).toBe('= igual')
  })
  it('las marcas cubren el rango, incluso con un solo valor', () => {
    for (const [a, b] of [[60, 82.5], [0, 0], [12, 12], [940, 5210]]) {
      const t = niceTicks(a, b)
      expect(t[0]).toBeLessThanOrEqual(a)
      expect(t[t.length - 1]).toBeGreaterThanOrEqual(b)
      expect(t.length).toBeGreaterThan(1)
    }
  })
})
