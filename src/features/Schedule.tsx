import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { CalendarDays, ChevronLeft, ChevronRight, List, GripVertical, Check } from 'lucide-react'
import { Button, useApp } from '../ui'
import { dates, weekday } from '../engine/calendar'
import { clock, average } from '../engine/units'
import { type Plan, type Workout, type Log } from '../engine/model'
import { objective } from './Wizard'
import { Manage } from './Plans'
import Export from './Export'
import { summarize, weekIndex } from './summary'
import WorkoutDialog, { guidance, status } from './Workout'
function Day({
  day,
  w,
  log,
  p,
  open,
}: Readonly<{
  day: string
  w?: Workout
  log?: Log
  p: Plan
  open: (w: Workout, target?: string) => void
}>) {
  const { t, today, dist, date, scale, unit } = useApp()
  const disabled = !w || !!log || !!w.skipped || w.kind === 'race'
  const { setNodeRef, transform, listeners } = useDraggable({ id: w?.id ?? day, disabled })
  const { setNodeRef: drop, isOver } = useDroppable({
    id: day,
    disabled: !!w || p.config.days[weekday(day)].state !== 'available',
  })
  return (
    <div
      ref={drop}
      className={'slot ' + (isOver ? 'over ' : '') + (today === day ? 'current' : '')}
    >
      <time dateTime={day}>
        {date(day)}
        {day === today && <small className="block">{t('today')}</small>}
      </time>
      {w ? (
        <div
          className="session"
          ref={setNodeRef}
          style={
            transform
              ? { transform: `translate(${transform.x}px,${transform.y}px)`, zIndex: 2 }
              : undefined
          }
        >
          {!disabled && (
            <button
              className="grip"
              type="button"
              aria-label={t('move')}
              title={t('drag')}
              {...listeners}
              onClick={() => open(w, w.date)}
            >
              <GripVertical />
            </button>
          )}
          <button className="entry" onClick={() => open(w)}>
            <span>
              <strong data-kind={w.kind}>{t(w.kind)}</strong>
              <small>
                {dist(w.meters)} · {clock(w.seconds, true)}
              </small>
            </span>
            <small>{guidance(w, scale, unit)}</small>
            <span className="state">
              {log && <Check />}
              {t(status(w, log))}
            </span>
          </button>
        </div>
      ) : (
        <small>{t(p.config.days[weekday(day)].state === 'rest' ? 'rest' : 'rested')}</small>
      )}
    </div>
  )
}
export default function Schedule() {
  const { id } = useParams(),
    { plans, t } = useApp()
  const p = plans.find((plan) => plan.id === id)
  return p ? (
    <Detail key={p.id} p={p} />
  ) : (
    <>
      <h1>{t('notFound')}</h1>
      <Link className="line" to="/plans">
        {t('plans')}
      </Link>
    </>
  )
}
function Detail({ p }: Readonly<{ p: Plan }>) {
  const { t, date, dist, workouts, logs, today, scale, unit } = useApp()
  const index = weekIndex(p, today)
  const [i, setI] = useState(index),
    [grid, setGrid] = useState(false)
  const [open, setOpen] = useState<{ w: Workout; target?: string }>()
  const { byWeek, total, rows, entries, peak } = summarize(p, workouts, logs)
  const week = byWeek[i] ?? byWeek[index],
    c = p.config
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))
  return (
    <div className="stack">
      <Link to="/plans" className="textlink">
        <ChevronLeft />
        {t('plans')}
      </Link>
      <div className="spread">
        <div>
          <h1>{p.name}</h1>
          <p className="muted">
            {objective(c, t, dist)} · {date(c.start)} / {date(byWeek.at(-1)!.end)} · {t(p.status)}
          </p>
        </div>
        <span>
          {t('done')} · {entries.size}/{rows.length}
        </span>
      </div>
      <section className="panel stack">
        <div className="spread">
          <div>
            <small>
              {t('week')} {i + 1} / {byWeek.length} · {date(week.start)} / {date(week.end)}
            </small>
            <h2>{t(week.cutback && week.phase !== 'recover' ? 'cutback' : week.phase)}</h2>
          </div>
          <div className="row">
            <Button aria-label={t('previous')} disabled={i === 0} onClick={() => setI(i - 1)}>
              <ChevronLeft />
            </Button>
            <Button onClick={() => setI(index)}>{t('thisWeek')}</Button>
            <Button
              aria-label={t('next')}
              disabled={i === byWeek.length - 1}
              onClick={() => setI(i + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div className="spread">
          <strong>
            {dist(week.planned.meters)} · {clock(week.planned.seconds, true)}
          </strong>
          <Button variant="ghost" onClick={() => setGrid(!grid)}>
            {grid ? <List /> : <CalendarDays />}
            {t(grid ? 'list' : 'calendar')}
          </Button>
        </div>
        <DndContext
          sensors={sensors}
          onDragEnd={({ active, over }) => {
            const w = rows.find((r) => r.id === active.id)
            if (w && over) setOpen({ w, target: String(over.id) })
          }}
        >
          <div className={grid ? 'calendar' : 'agenda'}>
            {dates(week.start, week.end).map((d) => {
              const w = week.scheduled.find((a) => a.date === d)
              return (
                <Day
                  key={d}
                  p={p}
                  day={d}
                  w={w}
                  log={w ? entries.get(w.id) : undefined}
                  open={(w, target) => setOpen({ w, target })}
                />
              )
            })}
          </div>
        </DndContext>
        <small>{t('drag')}</small>
      </section>
      <details className="panel">
        <summary>
          {t('training')} · {dist(total.meters)} · {p.weeks.length} {t('weeks')}
        </summary>
        <div className="stack">
          <p>
            {t('peakDistance')} · {dist(peak)}
          </p>
          {c.mode === 'race' && (
            <p>
              {t('raceDay')} · {c.raceDate} · {dist(c.raceMeters)}{' '}
              {c.targetTime > 0 &&
                ' · ' +
                  clock(c.targetTime, true) +
                  ' · ' +
                  average(c.raceMeters, c.targetTime, scale) +
                  ' /' +
                  unit}
            </p>
          )}
          {p.warnings.map((k) => (
            <p key={k} className="warning">
              {t(k)}
            </p>
          ))}
          <small>{t('disclaimer')}</small>
        </div>
      </details>
      <div className="panel">
        <Manage plan={p} />
      </div>
      <Export p={p} index={i} />
      {open && (
        <WorkoutDialog
          plan={p}
          workout={open.w}
          moveTo={open.target}
          close={() => setOpen(undefined)}
        />
      )}
    </div>
  )
}
