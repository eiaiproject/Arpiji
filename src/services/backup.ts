import { z } from 'zod'
import {
  configSchema,
  workoutSchema,
  logSchema,
  planSchema,
  recordSchema,
  settingsSchema,
  type Config,
  type Profile,
} from '../engine/model'
import { validSession } from '../engine/workout'
import { db, readDiary } from '../database/db'
import { assess } from '../engine/generate'
import { diff, weekday } from '../engine/calendar'
export const maxFile = 10 * 1024 * 1024
const payload = z.object({
  version: z.literal(2),
  exportedAt: z.iso.datetime(),
  plans: z.array(planSchema),
  workouts: z.array(workoutSchema),
  logs: z.array(logSchema),
  settings: settingsSchema,
  records: z.array(recordSchema),
})
export type Backup = z.infer<typeof payload>
export async function snapshot(): Promise<Backup> {
  return { ...(await readDiary()), version: 2, exportedAt: new Date().toISOString() }
}
function unique(rows: { id: string }[]) {
  return new Set(rows.map((a) => a.id)).size === rows.length
}
export function validateBackup(input: unknown) {
  const raw = z.object({ version: z.number() }).passthrough().parse(input)
  const data = payload.parse(raw.version === 1 ? { records: [], ...raw, version: 2 } : raw)
  const { plans, workouts, logs, records } = data
  if (
    ![plans, workouts, logs, records].every(unique) ||
    plans.filter((p) => p.status === 'active').length > 1
  )
    throw new Error('Invalid keys')
  const lookup = new Map(plans.map((p) => [p.id, p]))
  const ids = new Map(workouts.map((w) => [w.id, w.planId]))
  const complete = new Set(logs.map((l) => l.id))
  const used = new Set<string>()
  for (const p of plans) {
    if (
      assess(p.config).errors.length ||
      p.weeks[0].start !== p.config.start ||
      p.weeks.some(
        (w, i) =>
          diff(w.end, w.start) < 0 ||
          diff(w.end, w.start) > 6 ||
          (i > 0 && diff(w.start, p.weeks[i - 1].end) !== 1),
      )
    )
      throw new Error('Invalid weeks')
  }
  for (const w of workouts) {
    const p = lookup.get(w.planId),
      key = w.planId + w.date
    if (!p || !validSession(w) || !validSession(w.original) || used.has(key))
      throw new Error('Invalid workout')
    if (
      !complete.has(w.id) &&
      (w.date < p.config.start ||
        w.date > p.weeks.at(-1)!.end ||
        p.config.days[weekday(w.date)].state !== 'available')
    )
      throw new Error('Invalid date')
    used.add(key)
  }
  if (logs.some((l) => ids.get(l.id) !== l.planId)) throw new Error('Invalid log')
  return data
}
export function restore(input: Backup, replace: boolean) {
  const data = validateBackup(input)
  return db.transaction('rw', db.tables, async () => {
    if (replace) for (const table of db.tables) await table.clear()
    const plans = new Set(await db.plans.toCollection().primaryKeys())
    const records = new Set(await db.records.toCollection().primaryKeys())
    const active = await db.plans.where('status').equals('active').count()
    await db.plans.bulkAdd(
      data.plans
        .filter((p) => !plans.has(p.id))
        .map((p) => (active && p.status === 'active' ? { ...p, status: 'saved' as const } : p)),
    )
    await db.workouts.bulkAdd(data.workouts.filter((w) => !plans.has(w.planId)))
    await db.logs.bulkAdd(data.logs.filter((l) => !plans.has(l.planId)))
    await db.records.bulkAdd(data.records.filter((r) => !records.has(r.id)))
    if (replace) await db.settings.put(data.settings, 'prefs')
  })
}
export function sharedPayload(c: Config) {
  const config = configSchema.omit({ profile: true }).parse(c)
  return JSON.stringify({ type: 'arpiji-plan', version: 1, config })
}
export function linkFor(c: Config) {
  const code = btoa(sharedPayload(c)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
  return code.length <= 2000 ? location.origin + '/plans/new#plan=' + code : null
}
export function parseConfig(raw: unknown, profile: Profile) {
  const value = z
    .object({
      type: z.literal('arpiji-plan'),
      version: z.literal(1),
      config: configSchema.omit({ profile: true }),
    })
    .parse(raw)
  const c = configSchema.parse({ ...value.config, profile })
  if (assess(c).errors.length) throw new Error('Conflict')
  return c
}
export function decodeLink(hash: string, profile: Profile) {
  if (!/^#plan=[\w-]{1,2000}$/.test(hash)) throw new Error('Invalid link')
  return parseConfig(
    JSON.parse(atob(hash.slice(6).replaceAll('-', '+').replaceAll('_', '/'))),
    profile,
  )
}
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function json(content: string, name: string) {
  if (new Blob([content]).size > maxFile) throw new Error('File size limit')
  download(new Blob([content], { type: 'application/json' }), name)
}
