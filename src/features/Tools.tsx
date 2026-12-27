import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Timer,
  Flag,
  ChartSpline,
  Footprints,
  ArrowLeftRight,
  Gauge,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react'
import { useApp, Numeric, Select, type Key } from '../ui'
import { Time, Distance, RaceDistance, Unit, factor } from '../components/Fields'
import { clock } from '../engine/units'
import { calculate, predict, splits } from '../engine/calculators'
import { mile, races } from '../engine/model'
const tools = [
  ['pace-calculator', 'paceTool', Timer],
  ['finish-time', 'finishTool', Flag],
  ['race-predictor', 'predictTool', ChartSpline],
  ['split-calculator', 'splitTool', Footprints],
  ['converter', 'convertTool', ArrowLeftRight],
  ['rpe', 'effortTool', Gauge],
] as const
export default function Tools() {
  const { tool } = useParams(),
    { t } = useApp()
  const match = tools.find((a) => a[0] === tool)
  if (match)
    return (
      <div className="wizard stack">
        <Link to="/tools" className="textlink">
          <ChevronLeft />
          {t('tools')}
        </Link>
        <h1>{t(match[1])}</h1>
        <Calculator key={tool} code={match[1]} />
      </div>
    )
  return (
    <div className="stack">
      <Link to={tool ? '/tools' : '/'} className="textlink">
        <ChevronLeft />
        {t(tool ? 'tools' : 'home')}
      </Link>
      <h1>{t(tool ? 'notFound' : 'tools')}</h1>
      {!tool && (
        <div className="panel toolsGrid">
          {tools.map(([slug, k, Icon]) => (
            <Link to={'/tools/' + slug} key={slug} className="line">
              <Icon />
              {t(k)}
              <ChevronRight />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
function Calculator({ code }: { code: (typeof tools)[number][1] }) {
  const { t, unit } = useApp()
  const [u, setUnit] = useState(unit),
    scale = factor(u)
  const [solve, setSolve] = useState<'pace' | 'duration' | 'distance'>('pace')
  const [m, setM] = useState(0),
    [s, setS] = useState(0),
    [pace, setPace] = useState(0),
    [speed, setSpeed] = useState(0)
  const [target, setTarget] = useState(10000),
    [k, setK] = useState(1.06)
  const [strategy, setStrategy] = useState<'even' | 'positive' | 'negative'>('even')
  const [convert, setConvert] = useState<'pace' | 'speed' | 'distance'>('distance')
  const calc = calculate(
    solve === 'distance' ? 0 : m,
    solve === 'duration' ? 0 : s,
    solve === 'pace' ? 0 : pace,
    scale,
  )
  const prediction = predict(m, s, target, k)
  const rows = code === 'splitTool' ? splits(target, s, scale, strategy) : []
  const secondsPerKm = convert === 'pace' ? (pace * 1000) / scale : (3600 * 1000) / (speed * scale)
  const velocities = (v: number) => (
    <dl>
      {[1000, mile].map((d) => (
        <div key={d}>
          <dt>
            {clock((v * d) / 1000)} /{d === 1000 ? 'km' : 'mi'}
          </dt>
          <dd>
            {(3600000 / v / d).toFixed(2)} {d === 1000 ? 'km/h' : 'mph'}
          </dd>
        </div>
      ))}
    </dl>
  )
  const race = <RaceDistance value={target} change={setTarget} unit={u} />
  const time = <Time label={t('duration')} value={s} long change={setS} />
  const distance = <Distance unit={u} value={m} change={setM} label={t('distance')} />
  const paceInput = <Time key={u} label={t('pace') + ' /' + u} value={pace} change={setPace} />
  const empty = <p className="muted">{t('enter')}</p>
  return (
    <section className="panel stack">
      {code !== 'effortTool' && (
        <Unit
          value={u}
          change={(v) => {
            setPace(0)
            setSpeed(0)
            setUnit(v)
          }}
        />
      )}
      {code === 'paceTool' && (
        <>
          <Select
            label={t('solve')}
            value={solve}
            items={(['pace', 'distance', 'duration'] as const).map((k) => [k, t(k)])}
            onChange={setSolve}
          />
          {solve !== 'distance' && distance}
          {solve !== 'duration' && time}
          {solve !== 'pace' && paceInput}
          {calc ? (
            <output className="stat">
              {solve === 'distance'
                ? Number((calc.distance / scale).toFixed(3)) + ' ' + u
                : solve === 'duration'
                  ? clock(calc.duration, true)
                  : clock(calc.pace) + ' /' + u}
            </output>
          ) : (
            empty
          )}
          {calc && velocities((calc.pace * 1000) / scale)}
        </>
      )}
      {code === 'finishTool' && (
        <>
          {paceInput}
          {race}
          {pace && target ? (
            <>
              <output className="stat">{clock((pace * target) / scale, true)}</output>
              <dl>
                {[5000, 10000, 15000, races['21.1K'], 42195].map((n) => (
                  <div key={n}>
                    <dt>
                      {n === 42195 ? t('marathon') : n === 21097.5 ? t('half') : n / 1000 + 'K'}
                    </dt>
                    <dd>{clock((n * pace) / scale, true)}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            empty
          )}
        </>
      )}
      {code === 'predictTool' && (
        <>
          <Distance unit={u} label={t('previousDistance')} value={m} change={setM} />
          <Time label={t('previousTime')} value={s} long change={setS} />
          {race}
          <Numeric label={t('exponent')} min={1} max={1.3} change={setK} value={k} />
          {prediction ? (
            <>
              <strong>{t('estimate')}</strong>
              <output className="stat">{clock(prediction, true)}</output>
            </>
          ) : (
            empty
          )}
          <small>{t('prediction')}</small>
        </>
      )}
      {code === 'splitTool' && (
        <>
          {race}
          {time}
          <Select
            label={t('pattern')}
            value={strategy}
            items={(['even', 'positive', 'negative'] as const).map((k) => [k, t(k)])}
            onChange={setStrategy}
          />
          {rows.length ? (
            <table>
              <thead>
                <tr>
                  <th>{u}</th>
                  <th>{t('split')}</th>
                  <th>{t('pace')}</th>
                  <th>{t('cumulative')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.end}>
                    <td>{Number((r.end / scale).toFixed(3))}</td>
                    <td>{clock(r.time)}</td>
                    <td>{clock(r.pace)}</td>
                    <td>{clock(r.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            empty
          )}
        </>
      )}
      {code === 'convertTool' && (
        <>
          <Select
            label={t('convertTool')}
            value={convert}
            items={(['distance', 'pace', 'speed'] as const).map((k) => [k, t(k)])}
            onChange={setConvert}
          />
          {convert === 'distance' ? (
            distance
          ) : convert === 'pace' ? (
            paceInput
          ) : (
            <Numeric label={u === 'km' ? 'km/h' : 'mph'} value={speed} change={setSpeed} />
          )}
          {convert === 'distance' && m > 0 ? (
            <output className="stat">
              {Number((m / (u === 'km' ? mile : 1000)).toFixed(5))} {u === 'km' ? 'mi' : 'km'}
            </output>
          ) : convert !== 'distance' && isFinite(secondsPerKm) && secondsPerKm > 0 ? (
            velocities(secondsPerKm)
          ) : (
            <p>{t('input')}</p>
          )}
        </>
      )}
      {code === 'effortTool' && (
        <>
          <p>{t('effort')}</p>
          <dl>
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i}>
                <dt>{i + 1}</dt>
                <dd>{t(('r' + (i + 1)) as Key)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}
