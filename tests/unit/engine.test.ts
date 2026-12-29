import { it, expect } from 'vitest'
import { initial, diff, weekday, shift } from '../../src/engine/calendar'
import { defaults, races, type Config } from '../../src/engine/model'
import { generate } from '../../src/engine/generate'
import { sum, validSession } from '../../src/engine/workout'
const c = initial(defaults('en'), '2026-01-05', 'weekly')
c.profile = {
  ...c.profile,
  level: 'intermediate',
  base: 25000,
  longest: 12000,
  frequency: 3,
  easyPace: 360,
}
it('fits three nonconsecutive beginner sessions around a preferred Sunday', () => {
  const a = generate(initial(defaults('en'), '2026-01-05', 'weekly'))
  expect(a.sessions.slice(0, 6).map((w) => weekday(w.date))).toEqual([2, 4, 0, 2, 4, 0])
})
it.each(['distance', 'duration', 'frequency', 'distFreq', 'timeFreq'] as const)(
  'weekly %s',
  (target) => {
    const cfg = { ...c, target, repeat: true }
    const a = generate(cfg)
    expect(a.errors).toEqual([])
    expect(a).toEqual(generate(cfg))
    const w = a.sessions.slice(0, 3)
    expect(a.sessions).toHaveLength(24)
    expect(w.at(-1)?.kind).toBe('long')
    if (target === 'duration' || target === 'timeFreq')
      expect(Math.abs(sum(w).seconds - c.seconds)).toBeLessThan(3)
    if (target === 'distance' || target === 'distFreq')
      expect(Math.abs(sum(w).meters - c.meters)).toBeLessThan(3)
  },
)
it.each(Object.values(races))('schedules %s once and tapers', (raceMeters) => {
  const a = generate({
    ...c,
    mode: 'race',
    raceMeters,
    types: ['long', 'easy', 'interval', 'strength'],
  })
  expect(a.errors).toEqual([])
  expect(a.sessions.filter((w) => w.kind === 'race').map((w) => w.date)).toEqual([c.raceDate])
  expect(a.weeks.at(-1)?.phase).toBe('recover')
  expect(a.weeks.at(-2)?.phase).toBe('raceWeek')
  expect(a.weeks.some((w) => w.cutback)).toBe(true)
  if (raceMeters > 20000) expect(a.weeks.some((w) => w.phase === 'taper')).toBe(true)
  if (raceMeters >= 50000) expect(a.warnings).toContain('ultra')
})
it('checks varied availability and capacity', () => {
  for (let i = 0; i < 70; i++) {
    const cfg: Config = {
      ...c,
      start: shift(c.start, i),
      weeks: 6,
      meters: 1000 * (i + 1),
      days: c.days.map((d, n) => ({
        ...d,
        limit: 300 + i * 50,
        state: (i + n) % 3 ? 'available' : 'rest',
      })),
      types: ['long', 'interval', 'cross', 'easy'],
    }
    const a = generate(cfg)
    expect(a.errors).toEqual([])
    expect(new Set(a.sessions.map((w) => w.date)).size).toBe(a.sessions.length)
    for (const s of a.sessions) {
      expect(validSession(s)).toBe(true)
      expect(s.seconds).toBeLessThanOrEqual(cfg.days[weekday(s.date)].limit)
      expect(cfg.days[weekday(s.date)].state).toBe('available')
      expect(diff(s.date, cfg.start)).toBeGreaterThanOrEqual(0)
    }
  }
})
it('ends a weekly plan exactly on the chosen end date', () => {
  const cfg = {
    ...initial(defaults('en'), '2026-01-05', 'weekly'),
    weeks: 2,
    endDate: '2026-01-14',
  }
  const a = generate(cfg)
  expect(a.errors).toEqual([])
  expect(a.weeks).toHaveLength(2)
  expect(a.weeks.at(-1)?.start).toBe('2026-01-12')
  expect(a.weeks.at(-1)?.end).toBe('2026-01-14')
  expect(a.sessions.some((w) => w.date >= '2026-01-12')).toBe(true)
  expect(a.sessions.every((w) => w.date <= '2026-01-14')).toBe(true)
})
it('reports infeasible goals and rejects invalid dates and distances', () => {
  expect(generate({ ...c, mode: 'race', raceDate: c.start }).errors).toContain('restConflict')
  expect(generate({ ...c, meters: 200000 }).warnings).toContain('high')
  expect(() => generate({ ...c, start: '2027-02-29' })).toThrow()
  expect(() => generate({ ...c, meters: -1 })).toThrow()
  expect(generate({ ...c, days: c.days.map((d) => ({ ...d, state: 'rest' })) }).errors).toContain(
    'fewDays',
  )
  expect(diff('2026-03-10', '2026-03-07')).toBe(3)
})
