import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LineChart,
  Line,
} from 'recharts'
import { Plus, Trash2 } from 'lucide-react'
import { Button, Select, Field, useApp, Modal } from '../ui'
import { Time, Distance } from '../components/Fields'
import { average, clock } from '../engine/units'
import { filters, stats, type Period } from '../engine/progress'
import { db } from '../database/db'
import { recordSchema } from '../engine/model'
import WorkoutDialog from './Workout'
function Records() {
  const { records, t, run, today, dist } = useApp()
  const [open, setOpen] = useState(false),
    [meters, setMeters] = useState(0),
    [seconds, setSeconds] = useState(0),
    [date, setDate] = useState(today),
    [notes, setNotes] = useState('')
  const best = records.filter(
    (r) => !records.some((a) => a.meters === r.meters && a.seconds < r.seconds),
  )
  return (
    <section className="stack panel">
      <div className="spread">
        <h2>{t('records')}</h2>
        <Button onClick={() => setOpen(true)}>
          <Plus />
          {t('addRecord')}
        </Button>
      </div>
      {best.map((r) => (
        <div className="spread" key={r.id}>
          <div>
            <strong>
              {dist(r.meters)} · {clock(r.seconds, true)}
            </strong>
            <small className="block">
              {r.date} {r.notes}
            </small>
          </div>
          <Button
            aria-label={t('delete')}
            variant="ghost"
            onClick={() => {
              if (confirm(t('confirmRecord'))) void run(() => db.records.delete(r.id))
            }}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      {open && (
        <Modal title={t('addRecord')} close={() => setOpen(false)}>
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault()
              if (
                await run(() =>
                  db.records.add(
                    recordSchema.parse({ id: crypto.randomUUID(), date, meters, seconds, notes }),
                  ),
                )
              ) {
                setOpen(false)
                setMeters(0)
                setSeconds(0)
                setNotes('')
              }
            }}
          >
            <Distance required label={t('distance')} value={meters} change={setMeters} />
            <Time required long label={t('duration')} value={seconds} change={setSeconds} />
            <Field
              required
              label={t('date')}
              type="date"
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Field
              label={t('notes')}
              maxLength={2000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button type="submit" variant="primary">
              {t('save')}
            </Button>
          </form>
        </Modal>
      )}
    </section>
  )
}
export default function Progress() {
  const { plans, logs, workouts, settings, today, t, dist, scale, active, unit, show } = useApp()
  const [opened, setOpened] = useState('')
  const workout = workouts.find((w) => w.id === opened)
  const plan = plans.find((p) => p.id === workout?.planId)
  const [period, setPeriod] = useState<Period>('lastFour')
  const data = stats(workouts, logs, today, settings.weekStart, period, active?.id)
  const { weeks, monthly, byType, planned, actual, selected, types, completed, count } = data
  const values = weeks.map((w) => ({
    label: w.date.slice(5),
    actual: show(w.actual),
    planned: show(w.planned),
    long: show(w.long),
  }))
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke="var(--line)" />
      <XAxis dataKey="label" fontSize={12} stroke="var(--muted)" />
      <YAxis width={40} fontSize={12} stroke="var(--muted)" />
      <Tooltip
        contentStyle={{ backgroundColor: 'var(--paper)', borderColor: 'var(--line)' }}
        cursor={false}
      />
    </>
  )
  return (
    <div className="stack">
      <div className="spread">
        <h1>{t('progress')}</h1>
        <div className="inlineSelect">
          <Select
            label={t('filter')}
            value={period}
            onChange={setPeriod}
            items={filters.map((k) => [k, t(k)])}
          />
        </div>
      </div>
      {!selected.length ? (
        <div className="panel stack">
          <p>{t('noLogs')}</p>
          <Button asChild>
            <Link to="/plans">{t('plans')}</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="split">
            <section className="panel stack">
              <h2>
                {t('weeklyDistance')} ({unit})
              </h2>
              <div className="row">
                <span>
                  {t('planned')} · {dist(planned.meters)}
                </span>
                <strong>
                  {t('actual')} · {dist(actual.meters)}
                </strong>
              </div>
              <ResponsiveContainer width="100%" height={245} minWidth={1}>
                <BarChart data={values}>
                  {axes}
                  <Bar
                    name={t('planned')}
                    dataKey="planned"
                    fill="var(--muted)"
                    maxBarSize={36}
                    isAnimationActive={false}
                  />
                  <Bar
                    name={t('actual')}
                    dataKey="actual"
                    fill="var(--accent)"
                    maxBarSize={36}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
              {weeks.some((w) => w.long > 0) && (
                <>
                  <h3>
                    {t('longTrend')} ({unit})
                  </h3>
                  <ResponsiveContainer width="100%" height={160} minWidth={1}>
                    <LineChart data={values}>
                      {axes}
                      <Line
                        name={t('long')}
                        dataKey="long"
                        stroke="var(--accent)"
                        strokeWidth={3}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </>
              )}
              <details>
                <summary>{t('table')}</summary>
                <table>
                  <thead>
                    <tr>
                      <th>{t('week')}</th>
                      <th>{t('planned')}</th>
                      <th>{t('actual')}</th>
                      <th>{t('long')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeks.map((w) => (
                      <tr key={w.date}>
                        <td>{w.date}</td>
                        <td>{dist(w.planned)}</td>
                        <td>{dist(w.actual)}</td>
                        <td>{dist(w.long)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </section>
            <section className="stack">
              <h2>{t('summary')}</h2>
              <span className="stat">{dist(actual.meters)}</span>
              <dl>
                {[
                  [t('duration'), clock(actual.seconds, true)],
                  [t('planned'), clock(planned.seconds, true)],
                  [t('pace'), average(actual.meters, actual.seconds, scale) + ' /' + unit],
                  [t('completed'), selected.length],
                  [
                    t('done'),
                    completed +
                      '/' +
                      count +
                      (count ? ' · ' + Math.round((100 * completed) / count) + '%' : ''),
                  ],
                  [t('consistency'), weeks.filter((w) => w.actual > 0).length],
                ].map(([label, v]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <small>{t('progressInfo')}</small>
            </section>
          </div>
          <div className="columns">
            <section>
              <h2>{t('monthly')}</h2>
              <dl>
                {[...monthly].map(([month, m]) => (
                  <div key={month}>
                    <dt>{month}</dt>
                    <dd>{dist(m)}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section>
              <h2>{t('distribution')}</h2>
              <dl>
                {[...byType].map(([k, n]) => (
                  <div key={k}>
                    <dt>{t(k)}</dt>
                    <dd>{n}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
          <details className="panel">
            <summary>{t('history')}</summary>
            {selected.map((l) => (
              <button key={l.id} onClick={() => setOpened(l.id)} className="line">
                {l.date} · {t(types.get(l.id)!)} · {dist(l.meters)} · {clock(l.seconds, true)}
              </button>
            ))}
          </details>
        </>
      )}
      {workout && plan && (
        <WorkoutDialog history plan={plan} workout={workout} close={() => setOpened('')} />
      )}
      <Records />
    </div>
  )
}
