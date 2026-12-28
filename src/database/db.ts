import Dexie, { type Table } from 'dexie'
import { type Plan, type Workout, type Log, type RecordEntry, type Settings } from '../engine/model'
import { defaults } from '../engine/defaults'
export class Diary extends Dexie {
  plans!: Table<Plan, string>
  workouts!: Table<Workout, string>
  logs!: Table<Log, string>
  records!: Table<RecordEntry, string>
  settings!: Table<Settings, string>
  constructor(name = 'arpiji') {
    super(name)
    this.version(1).stores({
      plans: 'id,status,updated',
      workouts: 'id,planId,date',
      logs: 'id,planId,date',
      settings: '',
    })
    this.version(2)
      .stores({ records: 'id,date', workouts: 'id,planId,date,[planId+date]' })
      .upgrade(async (tx) => {
        const table = tx.table('settings')
        const old = await table.get('prefs')
        if (old) {
          const { settingsSchema } = await Dexie.waitFor(import('../engine/model'))
          await table.put(settingsSchema.parse({ ...defaults('en'), ...old }), 'prefs')
        }
      })
  }
}
export const db = new Diary()
export async function readDiary(database = db) {
  const data = await database.transaction('r', database.tables, async () => {
    const [plans, workouts, logs, records, settings] = await Promise.all([
      database.plans.orderBy('updated').reverse().toArray(),
      database.workouts.orderBy('date').toArray(),
      database.logs.orderBy('date').reverse().toArray(),
      database.records.orderBy('date').reverse().toArray(),
      database.settings.get('prefs'),
    ])
    return { plans, workouts, logs, records, settings: settings ?? defaults(navigator.language) }
  })
  return data
}
export type Data = Awaited<ReturnType<typeof readDiary>>
export async function saveSettings(s: Settings) {
  const { settingsSchema } = await import('../engine/model')
  return db.settings.put(settingsSchema.parse(s), 'prefs')
}
export function clearAll() {
  return db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) await table.clear()
  })
}
