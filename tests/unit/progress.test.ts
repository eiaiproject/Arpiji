import { expect, it } from 'vitest'
import { stats } from '../../src/engine/progress'
import { type Log, type Workout } from '../../src/engine/model'
it('groups actual runs by local completion date separately from planned runs', () => {
  const w = {
    id: 'w',
    date: '2026-02-01',
    kind: 'long',
    meters: 12000,
    seconds: 4500,
    planId: 'a',
  } as Workout
  const l = { id: 'w', date: '2026-02-02', meters: 11000, seconds: 4490, planId: 'a' } as Log
  const data = stats([w], [l], l.date, 1, 'all')
  expect(data.weeks.map((a) => a.actual)).toEqual([0, 11000])
  expect(data.weeks[1].long).toBe(11000)
  expect(data.completed).toBe(1)
  expect(data.planned.meters).toBe(12000)
  expect(stats([w], [l], l.date, 1, 'lastWeek').actual.meters).toBe(0)
  expect(stats([w], [l], l.date, 1, 'active', 'b').count).toBe(0)
})
