import { z } from 'zod'

import { mile } from './defaults'
export { mile, defaults } from './defaults'
export const races = {
  '1 mi': mile,
  '3K': 3000,
  '5K': 5000,
  '10K': 10000,
  '15K': 15000,
  '10 mi': 10 * mile,
  '21.1K': 21097.5,
  '30K': 30000,
  '42.2K': 42195,
  '50K': 50000,
  '100K': 100000,
}
export const quality = [
  'tempo',
  'interval',
  'fartlek',
  'progression',
  'hill',
  'racePace',
  'strides',
] as const
export const extra = ['cross', 'strength', 'mobility'] as const
export const kinds = ['easy', 'recovery', 'long', 'walk', ...quality, ...extra, 'race'] as const
export type Kind = (typeof kinds)[number]
const hardKinds = new Set<Kind>([...quality, 'long', 'race'])
export const hard = (kind: Kind) => hardKinds.has(kind)
export const running = (kind: Kind) => !(extra as readonly string[]).includes(kind)
export const phases = ['base', 'build', 'peak', 'taper', 'raceWeek', 'recover', 'repeat'] as const
export const flags = [
  'high',
  'tooSoon',
  'restConflict',
  'limit',
  'tooFast',
  'ultra',
  'reduced',
  'recoveryGap',
  'partial',
  'noPace',
  'noLong',
  'fewDays',
  'raceLimit',
] as const
export type Warning = (typeof flags)[number]
const distance = z.number().min(0).max(1000000)
const duration = z.number().int().min(0).max(604800)
const day = z.int().min(0).max(6)
const frequency = z.int().min(1).max(7)
export const profileSchema = z.object({
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  base: distance,
  minutesSeconds: duration,
  frequency: z.int().min(0).max(7),
  longest: distance,
  easyPace: z.number().min(0).max(3600),
  resultMeters: distance,
  resultTime: duration,
})
export type Profile = z.infer<typeof profileSchema>
const prefs = z.object({
  intensity: z.enum(['gentle', 'balanced', 'strong']),
  types: z
    .array(z.enum(kinds))
    .max(15)
    .refine((values) => new Set(values).size === values.length && !values.includes('race')),
  weekStart: z.union([z.literal(1), z.literal(0)]),
})
export const configSchema = prefs.extend({
  mode: z.enum(['weekly', 'race']),
  target: z.enum(['distance', 'duration', 'frequency', 'distFreq', 'timeFreq']),
  goal: z.enum(['finish', 'improve', 'best']),
  meters: distance.positive(),
  seconds: duration.positive(),
  runs: frequency,
  repeat: z.boolean(),
  weeks: z.int().min(1).max(52),
  endDate: z.iso.date().optional(),
  raceMeters: distance.min(100).max(200000),
  raceDate: z.iso.date(),
  targetTime: duration,
  start: z.iso.date(),
  profile: profileSchema,
  days: z
    .array(
      z.object({
        state: z.enum(['available', 'rest', 'busy']),
        limit: duration.min(300).max(86400),
        quality: z.boolean(),
      }),
    )
    .length(7),
  longDay: day,
})
export type Config = z.infer<typeof configSchema>
export const settingsSchema = prefs.extend({
  theme: z.enum(['system', 'light', 'dark']),
  lang: z.enum(['en', 'id']),
  unit: z.enum(['km', 'mi']),
  profile: profileSchema,
  dismissed: z.boolean(),
})
export type Settings = z.infer<typeof settingsSchema>
export const stepSchema = z.object({
  part: z.enum(['warm', 'main', 'restInterval', 'cool', 'walkBreak']),
  meters: distance,
  seconds: duration.positive(),
  reps: z.int().positive().max(100),
})
export const sessionSchema = z.object({
  date: z.iso.date(),
  kind: z.enum(kinds),
  meters: distance,
  seconds: duration.positive(),
  steps: z.array(stepSchema).min(1).max(12),
  pace: z.tuple([z.number().positive(), z.number().positive()]).nullable(),
  rpe: z.tuple([z.int().min(1).max(10), z.int().min(1).max(10)]),
})
export type Session = z.infer<typeof sessionSchema>
export const weekSchema = z.object({
  start: z.iso.date(),
  end: z.iso.date(),
  phase: z.enum(phases),
  cutback: z.boolean(),
})
export type Week = z.infer<typeof weekSchema>
export const planSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(100),
  status: z.enum(['active', 'saved', 'archived']),
  config: configSchema,
  weeks: z.array(weekSchema).min(1).max(56),
  warnings: z.array(z.enum(flags)),
  version: z.int().positive(),
  created: z.iso.datetime(),
  updated: z.iso.datetime(),
})
export type Plan = z.infer<typeof planSchema>
export const workoutSchema = sessionSchema.extend({
  id: z.uuid(),
  planId: z.uuid(),
  original: sessionSchema,
  skipped: z.boolean(),
  notes: z.string().max(2000),
})
export type Workout = z.infer<typeof workoutSchema>
export const logSchema = z.object({
  id: z.uuid(),
  planId: z.uuid(),
  meters: distance,
  seconds: duration.positive(),
  rpe: z.int().min(1).max(10),
  hr: z.int().min(0).max(260),
  date: z.iso.date(),
  notes: z.string().max(2000),
  recorded: z.iso.datetime(),
})
export type Log = z.infer<typeof logSchema>
export const recordSchema = z.object({
  id: z.uuid(),
  meters: distance.positive(),
  seconds: duration.positive(),
  date: z.iso.date(),
  notes: z.string().max(2000),
})
export type RecordEntry = z.infer<typeof recordSchema>
