import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
} from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { create } from 'zustand'
import { X } from 'lucide-react'
import { parseISO } from 'date-fns'
import type { Data } from './database/db'
import type { Settings } from './engine/model'
import { mile } from './engine/defaults'
import { copy as shell } from './locales/shell'

import { copy as plan } from './locales/plan'
import { copy as purpose } from './locales/purpose'
import { copy as tools } from './locales/tools'
import { copy as data } from './locales/data'
import { copy as extra } from './locales/extra'
const words = { ...shell, ...plan, ...purpose, ...tools, ...data, ...extra }
const shortDate: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }
export type Key = keyof typeof words
export const translate = (lang: Settings['lang']) => (k: Key) => words[k][lang]
const en = translate('en'),
  id = translate('id')
export const Context = createContext<(Data & { today: string }) | null>(null)
export const useNotice = create<{ message: string; set: (message: string) => void }>((set) => ({
  message: '',
  set: (message) => set({ message }),
}))
export function useApp() {
  const data = useContext(Context)!
  const { lang, unit } = data.settings
  const scale = unit === 'km' ? 1000 : mile
  const show = (meters: number) => Number((meters / scale).toFixed(3))
  const dist = (m: number) => Number((m / scale).toFixed(2)) + ' ' + unit
  const date = (s: string, options: Intl.DateTimeFormatOptions = shortDate) =>
    parseISO(s).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-GB', options)
  const notify = useNotice.getState().set
  const t = lang === 'id' ? id : en
  async function run(action: () => unknown, success: string = t('saved')) {
    try {
      await action()
      if (success) notify(success)
      return true
    } catch (e) {
      console.error(e)
      notify(t('error'))
      return false
    }
  }
  return {
    ...data,
    lang,
    unit,
    scale,
    date,
    show,
    dist,
    t,
    notify,
    run,
    active: data.plans.find((p) => p.status === 'active'),
  }
}
const variants = cva('btn inline-flex items-center justify-center gap-2 font-semibold', {
  variants: {
    variant: { primary: 'primary', outline: 'outlineBtn', ghost: 'ghost', danger: 'danger' },
  },
  defaultVariants: { variant: 'outline' },
})
export function Button({
  variant,
  asChild,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger'
  asChild?: boolean
}) {
  const Tag = asChild ? Slot : 'button'
  return (
    <Tag
      {...props}
      type={asChild ? undefined : type}
      className={variants({ variant, className })}
    />
  )
}
export function Modal({
  title,
  close,
  children,
}: Readonly<{
  title: string
  close: () => void
  children: ReactNode
}>) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useApp()
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="spread">
        <h2>{title}</h2>
        <Button variant="ghost" aria-label={t('close')} onClick={close}>
          <X />
        </Button>
      </div>
      {children}
      <Notice />
    </dialog>
  )
}
export function Notice() {
  const { message, set } = useNotice()
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => set(''), 4200)
      return () => clearTimeout(timer)
    }
  }, [message, set])
  return message ? <output className="notice">{message}</output> : null
}
export function Select<T extends string>({
  label,
  value,
  items,
  onChange,
}: Readonly<{
  label: string
  value: T
  items: readonly (readonly [T, string])[]
  onChange: (v: T) => void
}>) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {items.map(([code, text]) => (
          <option key={code} value={code}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Field({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label>
      {label}
      <input {...props} />
    </label>
  )
}
export function Numeric({
  label,
  value,
  change,
  min = 0,
  max,
  step = 'any',
  required = false,
}: Readonly<{
  label: string
  value: number
  change: (v: number) => void
  min?: number
  max?: number
  step?: number | 'any'
  required?: boolean
}>) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <Field
      type="number"
      inputMode={step === 1 ? 'numeric' : 'decimal'}
      label={label}
      min={min}
      max={max}
      step={step}
      required={required}
      value={draft ?? (value || '')}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        setDraft(e.target.value)
        change(Number(e.target.value))
      }}
    />
  )
}
