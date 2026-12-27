import { lazy } from 'react'
import { Link } from 'react-router-dom'
const Dashboard = lazy(() => import('./Dashboard'))
import {
  Route,
  Plus,
  CalendarRange,
  Flag,
  ChevronRight,
  Timer,
  ChartSpline,
  ArrowRight,
  Footprints,
} from 'lucide-react'
import { Button, useApp } from '../ui'
import { Install } from '../Pwa'
export default function Home() {
  const { t, today, date, active } = useApp()
  if (active) return <Dashboard plan={active} />
  return (
    <div className="stack home">
      <div className="spread">
        <h1>{t('home')}</h1>
        <span className="muted">
          {date(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>
      <section className="hero">
        <div className="route-art" aria-hidden="true">
          <Route />
        </div>
        <div>
          <h2>{t('startTitle')}</h2>
          <p>{t('intro')}</p>
          <Button asChild variant="primary">
            <Link to="/plans/new">
              <Plus />
              {t('newPlan')}
            </Link>
          </Button>
        </div>
      </section>
      <div className="columns">
        <section>
          <h2>{t('choose')}</h2>
          <Link className="line" to="/plans/new?mode=weekly">
            <CalendarRange />
            {t('weekly')}
            <ChevronRight />
          </Link>
          <Link className="line" to="/plans/new?mode=race">
            <Flag />
            {t('racePlan')}
            <ChevronRight />
          </Link>
        </section>
        <section>
          <div className="spread">
            <h2>{t('tools')}</h2>
            <Link to="/tools" className="textlink">
              {t('more')}
              <ArrowRight />
            </Link>
          </div>
          <Link className="line" to="/tools/pace-calculator">
            <Timer />
            {t('paceTool')}
            <ChevronRight />
          </Link>
          <Link className="line" to="/tools/race-predictor">
            <ChartSpline />
            {t('predictTool')}
            <ChevronRight />
          </Link>
          <Link className="line" to="/tools/split-calculator">
            <Footprints />
            {t('splitTool')}
            <ChevronRight />
          </Link>
        </section>
      </div>
      <Install banner />
    </div>
  )
}
