import { shift } from '../engine/calendar'
import { addSeconds, format, parseISO } from 'date-fns'
import type { Workout } from '../engine/model'
const compact = (s: string) => s.replaceAll('-', '')
const escape = (s: string) =>
  s
    .replaceAll('\\', '\\\\')
    .replaceAll(';', String.raw`\;`)
    .replaceAll(',', String.raw`\,`)
    .replace(/\r\n|\r|\n/g, String.raw`\n`)
function fold(line: string) {
  const enc = new TextEncoder()
  let out = '',
    bytes = 0
  for (const char of line) {
    const length = enc.encode(char).length
    if (bytes + length > 75) {
      out += '\r\n '
      bytes = 1
    }
    out += char
    bytes += length
  }
  return out
}
export function calendarFile(
  rows: Workout[],
  time: string,
  describe: (w: Workout) => [string, string],
  stamp = new Date(),
) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Arpiji//Running Planner//EN',
    'CALSCALE:GREGORIAN',
  ]
  for (const w of rows) {
    const [title, body] = describe(w)
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + w.id + '@arpiji.local',
      'DTSTAMP:' +
        stamp
          .toISOString()
          .replace(/[-:]/g, '')
          .replace(/\.\d+Z/, 'Z'),
    )
    if (time) {
      const start = parseISO(w.date + 'T' + time)
      const pattern = "yyyyMMdd'T'HHmmss"
      lines.push(
        'DTSTART:' + format(start, pattern),
        'DTEND:' + format(addSeconds(start, w.seconds), pattern),
      )
    } else
      lines.push(
        'DTSTART;VALUE=DATE:' + compact(w.date),
        'DTEND;VALUE=DATE:' + compact(shift(w.date, 1)),
      )
    lines.push('SUMMARY:' + escape(title), 'DESCRIPTION:' + escape(body), 'END:VEVENT')
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n')
}
