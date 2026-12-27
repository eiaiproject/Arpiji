import { dates, diff, weekday } from './calendar'
import { calendar, selectDates, conflicts } from './schedule'
import { compose, easy, effort, sum, validSession } from './workout'
import {
  configSchema,
  sessionSchema,
  extra,
  quality,
  running,
  type Config,
  type Kind,
  type Session,
  type Warning,
  type Week,
} from './model'
export const version = 1
export type Draft = { weeks: Week[]; sessions: Session[]; warnings: Warning[]; errors: Warning[] }
export function assess(c: Config) {
  const errors: Warning[] = [],
    warnings = new Set<Warning>()
  const p = c.profile,
    race = c.mode === 'race'
  const span = diff(c.raceDate, c.start)
  const available = c.days.filter((d) => d.state === 'available').length
  if (
    !available ||
    (!race && ['distFreq', 'timeFreq', 'frequency'].includes(c.target) && c.runs > available)
  )
    errors.push('fewDays')
  if (!easy(p)) warnings.add('noPace')
  if (race) {
    if (span < 1 || span > 364) errors.push('tooSoon')
    if (c.days[weekday(c.raceDate)].state !== 'available') errors.push('restConflict')
    if (c.raceMeters >= 50000) warnings.add('ultra')
    const weeks =
      c.raceMeters >= 50000 ? 24 : c.raceMeters >= 40000 ? 16 : c.raceMeters >= 15000 ? 10 : 6
    if (span < weeks * 7 || (p.longest < c.raceMeters * 0.2 && span < weeks * 10))
      warnings.add('tooSoon')
    if (c.raceMeters > Math.max(10000, p.base * 1.4, p.longest * 2)) warnings.add('high')
    if (c.targetTime && easy(p) && (c.targetTime * 1000) / c.raceMeters < easy(p) * 0.75)
      warnings.add('tooFast')
  }
  if (c.days[c.longDay].state !== 'available' && c.types.includes('long')) warnings.add('noLong')
  return { errors, warnings }
}
export function goal(c: Config) {
  const p = c.profile
  const pace = effort('easy', p)
  const baseline =
    p.base || (p.minutesSeconds * 1000) / pace || Math.min(5000, (3 * 900 * 1000) / pace)
  const target =
    c.mode === 'race'
      ? Math.max(baseline, Math.min(c.raceMeters * 1.5, Math.max(10000, baseline * 1.6)))
      : c.target === 'frequency'
        ? baseline
        : c.target === 'duration' || c.target === 'timeFreq'
          ? (c.seconds * 1000) / pace
          : c.meters
  return { baseline, target }
}
export function generate(input: Config): Draft {
  const c = configSchema.parse(input)
  const { errors, warnings } = assess(c)
  if (errors.length) return { weeks: [], sessions: [], warnings: [...warnings], errors }
  const { target, baseline } = goal(c)
  const race = c.mode === 'race',
    p = c.profile,
    novice = p.level === 'beginner'
  if (!race && target > baseline * 1.3) warnings.add('high')
  const weeks = calendar(c),
    sessions: Session[] = []
  const types = c.types
    .filter((k) => quality.some((q) => k === q))
    .sort((a, b) => {
      const preferred =
        race && c.goal === 'best' ? 'racePace' : race && c.goal === 'improve' ? 'tempo' : null
      return Number(b === preferred) - Number(a === preferred)
    })
  const supplemental = c.types.filter((k) => extra.some((q) => k === q))
  const desired =
    race || ['distFreq', 'timeFreq', 'frequency'].includes(c.target)
      ? c.runs
      : Math.min(p.frequency || 3, c.days.filter((d) => d.state === 'available').length)
  let previous: string | undefined
  let peak = 0
  let volume = Math.min(target, baseline)
  let previousLong = p.longest || baseline / Math.max(2, p.frequency || 3)
  weeks.forEach((w, i) => {
    const recovery = w.phase === 'recover',
      raceWeek = w.phase === 'raceWeek'
    const requested = recovery
      ? c.raceMeters >= 21000
        ? 0
        : 1
      : raceWeek
        ? Math.max(0, desired - 1)
        : desired
    const count = Math.min(requested, Math.max(p.frequency + 1, 3) + Math.floor(i / 4))
    const chosen = recovery
      ? selectDates({ ...c, mode: 'weekly' }, { ...w, start: w.end }, count, previous)
      : selectDates(c, w, count, previous)
    if (chosen.length < requested && !recovery)
      warnings.add(raceWeek || diff(w.end, w.start) < 6 ? 'partial' : 'fewDays')
    const factor = recovery
      ? 0.12
      : raceWeek
        ? 0.35
        : w.phase === 'taper'
          ? weeks.length - i === 3
            ? 0.6
            : 0.8
          : w.cutback
            ? 0.76
            : 1
    const budget = (volume * factor * chosen.length) / Math.max(count, 1)
    const long =
      chosen.length >= 2 && c.types.includes('long') && !recovery && !raceWeek
        ? chosen.find((d) => weekday(d) === c.longDay)
        : undefined
    if (!long && chosen.length >= 2 && c.types.includes('long') && !raceWeek && !recovery)
      warnings.add('noLong')
    const eligible = chosen.filter(
      (d) =>
        (!long || Math.abs(diff(d, long)) >= 2) &&
        (!previous || diff(d, previous) >= 2) &&
        c.days[weekday(d)].limit >= 1200,
    )
    const hardDay =
      types.length &&
      c.intensity !== 'gentle' &&
      chosen.length >= 3 &&
      !recovery &&
      !raceWeek &&
      !w.cutback &&
      (!novice || (i >= 4 && i % 2 === 0)) &&
      p.frequency >= 2 &&
      (c.intensity === 'strong' || i % 2 || w.phase === 'peak' || novice)
        ? (eligible.find((d) => c.days[weekday(d)].quality) ?? eligible[0])
        : undefined
    const longMeters = long
      ? Math.min(
          budget * (chosen.length === 2 ? 0.55 : chosen.length === 3 ? 0.42 : 0.33),
          previousLong * (i ? 1.08 : 1.02),
          race ? c.raceMeters * 0.85 : Infinity,
        )
      : 0
    const portion = (budget - longMeters) / Math.max(1, chosen.length - (long ? 1 : 0))
    const current: Session[] = []
    for (const d of chosen) {
      const day = c.days[weekday(d)]
      let kind: Kind =
        d === long
          ? 'long'
          : d === hardDay
            ? types[Math.floor(i / 2) % types.length]
            : recovery
              ? 'recovery'
              : c.types.includes('walk') && novice
                ? 'walk'
                : c.types.includes('recovery') && previous && diff(d, previous) === 1
                  ? 'recovery'
                  : 'easy'
      if (c.types.includes('walk') && novice && kind === 'long' && !p.longest) kind = 'walk'
      let meters = d === long ? longMeters : portion
      const timed = !race && ['duration', 'timeFreq'].includes(c.target)
      if (timed) meters *= effort('easy', p) / effort(kind, p)
      const max = Math.min(
        day.limit,
        !p.base && !p.minutesSeconds
          ? 1200 + i * 120
          : Math.max(
              1800,
              ((previousLong * effort(kind, p)) / 1000) * 1.25,
              ((baseline * effort(kind, p)) / 1000 / Math.max(p.frequency, 1)) * 1.2,
            ),
      )
      const pace = effort(kind, p)
      if ((meters * pace) / 1000 > max) {
        meters = (max * 1000) / pace
        warnings.add('limit')
      }
      meters = Math.round(meters)
      const seconds = Math.min(Math.floor(max), Math.round((meters * pace) / 1000))
      if (seconds < 60 || meters < 1) {
        warnings.add('reduced')
        continue
      }
      if (seconds < 900 && d === hardDay) kind = 'easy'
      current.push(compose(d, kind, meters, seconds, p))
      if (d === long && !w.cutback) previousLong = Math.max(previousLong, meters)
      previous = d
    }
    if (supplemental.length && !recovery && !raceWeek && !w.cutback) {
      const day = dates(w.start, w.end).find(
        (d) =>
          !chosen.includes(d) &&
          c.days[weekday(d)].state === 'available' &&
          (!long || Math.abs(diff(d, long)) > 1),
      )
      if (day)
        current.push(
          compose(
            day,
            supplemental[i % supplemental.length],
            0,
            Math.min(1200, c.days[weekday(day)].limit),
            p,
          ),
        )
    }
    if (raceWeek)
      current.push(
        compose(
          c.raceDate,
          'race',
          c.raceMeters,
          Math.round((c.raceMeters * effort('race', p)) / 1000),
          p,
        ),
      )
    sessions.push(...current)
    const totals = sum(current.filter((s) => running(s.kind) && s.kind !== 'race'))
    peak = Math.max(
      peak,
      !race && ['duration', 'timeFreq'].includes(c.target)
        ? (totals.seconds * 1000) / effort('easy', p)
        : totals.meters,
    )
    if (!w.cutback && w.phase !== 'repeat')
      volume = Math.min(target, volume * (c.intensity === 'gentle' ? 1.04 : novice ? 1.06 : 1.08))
  })
  if (!race && peak + 10 < target) warnings.add('reduced')
  if (!sessions.some((w) => running(w.kind) && w.kind !== 'race' && (!race || w.date < c.raceDate)))
    errors.push('fewDays')
  sessions.sort((a, b) => a.date.localeCompare(b.date))
  for (const issue of conflicts(c, sessions))
    if (['restConflict', 'limit'].includes(issue)) errors.push(issue)
    else warnings.add(issue)
  if (!sessions.every((s) => sessionSchema.safeParse(s).success && validSession(s)))
    errors.push('limit')
  return { weeks, sessions: errors.length ? [] : sessions, warnings: [...warnings], errors }
}
