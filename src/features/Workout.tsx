import { useState } from 'react'
import { Check, CalendarClock, Undo2 } from 'lucide-react'
import { Button, Field, Modal, Numeric, Select, useApp } from '../ui'
import { average, clock, formatPace } from '../engine/units'
import {
  kinds,
  running,
  hard,
  type Plan,
  type Workout,
  type Log,
  type Session,
} from '../engine/model'
import { weekday, diff } from '../engine/calendar'
import { compose } from '../engine/workout'
import { logWorkout, undo, updateWorkout } from '../database/plans'
import { Time, Distance } from '../components/Fields'
export function guidance(w: Session, scale: number, unit: string) {
  return (
    (w.pace ? w.pace.map((v) => formatPace(v, scale)).join('–') + ' /' + unit + ' · ' : '') +
    'RPE ' +
    w.rpe.join('–')
  )
}
export const status = (w: Workout, l?: Log) =>
  l ? 'completed' : w.skipped ? 'skipped' : w.date !== w.original.date ? 'rescheduled' : 'planned'
type Props = {
  plan: Plan
  workout: Workout
  close: () => void
  moveTo?: string
  record?: boolean
  history?: boolean
}
export default function WorkoutDialog({
  plan: p,
  workout: w,
  close,
  moveTo,
  record,
  history,
}: Props) {
  const { logs, t, dist, today, unit, scale, workouts, run, date } = useApp()
  const log = logs.find((l) => l.id === w.id)
  const [mode, setMode] = useState<'view' | 'record' | 'edit' | 'move'>(
    moveTo ? 'move' : record ? 'record' : 'view',
  )
  const [when, setWhen] = useState(moveTo || w.date)
  const [kind, setKind] = useState(w.kind)
  const [m, setM] = useState(log?.meters ?? w.meters)
  const [s, setS] = useState(log?.seconds ?? w.seconds)
  const [notes, setNotes] = useState(w.notes)
  const [actual, setActual] = useState({
    notes: log?.notes ?? '',
    hr: log?.hr ?? 0,
    rpe: log?.rpe ?? w.rpe[0],
    date: log?.date ?? (w.date < today ? w.date : today),
  })
  const [error, setError] = useState('')
  async function commit(fn: () => Promise<unknown>) {
    if (await run(fn)) close()
  }
  function update(next: Workout) {
    const day = p.config.days[weekday(next.date)]
    const others = workouts.filter((a) => a.planId === p.id && a.id !== w.id)
    if (
      !day ||
      day.state !== 'available' ||
      others.some((a) => a.date === next.date) ||
      next.date < p.config.start ||
      next.date > p.weeks.at(-1)!.end
    )
      return setError(t('restConflict') + ' ' + t('conflict'))
    if (
      next.kind !== 'race' &&
      p.config.mode === 'race' &&
      next.date >= p.config.raceDate &&
      next.date !== w.date
    )
      return setError(t('conflict'))
    if (next.seconds > day.limit && next.kind !== 'race') return setError(t('limit'))
    if (
      hard(next.kind) &&
      others.some((a) => !a.skipped && hard(a.kind) && Math.abs(diff(a.date, next.date)) <= 1) &&
      !confirm(t('recoveryGap'))
    )
      return
    void commit(() => updateWorkout(next))
  }
  function save() {
    if (mode === 'record')
      void commit(() => logWorkout(w, { ...actual, meters: running(w.kind) ? m : 0, seconds: s }))
    else if (mode === 'move') update({ ...w, date: when, notes })
    else
      update({ ...w, ...compose(w.date, kind, running(kind) ? m : 0, s, p.config.profile), notes })
  }
  const edit = mode === 'edit',
    logging = mode === 'record'
  return (
    <Modal title={t(w.kind)} close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <div className="spread">
          <strong>{date(w.date)}</strong>
          <span>{t(status(w, log))}</span>
        </div>
        {mode === 'view' ? (
          <>
            <div>
              <div className="stat">
                {running(w.kind) && dist(w.meters) + ' · '}
                {clock(w.seconds, true)}
              </div>
              <small>{guidance(w, scale, unit)}</small>
            </div>
            <p>{t(`${w.kind}Aim`)}</p>
            <dl>
              {w.steps.map((a) => (
                <div key={a.part}>
                  <dt>{t(a.part)}</dt>
                  <dd>
                    {a.reps > 1 ? a.reps + ' × ' : ''}
                    {clock(a.seconds)} {a.meters > 0 && '· ' + dist(a.meters)}
                  </dd>
                </div>
              ))}
            </dl>
            {w.steps.some((a) => a.reps > 1) && <small>{t('repeatSteps')}</small>}
            {w.notes && <p>{w.notes}</p>}
            {log && (
              <>
                <h3>{t('actual')}</h3>
                <p>
                  {date(log.date)} · {dist(log.meters)} · {clock(log.seconds, true)} ·{' '}
                  {average(log.meters, log.seconds, scale)} /{unit} · RPE {log.rpe}{' '}
                  {log.hr > 0 && ' · ' + log.hr + ' bpm'}
                </p>
                <p>{log.notes}</p>
              </>
            )}
            <div className="dialogActions">
              {!w.skipped && (
                <Button variant="primary" onClick={() => setMode('record')}>
                  <Check />
                  {t(log ? 'logEdit' : 'record')}
                </Button>
              )}
              {history ? null : log || w.skipped ? (
                <Button
                  onClick={() => {
                    if (!log || confirm(t('confirmUndo'))) void commit(() => undo(w))
                  }}
                >
                  <Undo2 />
                  {t('undo')}
                </Button>
              ) : (
                <>
                  <Button onClick={() => setMode('edit')}>{t('edit')}</Button>
                  {w.kind !== 'race' && (
                    <Button onClick={() => setMode('move')}>
                      <CalendarClock />
                      {t('move')}
                    </Button>
                  )}
                  <Button onClick={() => commit(() => updateWorkout({ ...w, skipped: true }))}>
                    {t('skip')}
                  </Button>
                  <Button onClick={() => update({ ...w, ...w.original })}>{t('original')}</Button>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <h3>{t(logging ? 'record' : edit ? 'edit' : 'move')}</h3>
            {mode === 'move' ? (
              <Field
                required
                type="date"
                label={t('date')}
                min={p.config.start}
                max={p.weeks.at(-1)!.end}
                value={when}
                onChange={(e) => setWhen(e.target.value)}
              />
            ) : (
              <>
                {edit && kind !== 'race' && (
                  <Select
                    label={t('type')}
                    value={kind}
                    items={kinds.filter((k) => k !== 'race').map((k) => [k, t(k)])}
                    onChange={setKind}
                  />
                )}
                <div className="fields">
                  {running(kind) && (
                    <Distance
                      required
                      label={t('distance')}
                      value={m}
                      change={(v) => {
                        setM(v)
                        if (edit && w.meters) setS(Math.round((w.seconds * v) / w.meters))
                      }}
                    />
                  )}
                  <Time label={t('duration')} value={s} long required change={setS} />
                </div>
                {logging && (
                  <>
                    <p>
                      {t('pace')} · {average(m, s, scale)} /{unit}
                    </p>
                    <Field
                      required
                      type="date"
                      label={t('date')}
                      max={today}
                      value={actual.date}
                      onChange={(e) => setActual({ ...actual, date: e.target.value })}
                    />
                    <div className="fields">
                      <Numeric
                        label={t('rpe')}
                        required
                        min={1}
                        max={10}
                        step={1}
                        value={actual.rpe}
                        change={(rpe) => setActual({ ...actual, rpe })}
                      />
                      <Numeric
                        label={t('hr')}
                        max={260}
                        step={1}
                        value={actual.hr}
                        change={(hr) => setActual({ ...actual, hr })}
                      />
                    </div>
                  </>
                )}
              </>
            )}
            <label>
              {t('notes')}
              <textarea
                maxLength={2000}
                value={logging ? actual.notes : notes}
                onChange={(e) =>
                  logging
                    ? setActual({ ...actual, notes: e.target.value })
                    : setNotes(e.target.value)
                }
              />
            </label>
            <Button type="submit" variant="primary">
              {t('save')}
            </Button>
          </>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
