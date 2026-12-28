import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ChevronRight, CalendarDays, Timer, Check } from 'lucide-react'
import { useApp, Button } from '../ui'
import { type Plan, type Workout } from '../engine/model'
import { diff } from '../engine/calendar'
import { clock } from '../engine/units'
import { Install } from '../Pwa'
import { summarize, weekIndex } from './summary'
import WorkoutDialog, { status } from './Workout'
export default function Dashboard({ plan: p }: Readonly<{ plan: Plan }>) {
  const { t, dist, workouts, logs, today, date } = useApp()
  const i = weekIndex(p, today)
  const { byWeek, entries, rows } = summarize(p, workouts, logs)
  const week = byWeek[i]
  const current = rows.find((w) => w.date === today),
    next = rows.find((w) => w.date > today && !w.skipped && !entries.has(w.id))
  const [open, setOpen] = useState<Workout | undefined>(
    location.search.includes('today=1') ? current : undefined,
  )
  const [record, setRecord] = useState(false)
  const days = diff(p.config.raceDate, today)
  const link = '/plans/' + p.id
  return (
    <div className="stack">
      <div className="spread">
        <h1>{t('today')}</h1>
        <span>
          {date(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>
      <div className="split">
        <section className="hero stack">
          <h2>{current ? t(current.kind) : t('rest')}</h2>
          {current ? (
            <>
              <span>
                {dist(current.meters)} · {clock(current.seconds, true)} ·{' '}
                {t(status(current, entries.get(current.id)))}
              </span>
              <div className="row">
                {!current.skipped && !entries.has(current.id) && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setRecord(true)
                      setOpen(current)
                    }}
                  >
                    <Check />
                    {t('record')}
                  </Button>
                )}
                <Button className="onDark" onClick={() => setOpen(current)}>
                  {t('details')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <span>{t('noSession')}</span>
              <Button asChild variant="primary">
                <Link to={link}>{t('full')}</Link>
              </Button>
            </>
          )}
        </section>
        <section className="panel stack">
          <Link to={link} className="textlink">
            {p.name}
            <ChevronRight />
          </Link>
          <h2>
            {t('week')} {i + 1} · {t(week.phase)}
          </h2>
          <progress
            aria-label={t('done')}
            value={week.done.length}
            max={week.scheduled.length || 1}
          />
          <div>
            {dist(week.actual.meters)} / {dist(week.planned.meters)}
            <br />
            {clock(week.actual.seconds, true)} / {clock(week.planned.seconds, true)}
            <br />
            {t('done')} · {week.done.length}/{week.scheduled.length}
          </div>
          {p.config.mode === 'race' && days >= 0 && (
            <strong>
              {t('remaining')} · {days}
            </strong>
          )}
        </section>
      </div>
      <div className="columns">
        <section>
          <h2>{t('upcoming')}</h2>
          {next ? (
            <button className="line" onClick={() => setOpen(next)}>
              <CalendarDays />
              <span>
                {t(next.kind)}
                <small className="block">
                  {date(next.date)} · {dist(next.meters)} · {clock(next.seconds, true)}
                </small>
              </span>
              <ChevronRight />
            </button>
          ) : (
            <p>{t('noMore')}</p>
          )}
          <Link to={link} className="textlink">
            {t('full')}
            <ChevronRight />
          </Link>
        </section>
        <section>
          <Link className="line" to="/plans/new">
            <Plus />
            {t('newPlan')}
            <ChevronRight />
          </Link>
          <Link className="line" to="/tools">
            <Timer />
            {t('tools')}
            <ChevronRight />
          </Link>
        </section>
      </div>
      <Install banner />
      {open && (
        <WorkoutDialog
          plan={p}
          workout={open}
          record={record}
          close={() => {
            setRecord(false)
            setOpen(undefined)
          }}
        />
      )}
    </div>
  )
}
