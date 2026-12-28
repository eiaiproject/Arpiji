import { useState, useRef } from 'react'
import { Activity, Download, Copy } from 'lucide-react'
import { Button, Field, Select, useApp } from '../ui'
import { calendarFile } from '../services/ical'
import { json, download, sharedPayload, linkFor } from '../services/backup'
import { clock } from '../engine/units'
import { dates } from '../engine/calendar'
import { type Plan, type Workout, type Log } from '../engine/model'
import { summarize } from './summary'
import { guidance } from './Workout'
const sizes = { story: [1080, 1920], square: [1080, 1080], landscape: [1920, 1080] }
type Scope = 'whole' | 'week' | 'session'
type Layout = 'weekSummary' | 'weekProgress' | 'raceSummary' | 'planSummary'
type WeekSummary = ReturnType<typeof summarize>['byWeek'][number]
function selectedRows(scope: Scope, rows: Workout[], week: WeekSummary, chosen?: Workout) {
  if (scope === 'whole') return rows
  if (scope === 'week') return week.scheduled
  return chosen ? [chosen] : []
}
function dayDistance(
  w: Workout | undefined,
  log: Log | null | undefined,
  actual: boolean,
  dist: (m: number) => string,
) {
  if (!w) return ''
  if (!actual) return dist(w.meters)
  return log ? dist(log.meters) : '–'
}
export default function Export({ p, index }: Readonly<{ p: Plan; index: number }>) {
  const { t, workouts, logs, dist, scale, unit, date, run } = useApp()
  const [scope, setScope] = useState<Scope>('week'),
    [time, setTime] = useState('')
  const [id, setId] = useState(''),
    [size, setSize] = useState<keyof typeof sizes>('square')
  const [layout, setLayout] = useState<Layout>('weekSummary')
  const [width, height] = sizes[size]
  const ref = useRef<HTMLDivElement>(null)
  const { byWeek, rows, entries, total, peak } = summarize(p, workouts, logs)
  const week = byWeek[index]
  const chosen = week.scheduled.find((s) => s.id === id) ?? week.scheduled[0]
  const selected = selectedRows(scope, rows, week, chosen)
  const link = linkFor(p.config)
  function ics() {
    const file = calendarFile(selected, time, (w) => [
      t(w.kind) + ' · ' + dist(w.meters),
      [
        clock(w.seconds, true),
        guidance(w, scale, unit),
        t(`${w.kind}Aim`),
        ...w.steps.map((s) => t(s.part) + ' ' + s.reps + ' × ' + clock(s.seconds)),
      ].join('\n'),
    ])
    download(new Blob([file], { type: 'text/calendar;charset=utf-8' }), 'arpiji.ics')
  }
  async function png() {
    const { toBlob } = await import('html-to-image')
    await document.fonts.ready
    const blob = await toBlob(ref.current!, { pixelRatio: 1, width, height })
    if (!blob) throw new Error('No image')
    download(blob, 'arpiji-' + layout + '.png')
  }
  const weekly = layout === 'weekSummary' || layout === 'weekProgress'
  const actual = layout === 'weekProgress'
  let posterMeters: number
  if (weekly) posterMeters = actual ? week.actual.meters : week.planned.meters
  else if (layout === 'raceSummary') posterMeters = p.config.raceMeters
  else posterMeters = total.meters
  return (
    <details className="panel">
      <summary>{t('export')}</summary>
      <div className="stack">
        <h3>{t('calendar')}</h3>
        <div className="fields">
          <Select
            label={t('scope')}
            value={scope}
            onChange={setScope}
            items={(['whole', 'week', 'session'] as const).map((k) => [k, t(k)])}
          />
          {scope === 'session' && chosen && (
            <Select
              label={t('session')}
              value={chosen.id}
              onChange={setId}
              items={week.scheduled.map((w) => [w.id, date(w.date) + ' · ' + t(w.kind)])}
            />
          )}
          <Field
            label={t('time')}
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        <small>{t('allDay')}</small>
        {selected.length ? (
          <Button onClick={() => run(() => ics(), t('ready'))}>
            <Download />
            {t('ical')}
          </Button>
        ) : (
          <p>{t('notAvailable')}</p>
        )}
        <h3>PNG</h3>
        <div className="fields">
          <Select
            label={t('layout')}
            value={layout}
            onChange={setLayout}
            items={(['weekSummary', 'weekProgress', 'raceSummary', 'planSummary'] as const)
              .filter((k) => k !== 'raceSummary' || p.config.mode === 'race')
              .map((k) => [k, t(k)])}
          />
          <Select
            label={t('size')}
            value={size}
            onChange={setSize}
            items={(['story', 'square', 'landscape'] as const).map((k) => [
              k,
              t(k) + ' · ' + sizes[k].join(' × '),
            ])}
          />
        </div>
        <Button onClick={() => run(png, t('ready'))}>
          <Download />
          {t('image')}
        </Button>
        <h3>{t('share')}</h3>
        <p>{t('shareInfo')}</p>
        {link && (
          <>
            <Field label={t('share')} readOnly value={link} onFocus={(e) => e.target.select()} />
            {navigator.clipboard && (
              <Button onClick={() => run(() => navigator.clipboard.writeText(link), t('copied'))}>
                <Copy />
                {t('copy')}
              </Button>
            )}
          </>
        )}
        <Button
          onClick={() => run(() => json(sharedPayload(p.config), 'arpiji-plan.json'), t('ready'))}
        >
          <Download />
          {t('config')}
        </Button>
        <div className="posterWrap" aria-hidden="true">
          <div className="poster" style={{ width, height }} ref={ref}>
            <div className="brand">
              <Activity />
              ARPIJI
            </div>
            <h2>{t(layout)}</h2>
            <p>
              {weekly
                ? date(week.start) + ' / ' + date(week.end)
                : p.config.start + ' / ' + p.weeks.at(-1)!.end}
            </p>
            <div className="stat">{dist(posterMeters)}</div>
            {weekly ? (
              dates(week.start, week.end).map((d) => {
                const w = week.scheduled.find((a) => a.date === d),
                  l = w ? entries.get(w.id) : null
                return (
                  <div key={d} className="spread">
                    <span>{date(d)}</span>
                    <strong>{w ? t(w.kind) : t('rested')}</strong>
                    <span>{dayDistance(w, l, actual, dist)}</span>
                  </div>
                )
              })
            ) : (
              <>
                <p>
                  {t('done')} · {entries.size} / {rows.length}
                </p>
                <p>
                  {t('peakDistance')} · {dist(peak)}
                </p>
                <p>
                  {t('duration')} · {clock(total.seconds, true)}
                </p>
                {layout === 'raceSummary' && (
                  <p>
                    {t('raceDate')} · {p.config.raceDate}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </details>
  )
}
