export function clock(value: number, long = false) {
  const s = Math.round(value)
  if (!(s >= 0 && Number.isFinite(s))) return '–'
  const pad = (x: number) => String(x).padStart(2, '0')
  return (
    (s >= 3600 || long
      ? Math.floor(s / 3600) + ':' + pad(Math.floor((s % 3600) / 60))
      : Math.floor(s / 60)) +
    ':' +
    pad(s % 60)
  )
}
export function parseClock(value: string) {
  if (!/^\d{1,4}:[0-5]\d(:[0-5]\d)?$/.test(value)) return 0
  return value.split(':').reduce((s, d) => s * 60 + Number(d), 0)
}
export function formatPace(secondsPerKm: number, unit: number) {
  return clock((secondsPerKm * unit) / 1000)
}
export function average(m: number, s: number, scale: number) {
  return m && s ? clock((s * scale) / m) : '–'
}
