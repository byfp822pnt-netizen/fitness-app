import { useState } from 'react'
import { formatDate, formatDelta, formatNumber, formatSet, toTime } from './format'
import { availableMetrics, delta, METRICS, type MetricKey, type Session } from './metrics'
import { ProgressChart } from './ProgressChart'

const RANGES = [
  { label: '3 meses', days: 91 },
  { label: '1 año', days: 365 },
  { label: 'Todo', days: Infinity },
]

function Comparison({ current, previous }: { current: Session; previous: Session }) {
  const keys = availableMetrics([current, previous])
  const rows = Math.max(current.setCount, previous.setCount)
  return (
    <section>
      <h2>Comparado con la sesión anterior</h2>
      <p className="pg-muted">
        {formatDate(current.date)} frente a {formatDate(previous.date)}
      </p>
      <ul className="pg-tiles">
        {keys.map((k) => {
          const d = delta(current, previous, k)
          const value = current[k]
          return (
            <li key={k}>
              <span className="pg-muted">{METRICS[k].label}</span>
              <strong>{value === null ? '—' : `${formatNumber(value)} ${METRICS[k].unit}`}</strong>
              <span className={d === null || d === 0 ? 'pg-muted' : d > 0 ? 'pg-up' : 'pg-down'}>
                {d === null ? 'sin dato' : formatDelta(d, METRICS[k].unit)}
              </span>
            </li>
          )
        })}
      </ul>
      <table className="pg-table">
        <thead>
          <tr>
            <th scope="col">Serie</th>
            <th scope="col">Anterior</th>
            <th scope="col">Última</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i}>
              <th scope="row">{i + 1}</th>
              <td>{previous.sets[i] ? formatSet(previous.sets[i]) : '—'}</td>
              <td>{current.sets[i] ? formatSet(current.sets[i]) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

/** Detalle de un ejercicio. `sessions` viene ordenado de antigua a reciente y no está vacío. */
export function ExerciseProgress({ sessions, today }: { sessions: Session[]; today: string }) {
  const metrics = availableMetrics(sessions)
  const [chosen, setMetric] = useState<MetricKey>(metrics[0])
  const [days, setDays] = useState(Infinity)
  const metric = metrics.includes(chosen) ? chosen : metrics[0]

  const inRange = sessions.filter((s) => toTime(today) - toTime(s.date) <= days * 86_400_000)
  const points = inRange.flatMap((s) => {
    const value = s[metric]
    return value === null ? [] : [{ date: s.date, value }]
  })
  const current = sessions[sessions.length - 1]
  const previous = sessions[sessions.length - 2]

  return (
    <>
      {previous ? (
        <Comparison current={current} previous={previous} />
      ) : (
        <p>
          Primera sesión registrada ({formatDate(current.date)}): {current.sets.map(formatSet).join(', ')}. La
          comparación aparecerá con la próxima.
        </p>
      )}
      <section>
        <h2>Evolución</h2>
        <div className="pg-filters">
          <label>
            Medida{' '}
            <select value={metric} onChange={(e) => setMetric(e.target.value as MetricKey)}>
              {metrics.map((k) => (
                <option key={k} value={k}>
                  {METRICS[k].label}
                </option>
              ))}
            </select>
          </label>
          <div role="group" aria-label="Periodo">
            {RANGES.map((r) => (
              <button key={r.label} type="button" aria-pressed={days === r.days} onClick={() => setDays(r.days)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {points.length ? (
          <ProgressChart points={points} label={METRICS[metric].label} unit={METRICS[metric].unit} />
        ) : (
          <p className="pg-muted">No hay datos en este periodo.</p>
        )}
        {metric === 'e1rmKg' && (
          <p className="pg-muted">
            Estimación con la fórmula de Epley (peso × (1 + reps/30)), usando series de hasta 12 repeticiones. Es
            orientativa.
          </p>
        )}
      </section>
      <section>
        <h2>Historial</h2>
        <table className="pg-table">
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Series realizadas</th>
              <th scope="col">Volumen</th>
            </tr>
          </thead>
          <tbody>
            {[...inRange].reverse().map((s) => (
              <tr key={s.date}>
                <th scope="row">{formatDate(s.date)}</th>
                <td>{s.sets.map(formatSet).join(', ')}</td>
                <td>{s.volumeKg > 0 ? `${formatNumber(s.volumeKg)} kg` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
