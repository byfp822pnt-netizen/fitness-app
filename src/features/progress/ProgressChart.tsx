import { useEffect, useRef, useState } from 'react'
import { niceTicks } from './chart-scale'
import { formatDate, formatNumber, toTime } from './format'

export interface Point {
  date: string
  value: number
}

const HEIGHT = 220
const M = { top: 16, right: 16, bottom: 26, left: 48 }

export function ProgressChart({ points, label, unit }: { points: Point[]; label: string; unit: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(240, e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => setActive(null), [points.length, label])

  const values = points.map((p) => p.value)
  const ticks = niceTicks(Math.min(...values), Math.max(...values))
  const [lo, hi] = [ticks[0], ticks[ticks.length - 1]]
  const t0 = toTime(points[0].date)
  const t1 = toTime(points[points.length - 1].date)
  const w = width - M.left - M.right
  const h = HEIGHT - M.top - M.bottom
  const x = (d: string) => M.left + (t1 === t0 ? w / 2 : ((toTime(d) - t0) / (t1 - t0)) * w)
  const y = (v: number) => M.top + h - ((v - lo) / (hi - lo)) * h

  const nearest = (clientX: number) => {
    const px = clientX - box.current!.getBoundingClientRect().left
    let best = 0
    points.forEach((p, i) => {
      if (Math.abs(x(p.date) - px) < Math.abs(x(points[best].date) - px)) best = i
    })
    setActive(best)
  }

  const last = points.length - 1
  const shown = active !== null && active <= last ? points[active] : null

  return (
    <div className="pg-chart" ref={box}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`${label}: evolución de ${points.length} sesiones. Usa las flechas para recorrerlas.`}
        tabIndex={0}
        onPointerMove={(e) => nearest(e.clientX)}
        onPointerDown={(e) => nearest(e.clientX)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault()
          const step = e.key === 'ArrowLeft' ? -1 : 1
          setActive((a) => Math.min(last, Math.max(0, a === null ? last : a + step)))
        }}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="pg-grid" x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} />
            <text className="pg-tick" x={M.left - 8} y={y(t) + 4} textAnchor="end">
              {formatNumber(t)}
            </text>
          </g>
        ))}
        <text className="pg-tick" x={x(points[0].date)} y={HEIGHT - 6} textAnchor={last ? 'start' : 'middle'}>
          {formatDate(points[0].date, false)}
        </text>
        {last > 0 && (
          <text className="pg-tick" x={x(points[last].date)} y={HEIGHT - 6} textAnchor="end">
            {formatDate(points[last].date, false)}
          </text>
        )}
        {shown && <line className="pg-cross" x1={x(shown.date)} x2={x(shown.date)} y1={M.top} y2={M.top + h} />}
        <polyline className="pg-line" points={points.map((p) => `${x(p.date)},${y(p.value)}`).join(' ')} />
        {points.map((p, i) => (
          <circle key={p.date} className="pg-dot" cx={x(p.date)} cy={y(p.value)} r={i === active ? 6 : 4} />
        ))}
      </svg>
      <p className="pg-readout" aria-live="polite">
        {shown ? formatDate(shown.date) : `Última: ${formatDate(points[last].date)}`}
        {' · '}
        <strong>
          {formatNumber((shown ?? points[last]).value)} {unit}
        </strong>
      </p>
    </div>
  )
}
