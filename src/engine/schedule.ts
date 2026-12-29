import { dates, diff, first, shift, weekday } from './calendar'
import { type Config, type Week, hard, type Session, type Warning } from './model'
function taperWeeks(c: Config) {
  if (c.raceMeters >= 40000) return 2
  if (c.raceMeters >= 15000) return 1
  if (c.raceMeters >= 10000 && c.profile.frequency >= 4) return 1
  return 0
}
function weekPhase(
  c: Config,
  race: boolean,
  i: number,
  count: number,
  taper: number,
): Week['phase'] {
  const left = count - i - 1
  if (!race && c.repeat) return 'repeat'
  if (race && left === 0) return 'raceWeek'
  if (race && left <= taper) return 'taper'
  const baseSpan = count * (c.profile.frequency < 3 ? 0.4 : 0.25)
  if (i === 0 || i < baseSpan) return 'base'
  if (race && left <= taper + 2) return 'peak'
  return 'build'
}
export function calendar(c: Config) {
  const race = c.mode === 'race'
  const start = first(c.start, c.weekStart)
  const maxEnd = shift(start, 51 * 7 + 6)
  const weeklyEnd =
    !race && c.endDate && c.endDate >= c.start && c.endDate <= maxEnd ? c.endDate : undefined
  let count = c.weeks
  if (race) count = Math.floor(diff(c.raceDate, start) / 7) + 1
  else if (weeklyEnd) count = Math.floor(diff(weeklyEnd, start) / 7) + 1
  const finalEnd = race ? c.raceDate : weeklyEnd
  const taper = Math.min(Math.max(0, count - 2), taperWeeks(c))
  const weeks: Week[] = []
  for (let i = 0; i < count; i++) {
    const from = shift(start, i * 7)
    const left = count - i - 1
    const phase = weekPhase(c, race, i, count, taper)
    weeks.push({
      start: i === 0 ? c.start : from,
      end: left === 0 && finalEnd ? finalEnd : shift(from, 6),
      phase,
      cutback: (i + 1) % 4 === 0 && (phase === 'base' || phase === 'build'),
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
function dayPreference(c: Config, day: number, preferLong: boolean) {
  const option = c.days[day]
  return (
    (preferLong && day === c.longDay ? 35 : 0) +
    (option.quality ? 1 : 0) +
    Math.min(3, option.limit / 1800)
  )
}
function scoreCandidate(
  mask: number,
  pool: string[],
  offsets: number[],
  prior: number,
  preferences: number[],
  beginner: boolean,
) {
  const candidate: string[] = []
  let last = prior
  let score = 0
  for (let i = 0; i < pool.length; i++) {
    if (!(mask & (1 << i))) continue
    const gap = offsets[i] - last
    if (gap < 2 && beginner) return { candidate: [], score: -Infinity }
    candidate.push(pool[i])
    score += 100 + preferences[i] + Math.min(3, gap) * 3 - (gap === 1 ? 15 : 0)
    last = offsets[i]
  }
  return { candidate, score }
}
function bestCandidate(
  pool: string[],
  offsets: number[],
  prior: number,
  preferences: number[],
  beginner: boolean,
  desired: number,
) {
  let chosen: string[] = []
  let best = -Infinity
  for (let mask = 0; mask < 1 << pool.length; mask++) {
    const { candidate, score } = scoreCandidate(mask, pool, offsets, prior, preferences, beginner)
    if (candidate.length <= desired && score > best) {
      best = score
      chosen = candidate
    }
  }
  return chosen
}
export function selectDates(c: Config, week: Week, desired: number, previous?: string) {
  const pool = dates(week.start, week.end).filter(
    (d) =>
      c.days[weekday(d)].state === 'available' && (c.mode !== 'race' || diff(c.raceDate, d) > 1),
  )
  const preferLong = c.types.includes('long') && week.phase !== 'raceWeek'
  // At most 128 subsets. A greedy midpoint can block both its neighbors.
  const offsets = pool.map((d) => diff(d, week.start))
  const prior = previous ? diff(previous, week.start) : -7
  const preferences = pool.map((d) => dayPreference(c, weekday(d), preferLong))
  return bestCandidate(pool, offsets, prior, preferences, c.profile.level === 'beginner', desired)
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
