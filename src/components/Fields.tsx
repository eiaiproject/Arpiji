import { useState } from 'react'
import { Field, Numeric, Select, useApp } from '../ui'
import { clock, parseClock } from '../engine/units'
import { kinds, mile, races, type Settings, type Profile } from '../engine/model'
export const factor = (unit: Settings['unit']) => (unit === 'mi' ? mile : 1000)
const raceLabels: Record<string, string> = { '21.1K': '21.0975 km', '42.2K': '42.195 km' }
export function Time({
  value,
  label,
  change,
  required = false,
  long = false,
}: Readonly<{
  value: number
  label: string
  change: (v: number) => void
  required?: boolean
  long?: boolean
}>) {
  const [edit, setEdit] = useState<string | null>(null)
  const limit = long ? 604800 : 3600
  return (
    <Field
      label={label + (long ? ' (h:mm:ss)' : ' (m:ss)')}
      required={required}
      placeholder={long ? '0:00:00' : '0:00'}
      value={edit ?? (value ? clock(value, long) : '')}
      pattern={long ? '[0-9]{1,3}:[0-5][0-9]:[0-5][0-9]' : '[0-9]{1,3}:[0-5][0-9]'}
      onChange={(e) => {
        setEdit(e.target.value)
        const seconds = parseClock(e.target.value)
        e.target.setCustomValidity(
          e.target.value && (!seconds || seconds > limit) ? '1 – ' + limit + ' s' : '',
        )
        change(seconds)
      }}
      onBlur={(e) => {
        if (e.currentTarget.validity.valid) setEdit(null)
      }}
    />
  )
}
export function Distance({
  value,
  label,
  change,
  unit,
  required = false,
  max = 1000000,
}: Readonly<{
  value: number
  label: string
  change: (m: number) => void
  unit?: Settings['unit']
  required?: boolean
  max?: number
}>) {
  const { unit: current } = useApp()
  const u = unit ?? current,
    scale = factor(u)
  return (
    <Numeric
      label={label + ' (' + u + ')'}
      required={required}
      value={Number((value / scale).toFixed(5))}
      min={required ? 0.001 : 0}
      max={max / scale}
      change={(m) => change(m * scale)}
    />
  )
}
export function RaceDistance({
  value,
  change,
  unit,
}: Readonly<{
  value: number
  change: (m: number) => void
  unit?: Settings['unit']
}>) {
  const { t } = useApp()
  const opts = Object.entries(races)
  const [custom, setCustom] = useState(!opts.some(([, m]) => m === value))
  return (
    <>
      <Select
        label={t('raceDistance')}
        value={custom ? 'custom' : String(value)}
        items={[
          ...opts.map(([k, m]) => [String(m), raceLabels[k] ?? k] as const),
          ['custom', t('custom')],
        ]}
        onChange={(s) => {
          setCustom(s === 'custom')
          change(s === 'custom' ? 0 : Number(s))
        }}
      />
      {custom && (
        <Distance
          required
          label={t('custom')}
          value={value}
          change={change}
          unit={unit}
          max={200000}
        />
      )}
    </>
  )
}
export function Unit({
  value,
  change,
}: Readonly<{
  value: Settings['unit']
  change: (v: Settings['unit']) => void
}>) {
  const { t } = useApp()
  return (
    <Select
      label={t('unit')}
      items={[
        ['km', 'km'],
        ['mi', 'mi'],
      ]}
      value={value}
      onChange={change}
    />
  )
}
export function Runner({
  value: p,
  unit,
  change,
}: Readonly<{
  value: Profile
  unit: Settings['unit']
  change: (p: Profile) => void
}>) {
  const { t } = useApp()
  const update = (obj: Partial<Profile>) => change({ ...p, ...obj })
  const scale = factor(unit)
  return (
    <>
      <p className="muted">{t('baseline')}</p>
      <div className="fields">
        <Select
          label={t('level')}
          value={p.level}
          items={(['beginner', 'intermediate', 'advanced'] as const).map((k) => [k, t(k)])}
          onChange={(level) => update({ level })}
        />
        <Distance
          value={p.base}
          unit={unit}
          label={t('current')}
          change={(base) => update({ base })}
        />
        <Numeric
          label={t('currentTime') + ' (' + t('minutes') + ')'}
          value={p.minutesSeconds / 60}
          change={(v) => update({ minutesSeconds: Math.round(v * 60) })}
          max={10080}
        />
        <Numeric
          label={t('currentFreq')}
          value={p.frequency}
          change={(frequency) => update({ frequency })}
          step={1}
          max={7}
        />
        <Distance
          value={p.longest}
          unit={unit}
          label={t('longest')}
          change={(longest) => update({ longest })}
        />
        <Time
          key={unit}
          label={t('easyPace') + ' /' + unit}
          value={(p.easyPace * scale) / 1000}
          change={(v) => update({ easyPace: (v * 1000) / scale })}
        />
      </div>
      <details open={!!(p.resultMeters || p.resultTime)}>
        <summary>{t('recent')}</summary>
        <div className="fields">
          <Distance
            unit={unit}
            label={t('distance')}
            required={!!p.resultTime}
            value={p.resultMeters}
            change={(resultMeters) => update({ resultMeters })}
          />
          <Time
            long
            required={!!p.resultMeters}
            label={t('duration')}
            value={p.resultTime}
            change={(resultTime) => update({ resultTime })}
          />
        </div>
      </details>
    </>
  )
}
type Preferences = Pick<Settings, 'types' | 'intensity'>
export function PreferencesForm({
  value,
  change,
}: Readonly<{
  value: Preferences
  change: (patch: Partial<Preferences>) => void
}>) {
  const { t } = useApp()
  return (
    <>
      <Select
        label={t('intensity')}
        items={(['gentle', 'balanced', 'strong'] as const).map((k) => [k, t(k)])}
        value={value.intensity}
        onChange={(intensity) => change({ intensity })}
      />
      <fieldset>
        <legend>{t('types')}</legend>
        <div className="checks">
          {kinds
            .filter((k) => k !== 'race')
            .map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={value.types.includes(k) || k === 'easy'}
                  disabled={k === 'easy'}
                  onChange={(e) =>
                    change({
                      types: e.target.checked
                        ? [...value.types, k]
                        : value.types.filter((a) => a !== k),
                    })
                  }
                />
                {t(k)}
              </label>
            ))}
        </div>
      </fieldset>
      <p className="muted">{t('method')}</p>
    </>
  )
}
