import { Component, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import {
  Activity,
  House,
  CalendarDays,
  ChartNoAxesColumn,
  Settings2,
  Languages,
} from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, readDiary, saveSettings } from './database/db'
import { defaults } from './engine/defaults'
import { iso } from './engine/calendar'
import { Context, Button, useApp, Notice, translate } from './ui'
import { Pwa } from './Pwa'
import Home from './features/Home'
const Wizard = lazy(() => import('./features/Wizard'))
const Plans = lazy(() => import('./features/Plans'))
const Tools = lazy(() => import('./features/Tools'))
const Progress = lazy(() => import('./features/Progress'))
const Settings = lazy(() => import('./features/Settings'))
const Shared = lazy(() => import('./features/Shared'))
const Schedule = lazy(() => import('./features/Schedule'))

const nav = [
  ['/', 'home', House],
  ['/plans', 'plans', CalendarDays],
  ['/progress', 'progress', ChartNoAxesColumn],
  ['/settings', 'settings', Settings2],
] as const

function pageTitleKey(pathname: string) {
  if (pathname === '/') return 'homeTitle'
  if (pathname === '/plans/new') return 'newPlan'
  return nav.find(([path]) => path !== '/' && pathname.startsWith(path))?.[1] ?? 'tools'
}

function Shell() {
  const { t, settings, run } = useApp()
  const loc = useLocation()
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)')
    const update = () => {
      const systemTheme = query.matches ? 'dark' : 'light'
      document.documentElement.dataset.theme =
        settings.theme === 'system' ? systemTheme : settings.theme
      document.documentElement.lang = settings.lang
    }
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [settings])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
    document.title = 'Arpiji | ' + t(pageTitleKey(loc.pathname))
  }, [loc.pathname, t])
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        {t('skipNav')}
      </a>
      <header className="mast">
        <div className="wrap spread">
          <Link to="/" aria-label="Arpiji" className="brand">
            <Activity />
            <svg aria-hidden="true" className="wordmark" viewBox="0 0 84 44">
              <text x="2" y="34" fill="currentColor" stroke="none">
                ARPIJI
              </text>
            </svg>
          </Link>
          <nav>
            {nav.map(([path, key, Icon]) => (
              <NavLink key={key} to={path} end={path === '/'}>
                <Icon />
                {t(key)}
              </NavLink>
            ))}
          </nav>
          <div className="row">
            <Pwa />
            <Button
              variant="ghost"
              onClick={() =>
                run(
                  () => saveSettings({ ...settings, lang: settings.lang === 'id' ? 'en' : 'id' }),
                  '',
                )
              }
              aria-label={settings.lang === 'en' ? 'ID · Bahasa Indonesia' : 'EN · English'}
            >
              <Languages />
              {settings.lang === 'en' ? 'ID' : 'EN'}
            </Button>
          </div>
        </div>
      </header>
      <main className="wrap" id="main" tabIndex={-1}>
        <Suspense fallback={<output className="block">{t('loading')}</output>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/plans" element={<Plans />} />
            <Route path="/tools/:tool?" element={<Tools />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
            <Route
              path="/plans/new"
              element={
                loc.hash.startsWith('#plan=') || loc.state?.shared ? (
                  <Shared key={loc.key} />
                ) : (
                  <Wizard key="create" />
                )
              }
            />
            <Route path="/plans/:id/edit" element={<Wizard key="edit" />} />
            <Route path="/plans/:id" element={<Schedule />} />
            <Route
              path="*"
              element={
                <>
                  <h1>{t('notFound')}</h1>
                  <Button asChild>
                    <Link to="/">{t('home')}</Link>
                  </Button>
                </>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <Notice />
    </>
  )
}
function Diary() {
  const data = useLiveQuery(() => readDiary(), [])
  const [today, setToday] = useState(() => iso(new Date()))
  useEffect(() => {
    const id = setInterval(() => setToday(iso(new Date())), 30000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    db.open().catch((error) => console.error(error))
  }, [])
  const value = useMemo(() => (data ? { ...data, today } : null), [data, today])
  if (!value)
    return (
      <main className="wrap">
        <output>{translate(defaults(navigator.language).lang)('loading')}</output>
      </main>
    )
  return (
    <Context.Provider value={value}>
      <Shell />
    </Context.Provider>
  )
}
export class App extends Component<Record<string, never>, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render(): ReactNode {
    const t = translate(defaults(navigator.language).lang)
    return this.state.failed ? (
      <main className="wrap stack">
        <h1>Arpiji</h1>
        <p role="alert">{t('failed')}</p>
        <Button onClick={() => location.reload()}>{t('retry')}</Button>
      </main>
    ) : (
      <Diary />
    )
  }
}
