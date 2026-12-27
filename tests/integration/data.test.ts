import 'fake-indexeddb/auto'
import { Dexie } from 'dexie'
import { expect, it } from 'vitest'
import { db, clearAll, Diary } from '../../src/database/db'
import { savePlan } from '../../src/database/plans'
import {
  validateBackup,
  decodeLink,
  parseConfig,
  sharedPayload,
  snapshot,
  restore,
} from '../../src/services/backup'
import { calendarFile } from '../../src/services/ical'
import { initial } from '../../src/engine/calendar'
import { defaults } from '../../src/engine/model'
const c = initial(defaults('en'), '2026-01-05', 'weekly')
it('validates backup references, merges without duplicates and replaces atomically', async () => {
  await clearAll()
  await savePlan('Sample', c)
  const data = await snapshot()
  expect(validateBackup(data)).toEqual(data)
  expect(() => validateBackup({ ...data, version: 3 })).toThrow()
  expect(() => validateBackup({ ...data, plans: [] })).toThrow()
  expect(() => validateBackup({ ...data, logs: [{ meters: -4 }] })).toThrow()
  await restore(data, false)
  expect(await db.plans.count()).toBe(1)
  await clearAll()
  await restore(data, true)
  expect(await db.workouts.count()).toBe(data.workouts.length)
  const v1 = { ...data, version: 1, records: undefined }
  delete v1.records
  expect(validateBackup(v1).records).toEqual([])
  const ics = calendarFile([data.workouts[0]], '', () => ['A, B;', 'é'.repeat(90) + '\nHello'])
  expect(ics).toContain('SUMMARY:A\\, B\\;')
  expect(ics).toContain('DTSTART;VALUE=DATE:')
  expect(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75)).toBe(true)
  expect(calendarFile([data.workouts[0]], '09:00', () => ['A', 'B'])).toContain('T090000')
})
it('shares no profile and rejects oversized links', () => {
  const raw = sharedPayload(c)
  expect(raw).not.toContain('profile')
  expect(parseConfig(JSON.parse(raw), c.profile)).toEqual(c)
  expect(decodeLink('#plan=' + btoa(raw).replace(/=+$/, ''), c.profile)).toEqual(c)
  expect(() => decodeLink('#plan=' + 'a'.repeat(2500), c.profile)).toThrow()
})
it('migrates earlier preferences without resetting language', async () => {
  const v1 = new Dexie('upgrade')
  v1.version(1).stores({ settings: '' })
  await v1.table('settings').put({ lang: 'id' }, 'prefs')
  v1.close()
  const after = new Diary('upgrade')
  expect((await after.settings.get('prefs'))?.lang).toBe('id')
  expect((await after.settings.get('prefs'))?.theme).toBe('system')
  await after.delete()
})
