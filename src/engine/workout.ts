import { running, quality, type Session, type Kind, type Profile } from './model'
export const sum = (rows: { meters: number; seconds: number }[]) =>
  rows.reduce((acc, w) => ({ meters: acc.meters + w.meters, seconds: acc.seconds + w.seconds }), {
    meters: 0,
    seconds: 0,
  })
export function easy(p: Profile) {
  if (p.easyPace) return p.easyPace
  if (p.resultMeters && p.resultTime) return (p.resultTime / p.resultMeters) * 1200
  if (p.base && p.minutesSeconds) return (p.minutesSeconds / p.base) * 1000
  return 0
}
const levels: Record<Kind, [number, number, number]> = {
  easy: [1, 2, 4],
  long: [1.04, 3, 5],
  walk: [1.25, 2, 4],
  recovery: [1.12, 1, 3],
  tempo: [0.89, 6, 7],
  interval: [0.83, 7, 8],
  fartlek: [0.92, 5, 7],
  hill: [1, 6, 8],
  strides: [0.91, 5, 7],
  racePace: [0.92, 5, 7],
  progression: [0.95, 4, 6],
  cross: [1, 2, 4],
  mobility: [1, 1, 2],
  strength: [1, 3, 5],
  race: [0.95, 5, 8],
}
export function effort(kind: Kind, profile: Profile) {
  const [ratio] = levels[kind]
  return Math.min(3600, Math.max(120, easy(profile) || 450)) * ratio
}
export function compose(
  date: string,
  kind: Kind,
  meters: number,
  seconds: number,
  profile: Profile,
): Session {
  const pace = effort(kind, profile)
  const [, low, high] = levels[kind]
  const blocks: [Session['steps'][number]['part'], number, number][] = []
  const reps = ['interval', 'fartlek', 'hill', 'strides'].includes(kind)
  if ((quality.some((k) => k === kind) || kind === 'walk') && seconds >= 120) {
    const warm = Math.min(600, Math.floor(seconds * 0.2)),
      cool = Math.min(480, Math.floor(seconds * 0.15))
    const mid = seconds - warm - cool
    blocks.push(['warm', warm, 1])
    if (reps || kind === 'walk') {
      const count = Math.min(
        kind === 'walk' ? 40 : 8,
        Math.max(2, Math.floor(mid / (kind === 'walk' ? 120 : 240))),
      )
      const recovery = Math.min(90, Math.floor((mid / count) * 0.4))
      const work = kind === 'strides' ? 20 : Math.floor(mid / count) - recovery
      blocks.push(
        ['main', work, count],
        [kind === 'walk' ? 'walkBreak' : 'restInterval', recovery, count],
        ['cool', seconds - warm - (work + recovery) * count, 1],
      )
    } else blocks.push(['main', mid, 1], ['cool', cool, 1])
  } else blocks.push(['main', seconds, 1])
  let used = 0
  const steps = blocks.map(([part, time, n], i) => {
    const m =
      i === blocks.length - 1 ? Math.max(0, meters - used) : Math.floor((meters * time) / seconds)
    used += m * n
    return { part, seconds: time, meters: m, reps: n }
  })
  return {
    date,
    kind,
    meters,
    seconds,
    steps,
    rpe: [low, high],
    pace:
      running(kind) && easy(profile) && !['hill', 'walk'].includes(kind)
        ? [Math.round(pace * 0.95), Math.round(pace * 1.06)]
        : null,
  }
}
export function validSession(w: Session) {
  const totals = sum(
    w.steps.map((s) => ({ meters: s.meters * s.reps, seconds: s.seconds * s.reps })),
  )
  return (
    Math.abs(totals.meters - w.meters) < 0.01 &&
    totals.seconds === w.seconds &&
    w.rpe[0] <= w.rpe[1] &&
    (!w.pace || w.pace[0] <= w.pace[1]) &&
    (!running(w.kind) || w.meters > 0)
  )
}
