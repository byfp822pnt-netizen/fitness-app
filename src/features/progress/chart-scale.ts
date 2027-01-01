/** Marcas "redondas" que cubren [min, max]. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) {
    const pad = Math.max(Math.abs(min) * 0.1, 1)
    min = Math.max(0, min - pad)
    max = max + pad
  }
  const raw = (max - min) / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!
  const ticks: number[] = []
  const end = Math.ceil(max / step - 1e-9)
  for (let i = Math.floor(min / step + 1e-9); i <= end; i++) ticks.push(Number((i * step).toFixed(6)))
  return ticks
}
