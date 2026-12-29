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
  type Profile,
  type Session,
  type Warning,
  type Week,
} from './model'
export const version = 1
export type Draft = { weeks: Week[]; sessions: Session[]; warnings: Warning[]; errors: Warning[] }
const frequencyTargets = new Set<Config['target']>(['distFreq', 'timeFreq', 'frequency'])
const timedTargets = new Set<Config['target']>(['duration', 'timeFreq'])
const availableDays = (c: Config) => c.days.filter((d) => d.state === 'available').length
const isQualityKind = (k: Kind) => (quality as readonly string[]).includes(k)
const isExtraKind = (k: Kind) => (extra as readonly string[]).includes(k)
const timedTarget = (c: Config) => timedTargets.has(c.target)
function raceWeeks(meters: number) {
  if (meters >= 50000) return 24
  if (meters >= 40000) return 16
  if (meters >= 15000) return 10
  return 6
}
function checkRace(c: Config, errors: Warning[], warnings: Set<Warning>) {
  const span = diff(c.raceDate, c.start)
  const p = c.profile
  if (span < 1 || span > 364) errors.push('tooSoon')
  if (c.days[weekday(c.raceDate)].state !== 'available') errors.push('restConflict')
  if (c.raceMeters >= 50000) warnings.add('ultra')
  const weeks = raceWeeks(c.raceMeters)
  if (span < weeks * 7 || (p.longest < c.raceMeters * 0.2 && span < weeks * 10))
    warnings.add('tooSoon')
  if (c.raceMeters > Math.max(10000, p.base * 1.4, p.longest * 2)) warnings.add('high')
  const pace = easy(p)
  if (c.targetTime && pace && (c.targetTime * 1000) / c.raceMeters < pace * 0.75)
    warnings.add('tooFast')
}
export function assess(c: Config) {
  const errors: Warning[] = [],
    warnings = new Set<Warning>()
  const available = availableDays(c)
  if (!available || (c.mode !== 'race' && frequencyTargets.has(c.target) && c.runs > available))
    errors.push('fewDays')
  if (!easy(c.profile)) warnings.add('noPace')
  if (c.mode === 'race') checkRace(c, errors, warnings)
  if (c.types.includes('long') && c.days[c.longDay].state !== 'available') warnings.add('noLong')
  return { errors, warnings }
}
function weeklyTarget(c: Config, baseline: number, pace: number) {
  if (c.target === 'frequency') return baseline
  if (timedTarget(c)) return (c.seconds * 1000) / pace
  return c.meters
}
export function goal(c: Config) {
  const p = c.profile
  const pace = effort('easy', p)
  const baseline =
    p.base || (p.minutesSeconds * 1000) / pace || Math.min(5000, (3 * 900 * 1000) / pace)
  const target =
    c.mode === 'race'
      ? Math.max(baseline, Math.min(c.raceMeters * 1.5, Math.max(10000, baseline * 1.6)))
      : weeklyTarget(c, baseline, pace)
  return { baseline, target }
}
type BuildContext = {
  c: Config
  p: Profile
  race: boolean
  novice: boolean
  types: Kind[]
  supplemental: Kind[]
  desired: number
  weeksCount: number
  target: number
  baseline: number
  warnings: Set<Warning>
  previous?: string
  previousLong: number
  peak: number
  volume: number
}
type WeekPlan = {
  w: Week
  i: number
  chosen: string[]
  long?: string
  hardDay?: string
  longMeters: number
  portion: number
  recovery: boolean
  raceWeek: boolean
}
function preferredQuality(c: Config, race: boolean): Kind | null {
  if (!race) return null
  if (c.goal === 'best') return 'racePace'
  if (c.goal === 'improve') return 'tempo'
  return null
}
function preferredTypes(c: Config, race: boolean) {
  const preferred = preferredQuality(c, race)
  return c.types
    .filter(isQualityKind)
    .sort((a, b) => Number(b === preferred) - Number(a === preferred))
}
function desiredRuns(c: Config, race: boolean, available: number) {
  if (race || frequencyTargets.has(c.target)) return c.runs
  return Math.min(c.profile.frequency || 3, available)
}
function requestedCount(c: Config, w: Week, desired: number) {
  if (w.phase === 'recover') return c.raceMeters >= 21000 ? 0 : 1
  if (w.phase === 'raceWeek') return Math.max(0, desired - 1)
  return desired
}
function volumeFactor(w: Week, i: number, weekCount: number) {
  if (w.phase === 'recover') return 0.12
  if (w.phase === 'raceWeek') return 0.35
  if (w.phase === 'taper') return weekCount - i === 3 ? 0.6 : 0.8
  if (w.cutback) return 0.76
  return 1
}
function chooseDates(c: Config, w: Week, recovery: boolean, count: number, previous?: string) {
  if (!recovery) return selectDates(c, w, count, previous)
  return selectDates({ ...c, mode: 'weekly' }, { ...w, start: w.end }, count, previous)
}
function shortWeekWarning(w: Week, raceWeek: boolean): Warning {
  return raceWeek || diff(w.end, w.start) < 6 ? 'partial' : 'fewDays'
}
function longRunDate(c: Config, chosen: string[], recovery: boolean, raceWeek: boolean) {
  if (chosen.length < 2 || !c.types.includes('long') || recovery || raceWeek) return undefined
  return chosen.find((d) => weekday(d) === c.longDay)
}
function needsLongWarning(
  c: Config,
  long: string | undefined,
  chosenCount: number,
  recovery: boolean,
  raceWeek: boolean,
) {
  return !long && chosenCount >= 2 && c.types.includes('long') && !raceWeek && !recovery
}
function eligibleDays(c: Config, chosen: string[], long: string | undefined, previous?: string) {
  return chosen.filter(
    (d) =>
      (!long || Math.abs(diff(d, long)) >= 2) &&
      (!previous || diff(d, previous) >= 2) &&
      c.days[weekday(d)].limit >= 1200,
  )
}
function hardDayAllowed(
  c: Config,
  p: Profile,
  w: Week,
  i: number,
  chosenCount: number,
  hasTypes: boolean,
  novice: boolean,
) {
  if (!hasTypes || c.intensity === 'gentle' || chosenCount < 3 || p.frequency < 2) return false
  if (!(c.intensity === 'strong' || i % 2 !== 0 || w.phase === 'peak' || novice)) return false
  return !novice || (i >= 4 && i % 2 === 0)
}
function pickHardDay(
  ctx: BuildContext,
  w: Week,
  i: number,
  chosenCount: number,
  eligible: string[],
  recovery: boolean,
  raceWeek: boolean,
) {
  const { c, p, novice, types } = ctx
  if (recovery || raceWeek || w.cutback) return undefined
  if (!hardDayAllowed(c, p, w, i, chosenCount, types.length > 0, novice)) return undefined
  return eligible.find((d) => c.days[weekday(d)].quality) ?? eligible[0]
}
function longShare(count: number) {
  if (count === 2) return 0.55
  if (count === 3) return 0.42
  return 0.33
}
function longMetersFor(
  long: string | undefined,
  budget: number,
  chosenCount: number,
  previousLong: number,
  i: number,
  race: boolean,
  raceMeters: number,
) {
  if (!long) return 0
  const growth = i ? 1.08 : 1.02
  const cap = race ? raceMeters * 0.85 : Infinity
  return Math.min(budget * longShare(chosenCount), previousLong * growth, cap)
}
function weeklyGrowth(c: Config, novice: boolean) {
  if (c.intensity === 'gentle') return 1.04
  return novice ? 1.06 : 1.08
}
function sessionKind(ctx: BuildContext, plan: WeekPlan, d: string): Kind {
  const { c, novice, types, previous } = ctx
  if (d === plan.long) return 'long'
  if (d === plan.hardDay) return types[Math.floor(plan.i / 2) % types.length]
  if (plan.recovery) return 'recovery'
  if (c.types.includes('walk') && novice) return 'walk'
  if (c.types.includes('recovery') && previous && diff(d, previous) === 1) return 'recovery'
  return 'easy'
}
function sessionCap(
  p: Profile,
  dayLimit: number,
  i: number,
  kind: Kind,
  previousLong: number,
  baseline: number,
) {
  const cap =
    !p.base && !p.minutesSeconds
      ? 1200 + i * 120
      : Math.max(
          1800,
          ((previousLong * effort(kind, p)) / 1000) * 1.25,
          ((baseline * effort(kind, p)) / 1000 / Math.max(p.frequency, 1)) * 1.2,
        )
  return Math.min(dayLimit, cap)
}
function buildSession(ctx: BuildContext, plan: WeekPlan, d: string): Session | null {
  const { c, p, race, novice, warnings } = ctx
  const day = c.days[weekday(d)]
  let kind = sessionKind(ctx, plan, d)
  if (c.types.includes('walk') && novice && kind === 'long' && !p.longest) kind = 'walk'
  let meters = d === plan.long ? plan.longMeters : plan.portion
  if (!race && timedTarget(c)) meters *= effort('easy', p) / effort(kind, p)
  const pace = effort(kind, p)
  const max = sessionCap(p, day.limit, plan.i, kind, ctx.previousLong, ctx.baseline)
  if ((meters * pace) / 1000 > max) {
    meters = (max * 1000) / pace
    warnings.add('limit')
  }
  meters = Math.round(meters)
  const seconds = Math.min(Math.floor(max), Math.round((meters * pace) / 1000))
  if (seconds < 60 || meters < 1) {
    warnings.add('reduced')
    return null
  }
  if (seconds < 900 && d === plan.hardDay) kind = 'easy'
  return compose(d, kind, meters, seconds, p)
}
function buildDaySessions(ctx: BuildContext, plan: WeekPlan) {
  const current: Session[] = []
  for (const d of plan.chosen) {
    const s = buildSession(ctx, plan, d)
    if (!s) continue
    current.push(s)
    if (d === plan.long && !plan.w.cutback) ctx.previousLong = Math.max(ctx.previousLong, s.meters)
    ctx.previous = d
  }
  return current
}
function addSupplemental(ctx: BuildContext, plan: WeekPlan, current: Session[]) {
  const { c, p } = ctx
  const day = dates(plan.w.start, plan.w.end).find(
    (d) =>
      !plan.chosen.includes(d) &&
      c.days[weekday(d)].state === 'available' &&
      (!plan.long || Math.abs(diff(d, plan.long)) > 1),
  )
  if (!day) return
  current.push(
    compose(
      day,
      ctx.supplemental[plan.i % ctx.supplemental.length],
      0,
      Math.min(1200, c.days[weekday(day)].limit),
      p,
    ),
  )
}
function addRace(ctx: BuildContext, current: Session[]) {
  const { c, p } = ctx
  current.push(
    compose(
      c.raceDate,
      'race',
      c.raceMeters,
      Math.round((c.raceMeters * effort('race', p)) / 1000),
      p,
    ),
  )
}
function updateProgress(ctx: BuildContext, w: Week, current: Session[]) {
  const { c, p, race, novice, target } = ctx
  const totals = sum(current.filter((s) => running(s.kind) && s.kind !== 'race'))
  const peak = !race && timedTarget(c) ? (totals.seconds * 1000) / effort('easy', p) : totals.meters
  ctx.peak = Math.max(ctx.peak, peak)
  if (!w.cutback && w.phase !== 'repeat')
    ctx.volume = Math.min(target, ctx.volume * weeklyGrowth(c, novice))
}
function buildWeek(ctx: BuildContext, w: Week, i: number): Session[] {
  const { c, p, race, warnings } = ctx
  const recovery = w.phase === 'recover'
  const raceWeek = w.phase === 'raceWeek'
  const requested = requestedCount(c, w, ctx.desired)
  const count = Math.min(requested, Math.max(p.frequency + 1, 3) + Math.floor(i / 4))
  const chosen = chooseDates(c, w, recovery, count, ctx.previous)
  if (chosen.length < requested && !recovery) warnings.add(shortWeekWarning(w, raceWeek))
  const factor = volumeFactor(w, i, ctx.weeksCount)
  const budget = (ctx.volume * factor * chosen.length) / Math.max(count, 1)
  const long = longRunDate(c, chosen, recovery, raceWeek)
  if (needsLongWarning(c, long, chosen.length, recovery, raceWeek)) warnings.add('noLong')
  const eligible = eligibleDays(c, chosen, long, ctx.previous)
  const hardDay = pickHardDay(ctx, w, i, chosen.length, eligible, recovery, raceWeek)
  const longMeters = longMetersFor(
    long,
    budget,
    chosen.length,
    ctx.previousLong,
    i,
    race,
    c.raceMeters,
  )
  const portion = (budget - longMeters) / Math.max(1, chosen.length - (long ? 1 : 0))
  const plan: WeekPlan = { w, i, chosen, long, hardDay, longMeters, portion, recovery, raceWeek }
  const current = buildDaySessions(ctx, plan)
  if (ctx.supplemental.length && !recovery && !raceWeek && !w.cutback)
    addSupplemental(ctx, plan, current)
  if (raceWeek) addRace(ctx, current)
  updateProgress(ctx, w, current)
  return current
}
function hasTrainingRun(sessions: Session[], race: boolean, raceDate: string) {
  return sessions.some((w) => running(w.kind) && w.kind !== 'race' && (!race || w.date < raceDate))
}
function collectConflicts(
  c: Config,
  sessions: Session[],
  errors: Warning[],
  warnings: Set<Warning>,
) {
  for (const issue of conflicts(c, sessions)) {
    if (issue === 'restConflict' || issue === 'limit') errors.push(issue)
    else warnings.add(issue)
  }
}
export function generate(input: Config): Draft {
  const c = configSchema.parse(input)
  const { errors, warnings } = assess(c)
  if (errors.length) return { weeks: [], sessions: [], warnings: [...warnings], errors }
  const { target, baseline } = goal(c)
  const race = c.mode === 'race'
  const p = c.profile
  const novice = p.level === 'beginner'
  if (!race && target > baseline * 1.3) warnings.add('high')
  const weeks = calendar(c)
  const ctx: BuildContext = {
    c,
    p,
    race,
    novice,
    types: preferredTypes(c, race),
    supplemental: c.types.filter(isExtraKind),
    desired: desiredRuns(c, race, availableDays(c)),
    weeksCount: weeks.length,
    target,
    baseline,
    warnings,
    previousLong: p.longest || baseline / Math.max(2, p.frequency || 3),
    peak: 0,
    volume: Math.min(target, baseline),
  }
  const sessions: Session[] = []
  weeks.forEach((w, i) => {
    sessions.push(...buildWeek(ctx, w, i))
  })
  if (!race && ctx.peak + 10 < target) warnings.add('reduced')
  if (!hasTrainingRun(sessions, race, c.raceDate)) errors.push('fewDays')
  sessions.sort((a, b) => a.date.localeCompare(b.date))
  collectConflicts(c, sessions, errors, warnings)
  if (!sessions.every((s) => sessionSchema.safeParse(s).success && validSession(s)))
    errors.push('limit')
  return { weeks, sessions: errors.length ? [] : sessions, warnings: [...warnings], errors }
}
