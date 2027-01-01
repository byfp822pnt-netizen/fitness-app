import { useEffect, useState } from 'react'
import { listSessionsByExercise } from '../../db/db'
import type { ExerciseId } from '../../model/types'
import { formatDate } from './format'
import { describeSets, toLogs } from './logs'
import { groupByExercise, type Session } from './metrics'

/** Línea del registro diario con la última sesión anterior a `beforeDate`. */
export function LastPerformance({ exerciseId, beforeDate }: { exerciseId: ExerciseId; beforeDate: string }) {
  const [last, setLast] = useState<Session>()

  useEffect(() => {
    let cancelled = false
    setLast(undefined)
    listSessionsByExercise(exerciseId)
      .then((sessions) => {
        const logs = toLogs(sessions.filter((s) => s.date < beforeDate))
        if (!cancelled) setLast(groupByExercise(logs).get(exerciseId)?.at(-1))
      })
      // Es una ayuda: si la lectura falla, el registro del día sigue funcionando sin ella.
      .catch((e) => console.error(e))
    return () => {
      cancelled = true
    }
  }, [exerciseId, beforeDate])

  if (!last) return null
  return (
    <p className="pg-last">
      Última vez ({formatDate(last.date, false)}): {describeSets(last.sets)}
    </p>
  )
}
