import { addDays, differenceInCalendarDays, formatISO, parseISO, startOfWeek } from 'date-fns'
import type { Config, Settings } from './model'
export const iso = (d: Date) => formatISO(d, { representation: 'date' })
export const shift = (date: string, n: number) => iso(addDays(parseISO(date), n))
export const diff = (a: string, b: string) => differenceInCalendarDays(parseISO(a), parseISO(b))
export const weekday = (date: string) => parseISO(date).getDay()
export const first = (date: string, start: 0 | 1) =>
  iso(startOfWeek(parseISO(date), { weekStartsOn: start }))
export const dates = (start: string, end: string) =>
  Array.from({ length: diff(end, start) + 1 }, (_, i) => shift(start, i))
export const initial = (s: Settings, start: string, mode: Config['mode']): Config => ({
  mode,
  start,
  raceDate: shift(start, 83),
  weeks: 8,
  repeat: false,
  goal: 'finish',
  target: 'distance',
  meters: 15000,
  seconds: 7200,
  runs: 3,
  raceMeters: 10000,
  targetTime: 0,
  profile: s.profile,
  weekStart: s.weekStart,
  intensity: s.intensity,
  types: s.types,
  longDay: 0,
  days: Array.from({ length: 7 }, (_, d) => ({
    state: [1, 5].includes(d) ? 'rest' : 'available',
    limit: d === 0 ? 10800 : 5400,
    quality: d === 3,
  })),
})
