import { dates, diff, first, shift, weekday } from './calendar'
import { type Config, type Week, hard, type Session, type Warning } from './model'
export function calendar(c: Config) {
  const race = c.mode === 'race'
  const start = first(c.start, c.weekStart)
  const count = race ? Math.floor(diff(c.raceDate, start) / 7) + 1 : c.weeks
  const taper = Math.min(
    Math.max(0, count - 2),
    c.raceMeters >= 40000
      ? 2
      : c.raceMeters >= 15000 || (c.raceMeters >= 10000 && c.profile.frequency >= 4)
        ? 1
        : 0,
  )
  const weeks: Week[] = []
  for (let i = 0; i < count; i++) {
    const from = shift(start, i * 7),
      left = count - i - 1
    const phase =
      !race && c.repeat
        ? 'repeat'
        : race && left === 0
          ? 'raceWeek'
          : race && left <= taper
            ? 'taper'
            : i === 0 || i < count * (c.profile.frequency < 3 ? 0.4 : 0.25)
              ? 'base'
              : race && left <= taper + 2
                ? 'peak'
                : 'build'
    weeks.push({
      start: i === 0 ? c.start : from,
      end: race && left === 0 ? c.raceDate : shift(from, 6),
      phase,
      cutback: (i + 1) % 4 === 0 && ['base', 'build'].includes(phase),
    })
  }
  if (race)
    weeks.push({
      start: shift(c.raceDate, 1),
      end: shift(c.raceDate, 7),
      phase: 'recover',
      cutback: true,
    })
  return weeks
}
export function selectDates(c: Config, week: Week, desired: number, previous?: string) {
  const pool = dates(week.start, week.end).filter(
    (d) =>
      c.days[weekday(d)].state === 'available' && (c.mode !== 'race' || diff(c.raceDate, d) > 1),
  )
  let chosen: string[] = []
  let best = -Infinity
  const preferLong = c.types.includes('long') && week.phase !== 'raceWeek'
  // At most 128 subsets. A greedy midpoint can block both its neighbors.
  const offsets = pool.map((d) => diff(d, week.start))
  const prior = previous ? diff(previous, week.start) : -7
  const preferences = pool.map((d) => {
    const day = weekday(d),
      option = c.days[day]
    return (
      (preferLong && day === c.longDay ? 35 : 0) +
      (option.quality ? 1 : 0) +
      Math.min(3, option.limit / 1800)
    )
  })
  for (let mask = 0; mask < 1 << pool.length; mask++) {
    const candidate: string[] = []
    let last = prior,
      score = 0
    for (let i = 0; i < pool.length; i++) {
      if (!(mask & (1 << i))) continue
      const gap = offsets[i] - last
      if (gap < 2 && c.profile.level === 'beginner') {
        score = -Infinity
        break
      }
      candidate.push(pool[i])
      score += 100 + preferences[i] + Math.min(3, gap) * 3 - (gap === 1 ? 15 : 0)
      last = offsets[i]
    }
    if (candidate.length <= desired && score > best) {
      best = score
      chosen = candidate
    }
  }
  return chosen
}
export function conflicts(c: Config, sessions: Session[]) {
  const issues = new Set<Warning>()
  const sorted = sessions.slice().sort((a, b) => a.date.localeCompare(b.date))
  sorted.forEach((w, i) => {
    const day = c.days[weekday(w.date)]
    if (day.state !== 'available' || sorted[i - 1]?.date === w.date) issues.add('restConflict')
    if (w.seconds > day.limit) issues.add(w.kind === 'race' ? 'raceLimit' : 'limit')
    if (hard(w.kind) && i && hard(sorted[i - 1].kind) && diff(w.date, sorted[i - 1].date) < 2)
      issues.add('recoveryGap')
  })
  return Array.from(issues)
}
