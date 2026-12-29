import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CalendarRange, Flag, Check, ChevronRight, TriangleAlert } from 'lucide-react'
import { Button, Field, Numeric, Select, useApp } from '../ui'
import { initial, shift, diff, first, weekday } from '../engine/calendar'
import {
  configSchema,
  running,
  type Config,
  type Plan,
  type Settings,
  type Workout,
} from '../engine/model'
import { assess, generate, type Draft } from '../engine/generate'
import { sum } from '../engine/workout'
import { clock } from '../engine/units'
import {
  Distance,
  Time,
  Unit,
  Runner,
  PreferencesForm,
  RaceDistance,
  factor,
} from '../components/Fields'
import { savePlan } from '../database/plans'
const labels = ['goal', 'target', 'profile', 'availability', 'preferences', 'review'] as const
export function dayName(lang: string, d: number) {
  return new Date(2024, 0, 7 + d).toLocaleDateString(lang, { weekday: 'long' })
}
export function WeekStart({
  value,
  change,
}: Readonly<{ value: 0 | 1; change: (n: 0 | 1) => void }>) {
  const { lang, t } = useApp()
  return (
    <Select
      label={t('weekStart')}
      value={String(value)}
      items={['1', '0'].map((s) => [s, dayName(lang, +s)])}
      onChange={(s) => change(+s as 0 | 1)}
    />
  )
}
type FormProps = Readonly<{ c: Config; patch: (change: Partial<Config>) => void }>
function Availability({ c, patch }: FormProps) {
  const { lang, t } = useApp()
  const order = c.days.map((_, i) => (i + c.weekStart) % 7)
  return (
    <>
      <div className="fields">
        <WeekStart value={c.weekStart} change={(weekStart) => patch({ weekStart })} />
        <Select
          label={t('longDay')}
          value={String(c.longDay)}
          items={order.map((d) => [String(d), dayName(lang, d)])}
          onChange={(v) => patch({ longDay: Number(v) })}
        />
      </div>
      {order.map((d) => {
        const day = c.days[d]
        const set = (a: Partial<typeof day>) =>
          patch({ days: c.days.map((v, i) => (i === d ? { ...v, ...a } : v)) })
        return (
          <fieldset key={d} className="day">
            <Select
              label={dayName(lang, d)}
              value={day.state}
              items={(['available', 'rest', 'busy'] as const).map((k) => [k, t(k)])}
              onChange={(state) =>
                set({ state, limit: day.limit >= 300 && day.limit <= 86400 ? day.limit : 5400 })
              }
            />
            {day.state === 'available' && (
              <>
                <Numeric
                  label={t('limitLabel')}
                  min={5}
                  max={1440}
                  step={1}
                  value={day.limit / 60}
                  required
                  change={(v) => set({ limit: v * 60 })}
                />
                <label>
                  <input
                    type="checkbox"
                    checked={day.quality}
                    onChange={(e) => set({ quality: e.target.checked })}
                  />
                  {t('quality')}
                </label>
              </>
            )}
          </fieldset>
        )
      })}
    </>
  )
}
function planEnd(c: Config) {
  if (!c.start) return ''
  if (c.mode === 'weekly' && c.endDate) return c.endDate
  return shift(first(c.start, c.weekStart), (c.weeks - 1) * 7 + 6)
}
function planEndMax(c: Config) {
  return c.start ? shift(first(c.start, c.weekStart), 51 * 7 + 6) : undefined
}
function clampEnd(end: string, start: string, max: string) {
  if (end < start) return start
  if (end > max) return max
  return end
}
function normalize(c: Config): Config {
  if (c.mode !== 'weekly' || !c.start) return c
  const base = first(c.start, c.weekStart)
  const max = shift(base, 51 * 7 + 6)
  const end = c.endDate ?? planEnd(c)
  const endDate = clampEnd(end, c.start, max)
  const weeks = Math.floor(diff(endDate, base) / 7) + 1
  return c.weeks === weeks && c.endDate === endDate ? c : { ...c, weeks, endDate }
}
function changeStart(c: Config, start: string): Partial<Config> {
  if (!start || c.mode !== 'weekly') return { start }
  const end = c.endDate ?? planEnd(c)
  if (!end) return { start }
  const base = first(start, c.weekStart)
  const max = shift(base, 51 * 7 + 6)
  const span = Math.floor(diff(end, base) / 7) + 1
  return end >= start && end <= max && span >= 1 && span <= 52
    ? { start, weeks: span, endDate: end }
    : { start, endDate: shift(base, (c.weeks - 1) * 7 + 6) }
}
function changeEnd(c: Config, end: string): Partial<Config> {
  if (!end || !c.start || c.mode !== 'weekly') return {}
  const base = first(c.start, c.weekStart)
  const max = shift(base, 51 * 7 + 6)
  const endDate = clampEnd(end, c.start, max)
  const weeks = Math.floor(diff(endDate, base) / 7) + 1
  return { weeks, endDate }
}
function Target({ c, patch, unit }: FormProps & Readonly<{ unit: Settings['unit'] }>) {
  const { t } = useApp()
  const race = c.mode === 'race',
    scale = factor(unit)
  return (
    <div className="fields">
      <Field
        required
        label={t('start')}
        type="date"
        min="1900-01-01"
        max="2200-01-01"
        value={c.start}
        onChange={(e) => patch(changeStart(c, e.target.value))}
      />
      {race ? (
        <>
          <Field
            required
            label={t('raceDate')}
            type="date"
            min={c.start ? shift(c.start, 1) : undefined}
            max={c.start ? shift(c.start, 364) : undefined}
            value={c.raceDate}
            onChange={(e) => patch({ raceDate: e.target.value })}
          />
          <RaceDistance
            value={c.raceMeters}
            unit={unit}
            change={(raceMeters) => patch({ raceMeters })}
          />
          <Select
            label={t('raceGoal')}
            items={(['finish', 'improve', 'best'] as const).map((k) => [k, t(k)])}
            value={c.goal}
            onChange={(goal) => patch({ goal })}
          />
          <Time
            label={t('targetTime')}
            long
            value={c.targetTime}
            change={(targetTime) => patch({ targetTime })}
          />
          <Time
            label={t('targetPace') + ' /' + unit}
            value={c.raceMeters ? (c.targetTime * scale) / c.raceMeters : 0}
            change={(v) => patch({ targetTime: Math.round((v * c.raceMeters) / scale) })}
          />
          {c.start && c.raceDate && (
            <p>
              {t('weeks')} · {Math.ceil((diff(c.raceDate, c.start) + 1) / 7)}
            </p>
          )}
        </>
      ) : (
        <>
          <Field
            required
            label={t('end')}
            type="date"
            min={c.start || undefined}
            max={planEndMax(c)}
            value={planEnd(c)}
            onChange={(e) => patch(changeEnd(c, e.target.value))}
          />
          <Select
            label={t('target')}
            value={c.target}
            items={(['distance', 'duration', 'frequency', 'distFreq', 'timeFreq'] as const).map(
              (k) => [k, t(k)],
            )}
            onChange={(target) =>
              patch({
                target,
                meters: c.meters > 0 ? c.meters : 15000,
                seconds: c.seconds > 0 ? c.seconds : 7200,
                runs: c.runs || 3,
              })
            }
          />
          {['distance', 'distFreq'].includes(c.target) && (
            <Distance
              label={t('distance')}
              required
              value={c.meters}
              unit={unit}
              change={(meters) => patch({ meters })}
            />
          )}
          {['duration', 'timeFreq'].includes(c.target) && (
            <Numeric
              label={t('duration') + ' (' + t('minutes') + ')'}
              required
              value={c.seconds / 60}
              min={1}
              max={10080}
              step={1}
              change={(a) => patch({ seconds: a * 60 })}
            />
          )}
          <label>
            <input
              type="checkbox"
              checked={c.repeat}
              onChange={(e) => patch({ repeat: e.target.checked })}
            />
            {t('repeat')}
          </label>
        </>
      )}
      {(race || ['frequency', 'distFreq', 'timeFreq'].includes(c.target)) && (
        <Numeric
          label={t('frequency')}
          min={1}
          max={7}
          step={1}
          required
          value={c.runs}
          change={(runs) => patch({ runs })}
        />
      )}
    </div>
  )
}
export function objective(
  c: Config,
  t: ReturnType<typeof useApp>['t'],
  dist: (m: number) => string,
) {
  if (c.mode === 'race')
    return (
      dist(c.raceMeters) +
      ' · ' +
      t(c.goal) +
      (c.targetTime ? ' · ' + clock(c.targetTime, true) : '')
    )
  const parts = []
  if (['distance', 'distFreq'].includes(c.target)) parts.push(dist(c.meters))
  if (['duration', 'timeFreq'].includes(c.target)) parts.push(clock(c.seconds, true))
  if (['frequency', 'distFreq', 'timeFreq'].includes(c.target))
    parts.push(t('frequency') + ' ' + c.runs)
  return parts.join(' · ')
}
function applyChange(c: Config, change: Partial<Config>, settings: Settings, today: string) {
  if (!change.mode || change.mode === c.mode) return normalize({ ...c, ...change })
  const safe = initial(settings, today, change.mode)
  const next = { ...c, ...change }
  if (next.mode === 'race') delete next.endDate
  const parsed = configSchema.safeParse(next)
  if (parsed.success) return normalize(next)
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof Config
    if (Object.hasOwn(safe, key)) Object.assign(next, { [key]: safe[key] })
  }
  return normalize(next)
}
function keepPastAllowed(
  c: Config,
  old: Plan | undefined,
  draft: Draft | null,
  workouts: Workout[],
  completedIds: Set<string>,
  today: string,
) {
  if (!old || !draft) return false
  if (c.start !== old.config.start || c.start >= today) return false
  if ((draft.weeks.at(-1)?.end ?? '') < today) return false
  return workouts
    .filter((w) => w.planId === old.id && w.date < today && !completedIds.has(w.id))
    .every(
      (w) =>
        c.days[weekday(w.date)].state === 'available' && w.seconds <= c.days[weekday(w.date)].limit,
    )
}
function initialStep(imported: Config | undefined, preset: string | null) {
  if (imported) return 5
  if (preset) return 1
  return 0
}
function nextLabel(step: number, editing: boolean): 'next' | 'regenerate' | 'generate' {
  if (step < 5) return 'next'
  return editing ? 'regenerate' : 'generate'
}
export default function Wizard({ imported }: Readonly<{ imported?: Config }>) {
  const { t, today, settings, plans, lang, run, workouts, logs } = useApp()
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const old = plans.find((p) => p.id === id)
  const preset = params.get('mode')
  const [step, setStep] = useState(initialStep(imported, preset))
  const [unit, setUnit] = useState(settings.unit)
  const [busy, setBusy] = useState(false)
  const [future, setFuture] = useState(false)
  const [c, setC] = useState(
    () =>
      old?.config ?? imported ?? initial(settings, today, preset === 'race' ? 'race' : 'weekly'),
  )
  const [name, setName] = useState(old?.name ?? '')
  const [error, setError] = useState('')
  const patch = (change: Partial<Config>) => {
    setC(applyChange(c, change, settings, today))
    setError('')
  }
  const draft = useMemo(
    () => (step === 5 && configSchema.safeParse(c).success ? generate(c) : null),
    [c, step],
  )
  const completedIds = new Set(logs.filter((l) => l.planId === id).map((l) => l.id))
  const completed = workouts.filter((w) => completedIds.has(w.id))
  const raceBlocked =
    c.mode === 'race' && completed.some((w) => w.date === c.raceDate && w.kind !== 'race')
  const canKeepPast = keepPastAllowed(c, old, draft, workouts, completedIds, today)
  const totals =
    draft?.weeks.map(
      (w) =>
        sum(
          draft.sessions.filter(
            (s) => s.date >= w.start && s.date <= w.end && s.kind !== 'race' && running(s.kind),
          ),
        ).meters,
    ) ?? []
  const move = (n: number) => {
    setStep(n)
    setError('')
    window.scrollTo(0, 0)
    requestAnimationFrame(() => document.querySelector<HTMLElement>('#wizardTitle')?.focus())
  }
  const dist = (m: number) => Number((m / factor(unit)).toFixed(2)) + ' ' + unit
  const suggested =
    t(c.mode === 'race' ? 'racePlan' : 'weekly') +
    ' · ' +
    (c.mode === 'race' ? dist(c.raceMeters) : c.start)
  if (id && !old) return <h1>{t('notFound')}</h1>
  async function next() {
    if (step === 1 && c.mode === 'race' && (c.raceMeters < 100 || c.targetTime > 604800))
      return setError(t('invalid'))
    if (step === 3) {
      const issue = assess(c).errors[0]
      if (issue) return setError(t(issue))
    }
    if (step < 5) return move(step + 1)
    if (!draft || draft.errors.length || raceBlocked) return setError(t('invalid'))
    if (old && !confirm(t('keep'))) return
    setBusy(true)
    await run(async () => {
      const pid = await savePlan(
        name.trim() || suggested,
        normalize(c),
        old,
        unit,
        canKeepPast && future ? today : undefined,
      )
      nav('/plans/' + pid, { replace: true })
    })
    setBusy(false)
  }
  return (
    <form
      key={step}
      className="wizard stack panel"
      onSubmit={(e) => {
        e.preventDefault()
        void next()
      }}
    >
      <div className="spread">
        <span className="muted">{old ? t('edit') : t('newPlan')}</span>
        <span>
          {t('step')} {step + 1} / 6
        </span>
      </div>
      <progress value={step + 1} max={6} aria-label={t('step')} />
      <h1 id="wizardTitle" tabIndex={-1}>
        {t(labels[step])}
      </h1>
      {step === 0 &&
        (['weekly', 'race'] as const).map((mode, i) => {
          const Icon = i ? Flag : CalendarRange
          return (
            <button
              type="button"
              key={mode}
              className="choice row"
              aria-pressed={mode === c.mode}
              onClick={() => patch({ mode })}
            >
              <Icon />
              <span className="grow">
                <strong>{t(i ? 'racePlan' : 'weekly')}</strong>
                <small>{t(i ? 'raceHint' : 'weeklyHint')}</small>
              </span>
              {mode === c.mode && <Check />}
            </button>
          )
        })}
      {step === 1 && (
        <>
          <Unit value={unit} change={setUnit} />
          <Target c={c} patch={patch} unit={unit} />
        </>
      )}
      {step === 2 && (
        <Runner
          value={c.profile}
          unit={unit}
          change={(profile) =>
            patch({
              profile,
              ...(profile.level !== c.profile.level
                ? {
                    types:
                      profile.level === 'beginner'
                        ? ['easy', 'walk', 'long', 'recovery']
                        : ['easy', 'long', 'recovery', 'tempo', 'interval'],
                  }
                : {}),
            })
          }
        />
      )}
      {step === 3 && <Availability c={c} patch={patch} />}
      {step === 4 && <PreferencesForm value={c} change={patch} />}
      {step === 5 && (
        <>
          <Field
            label={t('name')}
            value={name}
            placeholder={suggested}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
          />
          {canKeepPast && (
            <label>
              <input
                type="checkbox"
                checked={future}
                onChange={(e) => setFuture(e.target.checked)}
              />
              {t('future')}
            </label>
          )}
          {raceBlocked && (
            <p className="error" role="alert">
              {t('restConflict')}
            </p>
          )}
          <dl>
            {[
              [t('goal'), objective(c, t, dist)],
              [t('profile'), t(c.profile.level) + ' · ' + dist(c.profile.base)],
              [
                t('training'),
                c.start +
                  ' / ' +
                  (c.mode === 'race' ? c.raceDate : (draft?.weeks.at(-1)?.end ?? '')) +
                  ' · ' +
                  (draft?.weeks.length ?? 0) +
                  ' ' +
                  t('weeks'),
              ],
              ...(['available', 'rest'] as const).map((k) => [
                t(k),
                c.days.flatMap((d, i) => (d.state === k ? [dayName(lang, i)] : [])).join(', ') ||
                  '–',
              ]),
              [t('longDay'), dayName(lang, c.longDay)],
              [t('initial'), dist(totals[0] || 0)],
              [t('peakDistance'), dist(Math.max(0, ...totals))],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {draft ? (
            [...draft.errors, ...draft.warnings].map((k) => (
              <p key={k} className="warning">
                <TriangleAlert />
                {t(k)}
              </p>
            ))
          ) : (
            <p role="alert">{t('invalid')}</p>
          )}
          <p className="muted">{t('disclaimer')}</p>
        </>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="spread">
        <Button onClick={() => (step ? move(step - 1) : nav('/plans'))}>
          {step ? t('back') : t('cancel')}
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={busy || (step === 5 && (!draft || !!draft.errors.length || raceBlocked))}
        >
          {t(nextLabel(step, !!old))}
          {step < 5 && <ChevronRight />}
        </Button>
      </div>
    </form>
  )
}
