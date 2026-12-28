export function calculate(meters: number, seconds: number, pace: number, scale: number) {
  const distance = meters || (seconds * scale) / pace
  const duration = seconds || (distance * pace) / scale
  if (!Number.isFinite(distance) || !Number.isFinite(duration) || duration <= 0 || distance <= 0)
    return null
  return {
    distance,
    duration,
    pace: (duration * scale) / distance,
    speed: ((distance / scale) * 3600) / duration,
  }
}
export function predict(from: number, time: number, to: number, k = 1.06) {
  if (!(from > 0 && time > 0 && to > 0 && k >= 1 && k <= 1.3)) return null
  return time * (to / from) ** k
}
export function splits(
  m: number,
  seconds: number,
  scale: number,
  mode: 'even' | 'positive' | 'negative',
) {
  if (!(m > 0 && m <= 1000000 && seconds > 0 && scale >= 1000)) return []
  const gradient = { even: 0, positive: 0.05, negative: -0.05 }[mode]
  const elapsed = (x: number) => seconds * x * (1 + gradient * (x - 1))
  return Array.from({ length: Math.ceil(m / scale) }, (_, i) => {
    const end = Math.min((i + 1) * scale, m),
      start = i * scale
    const total = elapsed(end / m),
      time = total - elapsed(start / m)
    return { end, time, total, pace: (time * scale) / (end - start) }
  })
}
