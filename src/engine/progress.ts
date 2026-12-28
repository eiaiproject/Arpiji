import { startOfMonth, subMonths, parseISO } from 'date-fns'
import { first, shift, iso } from './calendar'
import { running, type Workout, type Log, type Kind } from './model'
import { sum } from './workout'
export const filters = [
  'thisWeek',
  'lastWeek',
  'lastFour',
  'month',
  'threeMonths',
  'all',
  'active',
] as const
export type Period = (typeof filters)[number]
function periodEnd(period: Period, current: string, today: string) {
  if (period === 'lastWeek') return shift(current, -1)
  if (period === 'thisWeek' || period === 'lastFour') return shift(current, 6)
  if (period === 'month' || period === 'threeMonths') return today
  return '9999-12-31'
}
export function stats(
  workouts: Workout[],
  logs: Log[],
  today: string,
  weekStart: 0 | 1,
  period: Period,
  id?: string,
) {
  const current = first(today, weekStart)
  const from = {
    thisWeek: current,
    lastWeek: shift(current, -7),
    lastFour: shift(current, -21),
    month: today.slice(0, 8) + '01',
    threeMonths: iso(subMonths(startOfMonth(parseISO(today)), 2)),
    all: '',
    active: '',
  }[period]
  const to = periodEnd(period, current, today)
  const included = (a: { date: string; planId: string }) =>
    a.date >= from && a.date <= to && (period !== 'active' || (!!id && a.planId === id))
  const types = new Map(workouts.map((w) => [w.id, w.kind]))
  const selected = logs.filter(included)
  const runs = selected.filter((l) => running(types.get(l.id)!))
  const schedule = workouts.filter(included)
  const byType = new Map<Kind, number>()
  const weekly = new Map<string, { planned: number; actual: number; long: number }>()
  const monthly = new Map<string, number>()
  function bucket(d: string) {
    const key = first(d, weekStart)
    if (!weekly.has(key)) weekly.set(key, { planned: 0, actual: 0, long: 0 })
    return weekly.get(key)!
  }
  for (const l of selected) {
    const kind = types.get(l.id)!
    byType.set(kind, (byType.get(kind) ?? 0) + 1)
    if (!running(kind)) continue
    const row = bucket(l.date)
    row.actual += l.meters
    if (kind === 'long') row.long = Math.max(row.long, l.meters)
    const month = l.date.slice(0, 7)
    monthly.set(month, (monthly.get(month) ?? 0) + l.meters)
  }
  const completedIds = new Set(logs.map((l) => l.id))
  for (const w of schedule) bucket(w.date).planned += w.meters
  const weeks = [...weekly]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, w]) => ({ date, ...w }))
  return {
    weeks,
    monthly,
    byType,
    planned: sum(schedule.filter((w) => running(w.kind))),
    actual: sum(runs),
    selected,
    types,
    completed: schedule.filter((w) => completedIds.has(w.id)).length,
    count: schedule.length,
  }
}
