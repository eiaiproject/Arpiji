import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Button, useApp } from '../ui'
import { configSchema, type Config } from '../engine/model'
import { decodeLink } from '../services/backup'
import Wizard, { objective } from './Wizard'
export default function Shared() {
  const { hash, state } = useLocation()
  const { settings, t, dist } = useApp()
  const [accepted, setAccepted] = useState(false)
  let c: Config
  try {
    c = state?.shared ? configSchema.parse(state.shared) : decodeLink(hash, settings.profile)
  } catch {
    return <p role="alert">{t('invalidLink')}</p>
  }
  return accepted ? (
    <Wizard imported={c} />
  ) : (
    <section className="panel stack wizard">
      <h1>{t('shared')}</h1>
      <p>{objective(c, t, dist)}</p>
      <p>
        {t('start')} · {c.start}
      </p>
      <div className="row">
        <Button variant="primary" onClick={() => setAccepted(true)}>
          {t('useConfig')}
        </Button>
        <Button asChild>
          <Link to="/">{t('cancel')}</Link>
        </Button>
      </div>
    </section>
  )
}
