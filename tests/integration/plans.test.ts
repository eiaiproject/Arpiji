import 'fake-indexeddb/auto'
import { it, expect } from 'vitest'
import { initial } from '../../src/engine/calendar'
import { defaults } from '../../src/engine/model'
import { db, readDiary } from '../../src/database/db'
import {
  savePlan,
  changePlan,
  logWorkout,
  updateWorkout,
  duplicate,
  undo,
  removePlan,
} from '../../src/database/plans'
it('preserves actuals across edits, rescheduling, skipping, regeneration and duplication', async () => {
  const c = initial(defaults('id'), '2026-01-05', 'weekly')
  const id = await savePlan('A', c, undefined, 'mi')
  db.close()
  await db.open()
  const { plans, workouts, settings } = await readDiary()
  expect(settings.unit).toBe('mi')
  const w = workouts[0]
  await updateWorkout({ ...w, skipped: true })
  expect((await db.workouts.get(w.id))?.skipped).toBe(true)
  await undo(w)
  await expect(updateWorkout({ ...w, date: c.start })).rejects.toThrow()
  await logWorkout(w, { meters: 2026, seconds: 777, date: w.date, notes: 'good', hr: 0, rpe: 4 })
  await savePlan('Edited', { ...c, weeks: 12 }, plans[0])
  expect(await db.workouts.get(w.id)).toEqual(w)
  expect((await db.logs.get(w.id))?.meters).toBe(2026)
  const other = await duplicate(plans[0])
  await changePlan((await db.plans.get(other))!, { status: 'active' })
  expect(await db.plans.where({ status: 'active' }).count()).toBe(1)
  await removePlan(id)
  expect(await db.logs.count()).toBe(0)
})
