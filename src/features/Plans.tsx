import { Link, useNavigate } from 'react-router-dom'
import { Plus, ChevronRight, Archive, Copy, Trash2, Pencil } from 'lucide-react'
import { Button, useApp } from '../ui'
import type { Plan } from '../engine/model'
import { changePlan, duplicate, removePlan } from '../database/plans'
export function Manage({ plan: p }: Readonly<{ plan: Plan }>) {
  const { t, run } = useApp()
  const nav = useNavigate()
  const archived = p.status === 'archived'
  return (
    <details className="manage">
      <summary>{t('manage')}</summary>
      <div className="row">
        {!archived && (
          <Button asChild>
            <Link to={'/plans/' + p.id + '/edit'}>
              <Pencil />
              {t('edit')}
            </Link>
          </Button>
        )}
        {p.status === 'saved' && (
          <Button onClick={() => run(() => changePlan(p, { status: 'active' }))}>
            {t('activate')}
          </Button>
        )}
        <Button
          onClick={() => {
            const name = prompt(t('rename'), p.name)?.trim()
            if (name) void run(() => changePlan(p, { name }))
          }}
        >
          {t('rename')}
        </Button>
        <Button onClick={() => run(async () => nav('/plans/' + (await duplicate(p))))}>
          <Copy />
          {t('duplicate')}
        </Button>
        <Button
          onClick={() => run(() => changePlan(p, { status: archived ? 'saved' : 'archived' }))}
        >
          <Archive />
          {t(archived ? 'restore' : 'archive')}
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            if (confirm(t('confirmDelete')))
              void run(async () => {
                await removePlan(p.id)
                nav('/plans')
              })
          }}
        >
          <Trash2 />
          {t('delete')}
        </Button>
      </div>
    </details>
  )
}
export default function Plans() {
  const { plans, t, date, dist } = useApp()
  return (
    <div className="stack">
      <div className="spread">
        <h1>{t('plans')}</h1>
        <Button asChild variant="primary">
          <Link to="/plans/new">
            <Plus />
            {t('newPlan')}
          </Link>
        </Button>
      </div>
      {!plans.length && <p>{t('noPlans')}</p>}
      {(['active', 'saved', 'archived'] as const).flatMap((status) =>
        plans
          .filter((p) => p.status === status)
          .map((p) => (
            <section key={p.id} className="panel stack">
              <Link className="line" to={'/plans/' + p.id}>
                <div>
                  <span className="muted">
                    {t(p.status)} · {p.weeks.length} {t('weeks')}
                  </span>
                  <h2>{p.name}</h2>
                  <small>
                    {date(p.config.start)} / {date(p.weeks.at(-1)!.end)}{' '}
                    {p.config.mode === 'race' && ' · ' + dist(p.config.raceMeters)}
                  </small>
                </div>
                <ChevronRight />
              </Link>
              <Manage plan={p} />
            </section>
          )),
      )}
    </div>
  )
}
