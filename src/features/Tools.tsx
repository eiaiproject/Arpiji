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
type ToolCode = (typeof tools)[number][1]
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
function Calculator({ code }: Readonly<{ code: ToolCode }>) {
  if (code === 'paceTool') return <PaceTool />
  if (code === 'finishTool') return <FinishTool />
  if (code === 'predictTool') return <PredictTool />
  if (code === 'splitTool') return <SplitTool />
  if (code === 'convertTool') return <ConvertTool />
  return <EffortGuide />
}
function VelocityList({ secondsPerKm }: Readonly<{ secondsPerKm: number }>) {
  return (
    <dl>
      {[1000, mile].map((d) => (
        <div key={d}>
          <dt>
            {clock((secondsPerKm * d) / 1000)} /{d === 1000 ? 'km' : 'mi'}
          </dt>
          <dd>
            {(3600000 / secondsPerKm / d).toFixed(2)} {d === 1000 ? 'km/h' : 'mph'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
function paceResult(
  solve: 'pace' | 'duration' | 'distance',
  calc: NonNullable<ReturnType<typeof calculate>>,
  unit: string,
  scale: number,
) {
  if (solve === 'distance') return Number((calc.distance / scale).toFixed(3)) + ' ' + unit
  if (solve === 'duration') return clock(calc.duration, true)
  return clock(calc.pace) + ' /' + unit
}
function splitName(n: number, t: (key: Key) => string) {
  if (n === 42195) return t('marathon')
  if (n === 21097.5) return t('half')
  return n / 1000 + 'K'
}
function PaceTool() {
  const { t, unit: preferred } = useApp()
  const [unit, setUnit] = useState(preferred)
  const scale = factor(unit)
  const [solve, setSolve] = useState<'pace' | 'duration' | 'distance'>('pace')
  const [m, setM] = useState(0)
  const [s, setS] = useState(0)
  const [pace, setPace] = useState(0)
  const calc = calculate(
    solve === 'distance' ? 0 : m,
    solve === 'duration' ? 0 : s,
    solve === 'pace' ? 0 : pace,
    scale,
  )
  return (
    <section className="panel stack">
      <Unit
        value={unit}
        change={(v) => {
          setPace(0)
          setUnit(v)
        }}
      />
      <Select
        label={t('solve')}
        value={solve}
        items={(['pace', 'distance', 'duration'] as const).map((k) => [k, t(k)])}
        onChange={setSolve}
      />
      {solve !== 'distance' && (
        <Distance unit={unit} value={m} change={setM} label={t('distance')} />
      )}
      {solve !== 'duration' && <Time label={t('duration')} value={s} long change={setS} />}
      {solve !== 'pace' && (
        <Time key={unit} label={t('pace') + ' /' + unit} value={pace} change={setPace} />
      )}
      {calc ? (
        <output className="stat">{paceResult(solve, calc, unit, scale)}</output>
      ) : (
        <p className="muted">{t('enter')}</p>
      )}
      {calc && <VelocityList secondsPerKm={(calc.pace * 1000) / scale} />}
    </section>
  )
}
function FinishTool() {
  const { t, unit: preferred } = useApp()
  const [unit, setUnit] = useState(preferred)
  const scale = factor(unit)
  const [pace, setPace] = useState(0)
  const [target, setTarget] = useState(10000)
  const distances = [5000, 10000, 15000, races['21.1K'], 42195]
  return (
    <section className="panel stack">
      <Unit
        value={unit}
        change={(v) => {
          setPace(0)
          setUnit(v)
        }}
      />
      <Time key={unit} label={t('pace') + ' /' + unit} value={pace} change={setPace} />
      <RaceDistance value={target} change={setTarget} unit={unit} />
      {pace && target ? (
        <>
          <output className="stat">{clock((pace * target) / scale, true)}</output>
          <dl>
            {distances.map((n) => (
              <div key={n}>
                <dt>{splitName(n, t)}</dt>
                <dd>{clock((n * pace) / scale, true)}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="muted">{t('enter')}</p>
      )}
    </section>
  )
}
function PredictTool() {
  const { t, unit: preferred } = useApp()
  const [unit, setUnit] = useState(preferred)
  const [m, setM] = useState(0)
  const [s, setS] = useState(0)
  const [target, setTarget] = useState(10000)
  const [k, setK] = useState(1.06)
  const prediction = predict(m, s, target, k)
  return (
    <section className="panel stack">
      <Unit value={unit} change={setUnit} />
      <Distance unit={unit} label={t('previousDistance')} value={m} change={setM} />
      <Time label={t('previousTime')} value={s} long change={setS} />
      <RaceDistance value={target} change={setTarget} unit={unit} />
      <Numeric label={t('exponent')} min={1} max={1.3} change={setK} value={k} />
      {prediction ? (
        <>
          <strong>{t('estimate')}</strong>
          <output className="stat">{clock(prediction, true)}</output>
        </>
      ) : (
        <p className="muted">{t('enter')}</p>
      )}
      <small>{t('prediction')}</small>
    </section>
  )
}
function SplitTool() {
  const { t, unit: preferred } = useApp()
  const [unit, setUnit] = useState(preferred)
  const scale = factor(unit)
  const [target, setTarget] = useState(10000)
  const [s, setS] = useState(0)
  const [strategy, setStrategy] = useState<'even' | 'positive' | 'negative'>('even')
  const rows = splits(target, s, scale, strategy)
  return (
    <section className="panel stack">
      <Unit value={unit} change={setUnit} />
      <RaceDistance value={target} change={setTarget} unit={unit} />
      <Time label={t('duration')} value={s} long change={setS} />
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
              <th>{unit}</th>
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
        <p className="muted">{t('enter')}</p>
      )}
    </section>
  )
}
function ConvertTool() {
  const { t, unit: preferred } = useApp()
  const [unit, setUnit] = useState(preferred)
  const scale = factor(unit)
  const [convert, setConvert] = useState<'pace' | 'speed' | 'distance'>('distance')
  const [m, setM] = useState(0)
  const [pace, setPace] = useState(0)
  const [speed, setSpeed] = useState(0)
  const secondsPerKm = convert === 'pace' ? (pace * 1000) / scale : (3600 * 1000) / (speed * scale)
  let input
  if (convert === 'distance')
    input = <Distance unit={unit} value={m} change={setM} label={t('distance')} />
  else if (convert === 'pace')
    input = <Time key={unit} label={t('pace') + ' /' + unit} value={pace} change={setPace} />
  else input = <Numeric label={unit === 'km' ? 'km/h' : 'mph'} value={speed} change={setSpeed} />
  let result
  if (convert === 'distance') {
    result =
      m > 0 ? (
        <output className="stat">
          {Number((m / (unit === 'km' ? mile : 1000)).toFixed(5))} {unit === 'km' ? 'mi' : 'km'}
        </output>
      ) : (
        <p>{t('input')}</p>
      )
  } else if (Number.isFinite(secondsPerKm) && secondsPerKm > 0) {
    result = <VelocityList secondsPerKm={secondsPerKm} />
  } else {
    result = <p>{t('input')}</p>
  }
  return (
    <section className="panel stack">
      <Unit
        value={unit}
        change={(v) => {
          setPace(0)
          setSpeed(0)
          setUnit(v)
        }}
      />
      <Select
        label={t('convertTool')}
        value={convert}
        items={(['distance', 'pace', 'speed'] as const).map((k) => [k, t(k)])}
        onChange={setConvert}
      />
      {input}
      {result}
    </section>
  )
}
function EffortGuide() {
  const { t } = useApp()
  return (
    <section className="panel stack">
      <p>{t('effort')}</p>
      <dl>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i}>
            <dt>{i + 1}</dt>
            <dd>{t(('r' + (i + 1)) as Key)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
