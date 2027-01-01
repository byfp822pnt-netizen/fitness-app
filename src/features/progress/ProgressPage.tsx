import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listSessions } from '../../db/db'
import { toDateKey } from '../../lib/dates'
import type { ExerciseId } from '../../model/types'
import { useExercise } from '../exercises'
import { ExerciseProgress } from './ExerciseProgress'
import { formatDate, formatDelta } from './format'
import { toLogs } from './logs'
import { delta, groupByExercise, METRICS, type Session } from './metrics'
import './progress.css'

const useName = (id: ExerciseId) => useExercise(id)?.name ?? 'Cargando…'

function ExerciseRow({ id, sessions }: { id: ExerciseId; sessions: Session[] }) {
  const name = useName(id)
  const last = sessions[sessions.length - 1]
  const prev = sessions[sessions.length - 2]
  const key = last.topWeightKg > 0 || (prev?.topWeightKg ?? 0) > 0 ? 'topWeightKg' : 'totalReps'
  const d = prev ? delta(last, prev, key) : null
  return (
    <li>
      <Link to={`?ejercicio=${encodeURIComponent(id)}`}>
        <span>
          <strong>{name}</strong>
          <span className="pg-muted">{formatDate(last.date)}</span>
        </span>
        <span className={d === null || d === 0 ? 'pg-muted' : d > 0 ? 'pg-up' : 'pg-down'}>
          {d === null ? 'Primera sesión' : `${METRICS[key].label}: ${formatDelta(d, METRICS[key].unit)}`}
        </span>
      </Link>
    </li>
  )
}

function Detail({ id, sessions }: { id: ExerciseId; sessions: Session[] }) {
  const name = useName(id)
  return (
    <>
      <Link className="pg-back" to="/progreso">
        ← Todos los ejercicios
      </Link>
      <h1>{name}</h1>
      <ExerciseProgress sessions={sessions} today={toDateKey()} />
    </>
  )
}

/** Ruta /progreso (y /progreso?ejercicio=<id>) */
export function ProgressPage() {
  const [groups, setGroups] = useState<Map<ExerciseId, Session[]>>()
  const [failed, setFailed] = useState(false)
  const selected = useSearchParams()[0].get('ejercicio')

  useEffect(() => {
    listSessions()
      .then((s) => setGroups(groupByExercise(toLogs(s))))
      .catch((e) => {
        console.error(e)
        setFailed(true)
      })
  }, [])

  const items = useMemo(
    () => [...(groups ?? [])].sort(([, a], [, b]) => b.at(-1)!.date.localeCompare(a.at(-1)!.date)),
    [groups],
  )

  if (failed) return <div className="pg" role="alert">No se pudieron leer los entrenamientos guardados.</div>
  if (!groups) return <div className="pg">Cargando…</div>

  const sessions = selected ? groups.get(selected) : undefined
  return (
    <div className="pg">
      {selected && sessions ? (
        <Detail key={selected} id={selected} sessions={sessions} />
      ) : (
        <>
          <h1>Progreso</h1>
          {!items.length && (
            <p className="pg-muted">Marca series como hechas en un entrenamiento para ver aquí tu progreso.</p>
          )}
          <ul className="pg-list">
            {items.map(([id, s]) => (
              <ExerciseRow key={id} id={id} sessions={s} />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
