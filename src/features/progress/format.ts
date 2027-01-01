const num = new Intl.NumberFormat('es-DO', { maximumFractionDigits: 1 })

export const formatNumber = (n: number) => num.format(n)

// La fecha se interpreta en UTC y se formatea en UTC para que no cambie de día.
export const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`)

export const formatDate = (date: string, withYear = true) =>
  new Intl.DateTimeFormat('es-DO', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(toTime(date))

export const formatSet = (s: { reps: number; weightKg: number }) =>
  s.weightKg > 0 ? `${s.reps} × ${formatNumber(s.weightKg)} kg` : `${s.reps} reps`

export const formatDelta = (d: number, unit: string) =>
  d === 0 ? '= igual' : `${d > 0 ? '▲ +' : '▼ −'}${formatNumber(Math.abs(d))} ${unit}`
