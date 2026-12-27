import type { Settings } from './model'
export const mile = 1609.344
export function defaults(lang: string): Settings {
  return {
    lang: lang.startsWith('id') ? 'id' : 'en',
    unit: 'km',
    theme: 'system',
    weekStart: 1,
    intensity: 'balanced',
    types: ['easy', 'long', 'walk', 'recovery'],
    profile: {
      level: 'beginner',
      base: 0,
      minutesSeconds: 0,
      frequency: 0,
      longest: 0,
      easyPace: 0,
      resultMeters: 0,
      resultTime: 0,
    },
    dismissed: false,
  }
}
