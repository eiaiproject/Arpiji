import { sum } from '../engine/workout'
import { running, type Plan, type Workout, type Log } from '../engine/model'
export const weekIndex = (p: Plan, today: string) =>
  Math.max(
    0,
    p.weeks.findIndex((w) => today <= w.end) < 0
      ? p.weeks.length - 1
      : p.weeks.findIndex((w) => today <= w.end),
  )
export function summarize(p: Plan, workouts: Workout[], logs: Log[]) {
  const rows = workouts.filter((w) => w.planId === p.id)
  const entries = new Map(logs.filter((l) => l.planId === p.id).map((l) => [l.id, l]))
  const byWeek = p.weeks.map((week) => {
    const scheduled = rows.filter((w) => w.date >= week.start && w.date <= week.end)
    const done = scheduled.flatMap((w) => entries.get(w.id) ?? [])
    return {
      ...week,
      scheduled,
      done,
      actual: sum(done),
      planned: sum(scheduled),
      training: sum(scheduled.filter((w) => w.kind !== 'race' && running(w.kind))),
    }
  })
  return {
    rows,
    entries,
    byWeek,
    peak: Math.max(...byWeek.map((w) => w.training.meters)),
    total: sum(rows),
  }
}
