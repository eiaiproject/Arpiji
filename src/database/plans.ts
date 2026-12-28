import { db } from './db'
import {
  defaults,
  logSchema,
  planSchema,
  workoutSchema,
  type Config,
  type Plan,
  type Session,
  type Workout,
  type Log,
} from '../engine/model'
import { generate, version } from '../engine/generate'
import { conflicts } from '../engine/schedule'
import { validSession } from '../engine/workout'
const uuid = () => crypto.randomUUID()
const now = () => new Date().toISOString()
async function deactivate() {
  await db.plans.where('status').equals('active').modify({ status: 'saved', updated: now() })
}
function makeWorkout(planId: string, s: Session): Workout {
  return { ...s, id: uuid(), planId, original: s, skipped: false, notes: '' }
}
export async function savePlan(
  name: string,
  config: Config,
  existing?: Plan,
  unit?: 'mi' | 'km',
  from?: string,
) {
  const draft = generate(config)
  if (draft.errors.length) throw new Error(draft.errors.join())
  const id = existing?.id ?? uuid()
  await db.transaction('rw', db.tables, async () => {
    let sessions = draft.sessions
    if (existing) {
      const logs = await db.logs.where('planId').equals(id).primaryKeys()
      const old = await db.workouts.where('planId').equals(id).toArray()
      const completed = new Set(logs)
      const keep = (w: Workout) => completed.has(w.id) || (!!from && w.date < from)
      const preserved = old.filter(keep)
      if (
        config.mode === 'race' &&
        preserved.some((w) => w.date === config.raceDate && w.kind !== 'race')
      )
        throw new Error('Race conflict')
      const occupied = new Set(preserved.map((w) => w.date))
      sessions = sessions.filter((s) => !occupied.has(s.date) && (!from || s.date >= from))
      await db.workouts.bulkDelete(old.filter((w) => !keep(w)).map((w) => w.id))
    }
    const status = existing?.status ?? 'active'
    if (status === 'active') await deactivate()
    const plan = planSchema.parse({
      name,
      id,
      status,
      config,
      version,
      weeks: draft.weeks,
      warnings: draft.warnings,
      created: existing?.created ?? now(),
      updated: now(),
    })
    await db.plans.put(plan)
    await db.workouts.bulkAdd(sessions.map((s) => makeWorkout(id, s)))
    const s = (await db.settings.get('prefs')) ?? defaults(navigator.language)
    await db.settings.put(
      {
        ...s,
        unit: unit ?? s.unit,
        profile: config.profile,
        weekStart: config.weekStart,
        intensity: config.intensity,
        types: config.types,
      },
      'prefs',
    )
  })
  return id
}
export function changePlan(plan: Plan, patch: Partial<Pick<Plan, 'name' | 'status'>>) {
  return db.transaction('rw', db.plans, async () => {
    if (patch.status === 'active') await deactivate()
    await db.plans.put(planSchema.parse({ ...plan, ...patch, updated: now() }))
  })
}
export function duplicate(plan: Plan) {
  return db.transaction('rw', [db.plans, db.workouts], async () => {
    const id = uuid()
    await db.plans.add({
      ...plan,
      name: plan.name.slice(0, 95) + ' (2)',
      id,
      status: 'saved',
      created: now(),
      updated: now(),
    })
    const old = await db.workouts.where('planId').equals(plan.id).toArray()
    const valid = old.filter(
      (w) =>
        w.date >= plan.config.start &&
        w.date <= plan.weeks.at(-1)!.end &&
        !conflicts(plan.config, [w]).some((k) => k === 'restConflict' || k === 'limit'),
    )
    await db.workouts.bulkAdd(
      valid.map((w) => ({ ...w, planId: id, id: uuid(), skipped: false, notes: '' })),
    )
    return id
  })
}
export function removePlan(id: string) {
  return db.transaction('rw', db.tables, async () => {
    await db.logs.where('planId').equals(id).delete()
    await db.workouts.where('planId').equals(id).delete()
    await db.plans.delete(id)
  })
}
export async function logWorkout(w: Workout, entry: Omit<Log, 'id' | 'planId' | 'recorded'>) {
  await db.transaction('rw', [db.logs, db.workouts], async () => {
    if (!(await db.workouts.get(w.id))) throw new Error('Missing workout')
    await db.logs.put(logSchema.parse({ ...entry, id: w.id, planId: w.planId, recorded: now() }))
    await db.workouts.update(w.id, { skipped: false })
  })
}
export function undo(w: Workout) {
  return db.transaction('rw', [db.logs, db.workouts], async () => {
    await db.logs.delete(w.id)
    await db.workouts.update(w.id, { skipped: false })
  })
}
export function updateWorkout(w: Workout) {
  return db.transaction('rw', [db.workouts, db.plans, db.logs], async () => {
    const p = await db.plans.get(w.planId)
    if (!p || !validSession(w) || (await db.logs.get(w.id))) throw new Error('Invalid workout')
    const same = await db.workouts.where('[planId+date]').equals([p.id, w.date]).toArray()
    if (
      same.some((s) => s.id !== w.id) ||
      conflicts(p.config, [w]).some((c) => c !== 'raceLimit') ||
      w.date < p.config.start ||
      w.date > p.weeks.at(-1)!.end ||
      (w.kind === 'race' && w.date !== p.config.raceDate)
    )
      throw new Error('Conflict')
    await db.workouts.put(workoutSchema.parse(w))
  })
}
