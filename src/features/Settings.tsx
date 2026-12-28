import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, Trash2 } from 'lucide-react'
import { useApp, Button, Select, Modal } from '../ui'
import { PreferencesForm, Runner, Unit } from '../components/Fields'
import { WeekStart } from './Wizard'
import { settingsSchema, type Settings } from '../engine/model'
import { clearAll, saveSettings } from '../database/db'
import {
  type Backup,
  parseConfig,
  validateBackup,
  maxFile,
  restore,
  snapshot,
  json,
} from '../services/backup'
import { Install } from '../Pwa'
import { appVersion } from '../version'
function Storage() {
  const { t, run, today, settings, notify } = useApp()
  const nav = useNavigate()
  const [preview, setPreview] = useState<Backup>(),
    [persisted, setPersisted] = useState(false)
  useEffect(() => {
    navigator.storage
      ?.persisted?.()
      .then(setPersisted)
      .catch((e) => console.error(e))
  }, [])
  async function read(file: File) {
    try {
      if (file.size > maxFile) throw new Error('File too large')
      const raw = JSON.parse(await file.text())
      if (raw?.type === 'arpiji-plan')
        return nav('/plans/new', { state: { shared: parseConfig(raw, settings.profile) } })
      setPreview(validateBackup(raw))
    } catch {
      notify(t('invalidFile'))
    }
  }
  async function apply(replace: boolean) {
    if (!preview || (replace && !confirm(t('confirmReplace')))) return
    if (await run(() => restore(preview, replace))) {
      setPreview(undefined)
      nav('/')
    }
  }
  return (
    <section className="panel stack">
      <h2>{t('data')}</h2>
      <p>{t('warning')}</p>
      <Button
        onClick={() =>
          run(
            async () => json(JSON.stringify(await snapshot()), 'arpiji-backup-' + today + '.json'),
            t('ready'),
          )
        }
      >
        <Download />
        {t('backup')}
      </Button>
      <label>
        {t('import')}
        <input
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void read(file)
            e.target.value = ''
          }}
        />
      </label>
      {persisted ? (
        <p>{t('allowed')}</p>
      ) : (
        typeof navigator.storage?.persist === 'function' && (
          <Button
            onClick={() =>
              run(async () => {
                const ok = await navigator.storage.persist()
                setPersisted(ok)
                notify(t(ok ? 'allowed' : 'denied'))
              }, '')
            }
          >
            {t('storage')}
          </Button>
        )
      )}
      {preview && (
        <Modal title={t('summaryOf')} close={() => setPreview(undefined)}>
          <div className="stack">
            <p>{preview.exportedAt}</p>
            <p>
              {preview.plans.length} {t('plans')} · {preview.workouts.length} {t('workouts')} ·{' '}
              {preview.logs.length} {t('completed')} · {preview.records.length} {t('records')}
            </p>
            <p>{t('mergeInfo')}</p>
            <div className="row">
              <Button variant="primary" onClick={() => apply(false)}>
                {t('merge')}
              </Button>
              <Button variant="danger" onClick={() => apply(true)}>
                {t('replace')}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}
export default function SettingsPage() {
  const { t, settings, run, notify } = useApp()
  const nav = useNavigate()
  const [form, setForm] = useState(settings)
  const patch = (obj: Partial<Settings>) => setForm({ ...form, ...obj })
  function immediate(obj: Partial<Settings>) {
    patch(obj)
    void run(() => saveSettings({ ...settings, ...obj }), '')
  }
  return (
    <div className="stack">
      <h1>{t('settings')}</h1>
      <div className="columns settingsGrid">
        <div className="stack">
          <section className="stack panel">
            <Select
              label={t('language')}
              value={settings.lang}
              items={[
                ['en', 'English'],
                ['id', 'Bahasa Indonesia'],
              ]}
              onChange={(lang) => immediate({ lang })}
            />
            <Select
              label={t('theme')}
              value={settings.theme}
              items={(['system', 'light', 'dark'] as const).map((k) => [k, t(k)])}
              onChange={(theme) => immediate({ theme })}
            />
            <Unit value={settings.unit} change={(unit) => immediate({ unit })} />
            <WeekStart
              value={settings.weekStart}
              change={(weekStart) => immediate({ weekStart })}
            />
          </section>
          <form
            className="panel stack"
            onSubmit={(e) => {
              e.preventDefault()
              const parsed = settingsSchema.safeParse({
                ...settings,
                profile: form.profile,
                intensity: form.intensity,
                types: form.types,
              })
              if (parsed.success) void run(() => saveSettings(parsed.data))
              else notify(t('invalid'))
            }}
          >
            <h2>{t('profile')}</h2>
            <Runner
              value={form.profile}
              unit={settings.unit}
              change={(profile) => patch({ profile })}
            />
            <PreferencesForm value={form} change={patch} />
            <Button type="submit" variant="primary">
              {t('save')}
            </Button>
          </form>
        </div>
        <div className="stack">
          <Storage />
          <section className="panel stack">
            <h2>{t('app')}</h2>
            <p>{t('installHint')}</p>
            <Install />
            <p className="muted">
              {t('version')} {appVersion}
            </p>
          </section>
          <section className="panel stack">
            <h2>{t('privacy')}</h2>
            <p>{t('private')}</p>
            <Button
              variant="danger"
              onClick={() => {
                if (confirm(t('confirmClear')))
                  void run(async () => {
                    await clearAll()
                    nav('/')
                  })
              }}
            >
              <Trash2 />
              {t('clear')}
            </Button>
          </section>
        </div>
      </div>
    </div>
  )
}
